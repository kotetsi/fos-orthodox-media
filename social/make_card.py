#!/usr/bin/env python3
"""ΦΩΣ — κάρτα «Ο Άγιος της ημέρας» 1080x1350.

Χρήση: python3 -I make_card.py card.json out.png
card.json: {"label": "ΤΙΜΑΜΕ ΣΗΜΕΡΑ" (προαιρετικό, για πολλούς Αγίους), "date_label": "13 Δεκεμβρίου", "title": ["Αγία Λουκία", "η Παρθενομάρτυς"], "line": "Συρακούσες, 4ος αιώνας"}
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw, ImageFilter
import make_reel as R

W, H = 1080, 1350


def main():
    c = json.load(open(sys.argv[1], encoding="utf-8"))
    img = Image.new("RGB", (W, H), (53, 37, 29))
    halo = Image.new("L", (W, H), 0)
    ImageDraw.Draw(halo).ellipse((W / 2 - 450, 120, W / 2 + 450, 1000), fill=150)
    img = Image.composite(Image.new("RGB", (W, H), (120, 88, 62)), img, halo.filter(ImageFilter.GaussianBlur(200)))
    d = ImageDraw.Draw(img)
    R.W = W
    bar, pos = R.cross(d, W / 2, 150, 300, R.CREAM)
    img.paste(bar, pos, bar)
    label = c.get("label", "Ο ΑΓΙΟΣ ΤΗΣ ΗΜΕΡΑΣ")
    R.centered(d, 520, "   ".join(" ".join(w) for w in label.split()), R.font(R.SANS, 36), R.GOLD)
    f = R.fit(d, c["title"], R.SERIF, 100, 960)
    y = R.centered(d, 610, "\n".join(c["title"]), f, R.CREAM, 1.2)
    if c.get("line"):
        R.centered(d, y + 30, c["line"], R.fit(d, [c["line"]], R.SANS, 44, 960), R.SOFT)
    R.centered(d, 1130, c["date_label"], R.font(R.SANS, 48), R.GOLD)
    t = "Φ Ω Σ   ·   Π Ι Σ Τ Η   ·   Π Α Ρ Α Δ Ο Σ Η   ·   Ζ Ω Η"
    f2 = R.font(R.SANS, 28)
    d.text(((W - d.textlength(t, font=f2)) / 2, H - 90), t, font=f2, fill=R.GOLD)
    img.save(sys.argv[2])
    print(sys.argv[2])


if __name__ == "__main__":
    main()
