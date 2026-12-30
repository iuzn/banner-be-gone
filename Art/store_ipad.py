#!/usr/bin/env python3
"""App Store pictures for the 13-inch iPad, 2064 x 2752, the words and look of Art/store.py.

Usage: Art/store_ipad.py RAW OUT, where RAW holds real screens of the iPad simulator."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import pathlib, sys
W, H = 2064, 2752
root, raw, store = pathlib.Path(__file__).resolve().parent.parent, pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
font = str(root / "App/Fonts/InstrumentSans.ttf")
def type_(size, name=b"SemiBold"):
    f = ImageFont.truetype(font, size); f.set_variation_by_name(name); return f
def screen(name, width, box=None):
    im = Image.open(raw / f"{name}.png").convert("RGB")
    if box: im = im.crop(box)
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    mask = Image.new("L", im.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, *im.size), round(width * .035), fill=255)
    im.putalpha(mask); return im
def put(page, im, x, y):
    e = 16; r = round(im.width * .035) + e
    shade = Image.new("RGBA", page.size, (0, 0, 0, 0)); ImageDraw.Draw(shade).rounded_rectangle((x - e, y + 30, x + im.width + e, y + im.height + 40), r, fill=(60, 20, 8, 95))
    page.alpha_composite(shade.filter(ImageFilter.GaussianBlur(45)))
    ImageDraw.Draw(page).rounded_rectangle((x - e, y - e, x + im.width + e, y + im.height + e), r, fill="#201B17")
    page.alpha_composite(im, (x, y))
def page(ground, ink, title, y=150, size=164):
    p = Image.new("RGBA", (W, H), ground); d = ImageDraw.Draw(p); f = type_(size)
    for line in title.split("\n"): d.text((W / 2, y), line, ink, f, anchor="ma"); y += round(size * 1.08)
    return p, y
CREAM, RED, INK = "#F3EFE8", "#D8401F", "#201B17"
def build(locale, t, on, popup):
    out = store / locale; out.mkdir(parents=True, exist_ok=True)
    p, y = page(RED, "#FFF8F0", t[0], 190, 208)
    for i, (n, word) in enumerate((("sheet-off", t[1]), ("sheet-on", t[2]))):
        im = screen(n, 944); x = 58 + i * 1004; top = y + 250
        ImageDraw.Draw(p).text((x + 472, top - 120), word, "#FFF8F0", type_(68), anchor="ma"); put(p, im, x, top)
    ImageDraw.Draw(p).multiline_text((W / 2, top + im.height + 130), t[6], "#FFF8F0", type_(88, b"Medium"), anchor="ma", align="center", spacing=26)
    p.convert("RGB").save(out / "1.png")
    p, y = page(CREAM, INK, t[3]); put(p, screen(on, 1560), 252, y + 90); p.convert("RGB").save(out / "2.png")
    p, y = page(INK, "#F4EEE5", t[4])
    for j, m in enumerate(("bar-off", "bar-on")): put(p, screen(m, 1800, BAR), 132, y + 80 + j * 1090)
    p.convert("RGB").save(out / "3.png")
    p, y = page(CREAM, INK, t[5]); put(p, screen(popup, 1560), 252, y + 90); p.convert("RGB").save(out / "4.png")
BAR = (0, 170, 2064, 1330)
build("en-US", ("Read the page.\nSkip the app.", "Before", "After", "Turn it on once,\nthen just read", "The banner goes.\nThe page stays.", "Keep them on\nany site you like", "Hides banners and sheets\nthat ask you to open an app"), "app-on", "popup")
build("tr", ("Sayfayı okuyun.\nUygulama kalsın.", "Önce", "Sonra", "Bir kez açın,\nsonra okuyun", "Banner gider.\nSayfa kalır.", "İstediğiniz sitede\nkapatın", "Uygulamaya çağıran banner\nve pencereleri gizler"), "app-on-tr", "popup-tr")
