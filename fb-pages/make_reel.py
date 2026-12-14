#!/usr/bin/env python3
"""Daily Reel engine for the English Facebook pages (Bar Cart Daily, Greek Stoic Wisdom,
Houston Hometown, Greece Every Morning) — same daily-reel idea as «Ζώδια Σήμερα».

Usage: python3 -I make_reel.py spec.json out.mp4
       python3 -I make_reel.py spec.json --frames DIR   (one PNG per scene, for checking)

spec.json:
{
  "page": "barcart" | "stoic" | "houston" | "greece" | "oneiro",
  "look": 0,                      (optional, 0-2: alternates colours/layout so posts don't all look the same)
  "scenes": [
    {"type": "title",  "kicker": "TONIGHT'S COCKTAIL", "title": "Negroni", "sub": "Bitter · Stirred · Classic"},
    {"type": "list",   "kicker": "YOU'LL NEED", "items": ["30 ml gin", "30 ml Campari"], "foot": "Garnish: orange peel"},
    {"type": "steps",  "kicker": "HOW TO MAKE IT", "items": ["Stir with ice", "Strain over a big cube"]},
    {"type": "quote",  "text": "Quote text...", "author": "Epictetus", "source": "Enchiridion 5 · tr. George Long"},
    {"type": "text",   "kicker": "WHAT IT MEANS", "title": "Optional big line", "body": ["short line", "short line"]},
    {"type": "big",    "kicker": "DID YOU KNOW?", "title": "1836", "body": ["the year Houston was founded"]},
    {"type": "cta",    "title": "Which one are you?", "sub": "Tell us in the comments"}
  ]
}
Each scene stays ~4-6 s (longer for long text). Vertical 1080x1920, 30 fps, with royalty-free
music generated here (different mood per page). Output stays well under 3.7 MB.
"""
import json, os, subprocess, sys, tempfile, unicodedata
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920


def fc(name, fallback):
    out = subprocess.run(["fc-match", "-f", "%{file}", name], capture_output=True, text=True).stdout
    return out if out and os.path.exists(out) else fallback


