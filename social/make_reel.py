#!/usr/bin/env python3
"""ΦΩΣ — καθημερινό Reel «Σήμερα στην Εκκλησία».

Χρήση: python3 -I make_reel.py spec.json out.mp4
spec.json:
{
  "date_label": "Κυριακή 13 Δεκεμβρίου",
  "saints": ["Άγιοι Ευστράτιος, Αυξέντιος,", "Ευγένιος, Μαρδάριος, Ορέστης", "Αγία Λουκία η Παρθενομάρτυς"],
  "names": ["Ευστράτιος · Στράτος", "Αυξέντιος · Ευγένιος", "Λουκία · Ορέστης · Άρης"],
  "note": "Περίοδος νηστείας των Χριστουγέννων",   (προαιρετικό, μόνο επιβεβαιωμένο)
  "question": "Γιορτάζει κάποιος δικός σου σήμερα;\nΚάνε του tag να του ευχηθούμε."
}
Βγάζει κάθετο 1080x1920 mp4 ~20″ με μουσική (παράγεται εδώ, χωρίς δικαιώματα).
"""
import json, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
GOLD = (201, 154, 99)
CREAM = (243, 223, 189)
SOFT = (217, 195, 163)
SERIF = "/usr/share/texmf/fonts/opentype/public/tex-gyre/texgyrepagella-regular.otf"
SANS = None


def find_font(names):
    out = subprocess.run(["fc-match", "-f", "%{file}", names], capture_output=True, text=True).stdout
    return out or None


SERIF = find_font("TeX Gyre Pagella") or find_font("serif")
SANS = find_font("Fira Sans:medium") or find_font("sans")


def font(path, size):
    return ImageFont.truetype(path, size)


def background():
    img = Image.new("RGB", (W, H), (53, 37, 29))
    halo = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(halo)
    d.ellipse((W / 2 - 520, 260, W / 2 + 520, 1300), fill=150)
    halo = halo.filter(ImageFilter.GaussianBlur(220))
    warm = Image.new("RGB", (W, H), (120, 88, 62))
    img = Image.composite(warm, img, halo)
    return img


def cross(d, cx, top, h, color, w=14):
    d.rounded_rectangle((cx - w / 2, top, cx + w / 2, top + h), 5, fill=color)
    d.rounded_rectangle((cx - h * 0.11, top + h * 0.12, cx + h * 0.11, top + h * 0.12 + w * 0.8), 5, fill=color)
    d.rounded_rectangle((cx - h * 0.23, top + h * 0.31, cx + h * 0.23, top + h * 0.31 + w), 5, fill=color)
    # λοξό κάτω δοκάρι (ανεβαίνει προς τα δεξιά)
    bar = Image.new("RGBA", (int(h * 0.32), int(w * 0.8)), color + (255,))
    bar = bar.rotate(16, expand=True, resample=Image.BICUBIC)
    return bar, (int(cx - bar.width / 2), int(top + h * 0.68 - bar.height / 2))


def centered(d, y, text, f, fill, spacing=1.25):
    for line in text.split("\n"):
        bw = d.textlength(line, font=f)
        d.text(((W - bw) / 2, y), line, font=f, fill=fill)
        y += int(f.size * spacing)
    return y


def fit(d, lines, path, start, maxw=940):
    size = start
    while size > 30:
        f = font(path, size)
        if all(d.textlength(l, font=f) <= maxw for l in lines):
            return f
        size -= 2
    return font(path, size)


def frame_brand(img, d):
    d.text((0, 0), "")
    f = font(SANS, 30)
    t = "Φ Ω Σ   ·   Π Ι Σ Τ Η   ·   Π Α Ρ Α Δ Ο Σ Η   ·   Ζ Ω Η"
    d.text(((W - d.textlength(t, font=f)) / 2, H - 170), t, font=f, fill=GOLD)


