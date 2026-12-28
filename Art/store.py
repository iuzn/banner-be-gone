#!/usr/bin/env python3
"""App Store pictures, 1320 x 2868, from real simulator screens in build/raw. Writes build/store/<locale>/."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import pathlib
W, H = 1320, 2868
root = pathlib.Path(__file__).resolve().parent.parent
raw, font = root / "build/raw", str(root / "App/Fonts/InstrumentSans.ttf")
def type_(size, name=b"SemiBold"):
    f = ImageFont.truetype(font, size); f.set_variation_by_name(name); return f
def screen(name, width, box=None):
    im = Image.open(raw / f"{name}.png").convert("RGB")
    if box: im = im.crop(box)
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    mask = Image.new("L", im.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, *im.size), round(width * .115), fill=255)
    im.putalpha(mask); return im
def put(page, im, x, y):
    e = 14; r = round(im.width * .115) + e
    shade = Image.new("RGBA", page.size, (0, 0, 0, 0)); ImageDraw.Draw(shade).rounded_rectangle((x - e, y + 30, x + im.width + e, y + im.height + 40), r, fill=(60, 20, 8, 95))
    page.alpha_composite(shade.filter(ImageFilter.GaussianBlur(45)))
    ImageDraw.Draw(page).rounded_rectangle((x - e, y - e, x + im.width + e, y + im.height + e), r, fill="#201B17")
    page.alpha_composite(im, (x, y))
def page(ground, ink, title, y=170, size=132):
    p = Image.new("RGBA", (W, H), ground); d = ImageDraw.Draw(p); f = type_(size)
    while max(d.textlength(l, f) for l in title.split("\n")) > W - 160: size -= 4; f = type_(size)
    for line in title.split("\n"):
        d.text((W / 2, y), line, ink, f, anchor="ma"); y += round(size * 1.08)
    return p, y
CREAM, RED, NIGHT, INK = "#F3EFE8", "#D8401F", "#201B17", "#201B17"
def build(locale, t, on, popup):
    out = root / "build/store" / locale; out.mkdir(parents=True, exist_ok=True)
    p, y = page(RED, "#FFF8F0", t[0], 210, 168); small = type_(58)
    d = ImageDraw.Draw(p)
    for i, (n, word) in enumerate((("sheet-off", t[1]), ("sheet-on", t[2]))):
        im = screen(n, 594, (0, 0, 1206, 2400)); x = 44 + i * 638; top = y + 300
        d.text((x + 297, top - 110), word, "#FFF8F0", small, anchor="ma"); put(p, im, x, top)
        d = ImageDraw.Draw(p)
    d.multiline_text((W / 2, y + 300 + 1182 + 170), t[6], "#FFF8F0", type_(76, b"Medium"), anchor="ma", align="center", spacing=22)
    p.convert("RGB").save(out / "1.png")
    for i, (n, title, g, k) in enumerate(((on, t[3], CREAM, INK), ("bar-off", t[4], NIGHT, "#F4EEE5"), (popup, t[5], CREAM, INK)), 2):
        p, y = page(g, k, title)
        if n == "bar-off":
            for j, m in enumerate(("bar-off", "page-on")): put(p, screen(m, 1100, (0, 170, 1206, 1330)), 110, y + 90 + j * 1150)
        else: put(p, screen(n, 1040), 140, y + 110)
        p.convert("RGB").save(out / f"{i}.png")
build("en-US", ("Read the page.\nSkip the app.", "Before", "After", "Turn it on once,\nthen just read", "The banner goes.\nThe page stays.", "Keep them on\nany site you like", "Hides banners and sheets\nthat ask you to open an app"), "app-on", "popup")
build("tr", ("Sayfayı okuyun.\nUygulama kalsın.", "Önce", "Sonra", "Bir kez açın,\nsonra okuyun", "Banner gider.\nSayfa kalır.", "İstediğiniz sitede\nkapatın", "Uygulamaya çağıran banner\nve pencereleri gizler"), "app-on-tr", "popup-tr")