SERIF = fc("TeX Gyre Pagella", "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf")
SERIF_IT = fc("TeX Gyre Pagella:italic", SERIF)
LORA = fc("Lora", SERIF)
SANS = fc("Inter:medium", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
SANS_B = fc("Inter:bold", SANS)
SANS_BLACK = fc("Inter:black", SANS_B)

# page -> list of looks: (bg_top, bg_bottom, glow, text, accent, soft, title_font, brand)
PAGES = {
    "barcart": {
        "brand": "B A R   C A R T   D A I L Y",
        "looks": [
            ((14, 32, 27), (6, 14, 12), (60, 96, 70), (240, 230, 210), (212, 168, 92), (180, 170, 150), LORA),
            ((38, 14, 20), (14, 6, 9), (110, 40, 52), (245, 232, 220), (226, 176, 104), (190, 165, 160), LORA),
            ((16, 18, 30), (6, 7, 12), (54, 62, 104), (236, 236, 244), (214, 178, 110), (170, 172, 190), SERIF),
        ],
        "music": "bar",
    },
    "stoic": {
        "brand": "G R E E K   S T O I C   W I S D O M",
        "looks": [
            ((24, 24, 26), (10, 10, 11), (70, 66, 60), (236, 230, 218), (196, 170, 120), (160, 154, 144), SERIF),
            ((232, 224, 208), (210, 200, 182), (250, 246, 236), (40, 36, 32), (128, 92, 50), (96, 88, 78), SERIF),
            ((14, 24, 40), (6, 10, 18), (40, 62, 96), (230, 234, 240), (200, 184, 140), (150, 160, 176), LORA),
        ],
        "music": "calm",
    },
    "houston": {
        "brand": "H O U S T O N   H O M E T O W N",
        "looks": [
            ((20, 28, 56), (8, 12, 26), (220, 110, 50), (250, 246, 240), (255, 150, 70), (190, 196, 214), SANS_BLACK),
            ((14, 44, 54), (6, 18, 24), (40, 150, 160), (246, 250, 250), (255, 196, 90), (170, 200, 204), SANS_BLACK),
            ((48, 18, 40), (16, 8, 18), (230, 90, 90), (252, 244, 240), (255, 182, 110), (210, 180, 190), SANS_BLACK),
        ],
        "music": "upbeat",
    },
    "oneiro": {
        "brand": "Ο Ν Ε Ι Ρ Ο Κ Ρ Ι Τ Η Σ   Σ Η Μ Ε Ρ Α",
        "looks": [
            ((22, 18, 52), (8, 6, 22), (70, 56, 140), (240, 234, 255), (226, 190, 110), (180, 170, 214), SERIF),
            ((10, 28, 52), (4, 10, 22), (40, 80, 140), (232, 240, 255), (240, 200, 120), (160, 180, 210), LORA),
            ((40, 14, 44), (14, 5, 16), (120, 50, 120), (250, 236, 248), (236, 186, 120), (200, 170, 196), SERIF),
        ],
        "music": "dream",
    },
    "greece": {
        "brand": "G R E E C E   E V E R Y   M O R N I N G",
        "looks": [
            ((16, 72, 130), (8, 36, 74), (90, 170, 230), (255, 255, 255), (255, 214, 120), (200, 222, 240), SERIF),
            ((246, 242, 232), (226, 220, 206), (255, 255, 250), (20, 50, 90), (30, 110, 180), (90, 110, 130), SERIF),
            ((12, 58, 70), (6, 28, 36), (60, 160, 170), (250, 252, 250), (250, 200, 110), (180, 214, 214), SERIF)  # Lora here has no Greek glyphs,
        ],
        "music": "aegean",
    },
}

# royalty-free music, made here with ffmpeg's tone generator
MUSIC = {
    # mellow lounge: Dm9 / G13 alternating every 2 s + soft swing pulse
    "bar": ("0.06*sin(2*PI*146.83*t)+0.05*sin(2*PI*174.61*t)+0.05*sin(2*PI*220*t)+0.04*sin(2*PI*261.63*t)"
            "+(0.05*sin(2*PI*329.63*t))*(0.5+0.5*sin(2*PI*0.25*t))"
            "+0.07*sin(2*PI*73.42*t)*(0.55+0.45*cos(2*PI*1.1*t))"),
    # slow, warm drone in A (stoic)
    "calm": ("0.08*sin(2*PI*110*t)+0.06*sin(2*PI*164.81*t)+0.05*sin(2*PI*220*t)"
             "+0.04*sin(2*PI*277.18*t)*(0.5+0.5*sin(2*PI*0.08*t))+0.03*sin(2*PI*329.63*t)*(0.5+0.5*sin(2*PI*0.05*t+1))"),
    # bright pulse in E, 120 bpm feel
    "upbeat": ("0.06*sin(2*PI*164.81*t)+0.05*sin(2*PI*207.65*t)+0.05*sin(2*PI*246.94*t)"
               "+0.08*sin(2*PI*82.41*t)*(0.5+0.5*cos(2*PI*2*t))"
               "+0.04*sin(2*PI*329.63*t)*(0.5+0.5*sin(2*PI*4*t))"),
    # soft, floating night pad in F (dreams)
    "dream": ("0.07*sin(2*PI*87.31*t)+0.05*sin(2*PI*174.61*t)+0.05*sin(2*PI*220*t)"
              "+0.04*sin(2*PI*261.63*t)*(0.5+0.5*sin(2*PI*0.09*t))+0.035*sin(2*PI*329.63*t)*(0.5+0.5*sin(2*PI*0.06*t+2))"
              "+0.02*sin(2*PI*523.25*t)*(0.5+0.5*sin(2*PI*0.25*t))"),
    # airy Aegean feel in G (Mixolydian colour)
    "aegean": ("0.07*sin(2*PI*196*t)+0.05*sin(2*PI*246.94*t)+0.05*sin(2*PI*293.66*t)"
               "+0.04*sin(2*PI*349.23*t)*(0.5+0.5*sin(2*PI*0.12*t))+0.05*sin(2*PI*98*t)*(0.6+0.4*cos(2*PI*0.5*t))"),
}


def F(path, size):
    return ImageFont.truetype(path, size)


def caps(s):
    # κεφαλαία χωρίς τόνους (ελληνικά σωστά: ΟΝΕΙΡΟΚΡΙΤΗΣ, όχι ΟΝΕΙΡΟΚΡΊΤΗΣ)
    return "".join(c for c in unicodedata.normalize("NFD", s.upper()) if unicodedata.category(c) != "Mn")


def spaced(s):
    return "  ".join(" ".join(w) for w in caps(s).split())


class Canvas:
    def __init__(self, look, brand):
        self.top, self.bot, self.glow, self.text, self.accent, self.soft, self.title_font = look
        self.brand = brand
        img = Image.new("RGB", (W, H))
        grad = Image.linear_gradient("L").resize((W, H))
        img = Image.composite(Image.new("RGB", (W, H), self.bot), Image.new("RGB", (W, H), self.top), grad)
        halo = Image.new("L", (W // 4, H // 4), 0)
        ImageDraw.Draw(halo).ellipse((W // 8 - 150, 120, W // 8 + 150, 360), fill=120)
        halo = halo.filter(ImageFilter.GaussianBlur(50)).resize((W, H))
        self.img = Image.composite(Image.new("RGB", (W, H), self.glow), img, halo)
        self.d = ImageDraw.Draw(self.img)

    def center(self, y, text, font, fill, spacing=1.25):
        for line in text.split("\n"):
            self.d.text(((W - self.d.textlength(line, font=font)) / 2, y), line, font=font, fill=fill)
            y += int(font.size * spacing)
        return y

    def fit(self, lines, path, start, maxw=920, minsize=34):
        size = start
        while size > minsize:
            f = F(path, size)
            if all(self.d.textlength(l, font=f) <= maxw for l in lines):
                return f
            size -= 2
        return F(path, minsize)

    def wrap(self, text, path, size, maxw=900):
        f = F(path, size)
        words, lines, cur = text.split(), [], ""
        for w in words:
            t = (cur + " " + w).strip()
            if self.d.textlength(t, font=f) <= maxw:
                cur = t
            else:
                lines.append(cur)
                cur = w
        if cur:
            lines.append(cur)
        return lines, f

    def kicker(self, text, y=300):
        f = F(SANS_B, 38)
        y2 = self.center(y, spaced(text), f, self.accent)
        self.d.line((W / 2 - 60, y2 + 18, W / 2 + 60, y2 + 18), fill=self.accent, width=3)
        return y2 + 60

    def footer(self):
        f = F(SANS, 28)
        self.d.text(((W - self.d.textlength(self.brand, font=f)) / 2, H - 200), self.brand, font=f, fill=self.soft)


def block_height(n, f, sp):
    return int(n * f.size * sp)


def draw_scene(sc, look, brand):
    c = Canvas(look, brand)
    t = sc["type"]
    if t == "title":
        if sc.get("kicker"):
            c.kicker(sc["kicker"], 520)
        lines = sc["title"].split("\n")
        f = c.fit(lines, c.title_font, 150, 940)
        y = c.center(780, sc["title"], f, c.text, 1.08)
        if sc.get("sub"):
            c.center(y + 50, sc["sub"], c.fit([sc["sub"]], SANS, 46), c.soft)
    elif t in ("list", "steps"):
        y = c.kicker(sc.get("kicker", ""))
        items = sc["items"]
        # text starts at x=170 (list) / x=190 (steps): keep the same ~110px margin on the right
        f = c.fit(items, SANS, 64, 780 if t == "steps" else 800)
        gap = int(f.size * 2.0)
        y = max(y + 60, int(960 - len(items) * gap / 2))
        for i, it in enumerate(items):
            if t == "steps":
                num = f"{i + 1}"
                fn = F(SANS_B, f.size)
                c.d.text((110, y), num, font=fn, fill=c.accent)
                c.d.text((190, y), it, font=f, fill=c.text)
            else:
                c.d.ellipse((120, y + f.size * 0.42, 136, y + f.size * 0.42 + 16), fill=c.accent)
                c.d.text((170, y), it, font=f, fill=c.text)
            y += gap
        if sc.get("foot"):
            c.center(y + 40, sc["foot"], c.fit([sc["foot"]], SANS, 44, 880), c.soft)
    elif t == "quote":
        size = 76 if len(sc["text"]) < 120 else 64 if len(sc["text"]) < 200 else 54
        lines, f = c.wrap(sc["text"], SERIF_IT, size, 880)
        hgt = block_height(len(lines), f, 1.32)
        y = int(900 - hgt / 2)
        c.center(y - 210, "“", F(SERIF, 220), c.accent)
        y = c.center(y, "\n".join(lines), f, c.text, 1.32)
        c.d.line((W / 2 - 50, y + 40, W / 2 + 50, y + 40), fill=c.accent, width=3)
        y = c.center(y + 80, "— " + sc["author"], F(SANS_B, 46), c.text)
        if sc.get("source"):
            c.center(y + 10, sc["source"], c.fit([sc["source"]], SANS, 34, 900, 24), c.soft)
    elif t in ("text", "big"):
        y = c.kicker(sc.get("kicker", ""))
        body = sc.get("body", [])
        fb = c.fit(body or ["x"], SANS, 56, 900)
        tf = None
        if sc.get("title"):
            tl = sc["title"].split("\n")
            tf = c.fit(tl, SANS_BLACK if t == "big" else c.title_font, 200 if t == "big" else 96, 940)
        total = (block_height(len(sc["title"].split("\n")), tf, 1.1) + 50 if tf else 0) + block_height(len(body), fb, 1.4)
        y = max(y + 40, int(960 - total / 2))
        if tf:
            y = c.center(y, sc["title"], tf, c.accent if t == "big" else c.text, 1.1) + 50
        c.center(y, "\n".join(body), fb, c.text if t == "big" else c.soft if tf else c.text, 1.4)
    elif t == "cta":
        lines = sc["title"].split("\n")
        f = c.fit(lines, c.title_font, 110, 940)
        y = c.center(820 - block_height(len(lines), f, 1.15) // 2, sc["title"], f, c.text, 1.15)
        if sc.get("sub"):
            c.center(y + 60, sc["sub"], c.fit([sc["sub"]], SANS_B, 48), c.accent)
    else:
        raise SystemExit(f"unknown scene type {t}")
    c.footer()
    return c.img


def duration(sc):
    words = sum(len(str(v).split()) for k, v in sc.items() if k != "type" and isinstance(v, str))
    words += sum(len(i.split()) for i in sc.get("items", []) + sc.get("body", []))
    return max(3.8, min(9.0, 2.2 + words * 0.32))


def main():
    spec = json.load(open(sys.argv[1], encoding="utf-8"))
    page = PAGES[spec["page"]]
    look = page["looks"][spec.get("look", 0) % len(page["looks"])]
    scenes = spec["scenes"]
    imgs = [draw_scene(sc, look, page["brand"]) for sc in scenes]
    if len(sys.argv) > 3 and sys.argv[2] == "--frames":
        os.makedirs(sys.argv[3], exist_ok=True)
        for i, im in enumerate(imgs):
            im.save(os.path.join(sys.argv[3], f"scene{i + 1}.png"))
        print("frames in", sys.argv[3])
        return
    out = sys.argv[2]
    tmp = tempfile.mkdtemp()
    durs = [duration(s) for s in scenes]
    xf = 0.6
    total = sum(durs) - xf * (len(durs) - 1)
    inputs = []
    for i, (im, dur) in enumerate(zip(imgs, durs)):
        p = os.path.join(tmp, f"s{i}.png")
        im.save(p)
        inputs += ["-loop", "1", "-framerate", "30", "-t", f"{dur:.2f}", "-i", p]
    inputs += ["-f", "lavfi", "-i", f"aevalsrc='{MUSIC[page['music']]}':s=44100:d={total:.2f}"]
    fcx, prev, off = [], "[0:v]", 0.0
    for i in range(1, len(imgs)):
        off += durs[i - 1] - xf
        fcx.append(f"{prev}[{i}:v]xfade=transition=fade:duration={xf}:offset={off:.2f}[v{i}]")
        prev = f"[v{i}]"
    fcx.append(f"{prev}format=yuv420p,fade=t=in:st=0:d=0.5,fade=t=out:st={total - 0.7:.2f}:d=0.7[v]")
    n = len(imgs)
    fcx.append(f"[{n}:a]aecho=0.8:0.8:90|180:0.3|0.2,lowpass=f=2400,"
               f"afade=t=in:st=0:d=1.5,afade=t=out:st={total - 1.8:.2f}:d=1.8,volume=2.4[a]")
    tmp_out = out + ".part.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(fcx),
                    "-map", "[v]", "-map", "[a]", "-r", "30", "-c:v", "libx264", "-preset", "veryfast",
                    "-crf", "26", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "-shortest", tmp_out],
                   check=True)
    os.replace(tmp_out, out)
    print(out, f"{os.path.getsize(out) / 1e6:.2f} MB", f"{total:.1f}s")


if __name__ == "__main__":
    main()