def scene(kind, spec):
    img = background()
    d = ImageDraw.Draw(img)
    if kind == "intro":
        bar, pos = cross(d, W / 2, 330, 420, CREAM)
        img.paste(bar, pos, bar)
        d.ellipse((W / 2 - 260, 280, W / 2 + 260, 800), outline=GOLD + (0,), width=3)
        centered(d, 900, "ΣΗΜΕΡΑ\nΣΤΗΝ ΕΚΚΛΗΣΙΑ", font(SERIF, 112), CREAM, 1.12)
        centered(d, 1200, spec["date_label"], font(SANS, 56), GOLD)
    elif kind == "saints":
        centered(d, 330, "Τ Ι Μ Α Μ Ε", font(SANS, 46), GOLD)
        f = fit(d, spec["saints"], SERIF, 88)
        y = 900 - len(spec["saints"]) * f.size * 0.65
        centered(d, int(y), "\n".join(spec["saints"]), f, CREAM, 1.3)
    elif kind == "names":
        centered(d, 330, "Γ Ι Ο Ρ Τ Α Ζ Ο Υ Ν", font(SANS, 46), GOLD)
        f = fit(d, spec["names"], SERIF, 92)
        y = 900 - len(spec["names"]) * f.size * 0.65
        y = centered(d, int(y), "\n".join(spec["names"]), f, CREAM, 1.35)
        centered(d, y + 60, "Χρόνια πολλά!", font(SANS, 54), GOLD)
        if spec.get("note"):
            centered(d, 1420, spec["note"], fit(d, [spec["note"]], SANS, 42), SOFT)
    elif kind == "question":
        bar, pos = cross(d, W / 2, 380, 260, GOLD, 10)
        img.paste(bar, pos, bar)
        lines = spec["question"].split("\n")
        f = fit(d, lines, SERIF, 84)
        centered(d, 820, spec["question"], f, CREAM, 1.3)
        centered(d, 1300, "Ακολούθησε το ΦΩΣ για κάθε μέρα", font(SANS, 46), GOLD)
    frame_brand(img, d)
    return img


def main():
    spec = json.load(open(sys.argv[1], encoding="utf-8"))
    out = sys.argv[2]
    tmp = tempfile.mkdtemp()
    kinds = ["intro", "saints", "names", "question"]
    durs = [4.5, 5.5, 6.0, 5.5]
    paths = []
    for i, k in enumerate(kinds):
        p = os.path.join(tmp, f"s{i}.png")
        scene(k, spec).save(p)
        paths.append(p)
    xf = 0.8
    total = sum(durs) - xf * (len(durs) - 1)
    inputs = []
    for p, dur in zip(paths, durs):
        inputs += ["-loop", "1", "-t", str(dur), "-i", p]
    # μουσική: απαλό pad σε Ρε, παράγεται εδώ (χωρίς δικαιώματα)
    music = (
        "aevalsrc='0.09*sin(2*PI*146.83*t)+0.07*sin(2*PI*220*t)+0.06*sin(2*PI*293.66*t)"
        "+0.04*sin(2*PI*369.99*t)*(0.5+0.5*sin(2*PI*0.1*t))+0.03*sin(2*PI*440*t)*(0.5+0.5*sin(2*PI*0.07*t+1))'"
        f":s=44100:d={total:.2f}"
    )
    inputs += ["-f", "lavfi", "-i", music]
    fc = []
    prev = "[0:v]"
    off = 0.0
    for i in range(1, len(paths)):
        off += durs[i - 1] - xf
        lab = f"[v{i}]"
        fc.append(f"{prev}[{i}:v]xfade=transition=fade:duration={xf}:offset={off:.2f}{lab}")
        prev = lab
    fc.append(f"{prev}format=yuv420p,fade=t=in:st=0:d=0.6,fade=t=out:st={total-0.8:.2f}:d=0.8[v]")
    n = len(paths)
    fc.append(
        f"[{n}:a]aecho=0.8:0.85:120|240:0.35|0.25,lowpass=f=1800,"
        f"afade=t=in:st=0:d=2,afade=t=out:st={total-2:.2f}:d=2,volume=2.6[a]"
    )
    cmd = ["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(fc),
           "-map", "[v]", "-map", "[a]", "-r", "30", "-c:v", "libx264", "-preset", "veryfast",
           "-crf", "26", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "-shortest", out]
    subprocess.run(cmd, check=True)
    print(out, f"{os.path.getsize(out)/1e6:.2f} MB", f"{total:.1f}s")


if __name__ == "__main__":
    main()
