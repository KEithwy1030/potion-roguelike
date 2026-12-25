#!/usr/bin/env python3
"""Compose CrazyGames covers (1920x1080, 800x1200, 512x512) from assets/cover.png + title."""
import os

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'covers')
os.makedirs(OUT, exist_ok=True)
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
CJK = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
GOLD = (255, 201, 60)
WHITE = (255, 255, 255)
STROKE = (42, 21, 56)  # deep purple outline, matches assets/STYLE.md
COVER = Image.open(os.path.join(ROOT, 'assets', 'cover.png')).convert('RGB')


def crop_to(w, h, cx=0.5, cy=0.5):
    """Crop COVER to aspect w:h around focal point (cx, cy in 0..1), resize to w,h."""
    sw, sh = COVER.size
    target = w / h
    if sw / sh > target:
        cw, ch = int(sh * target), sh
    else:
        cw, ch = sw, int(sw / target)
    x = min(max(int(sw * cx - cw / 2), 0), sw - cw)
    y = min(max(int(sh * cy - ch / 2), 0), sh - ch)
    return COVER.crop((x, y, x + cw, y + ch)).resize((w, h), Image.LANCZOS)


def shade(img, top_h=0, bottom_h=0, alpha=190):
    """Dark gradient at top and/or bottom so title text stays readable."""
    w, h = img.size
    grad = Image.new('L', (1, h), 0)
    px = grad.load()
    for yy in range(h):
        a = 0
        if top_h and yy < top_h:
            a = max(a, int(alpha * (1 - yy / top_h)))
        if bottom_h and yy > h - bottom_h:
            a = max(a, int(alpha * (yy - (h - bottom_h)) / bottom_h))
        px[0, yy] = a
    dark = Image.new('RGB', (w, h), (16, 7, 32))
    return Image.composite(dark, img, grad.resize((w, h)))


def title(d, cx, y, size):
    """Two-line POTION / PANIC centered at cx; returns y below the block."""
    for txt, col in (('POTION', GOLD), ('PANIC', WHITE)):
        f = ImageFont.truetype(BOLD, size)
        tw = d.textlength(txt, font=f)
        d.text((cx - tw / 2, y), txt, font=f, fill=col,
               stroke_width=max(3, size // 22), stroke_fill=STROKE)
        y += int(size * 1.04)
    return y


def subtitle(d, cx, y, size, text='Brew recipes. Stack relics. Clear 8 orders!'):
    f = ImageFont.truetype(BOLD, size)
    tw = d.textlength(text, font=f)
    d.text((cx - tw / 2, y), text, font=f, fill=(255, 233, 196),
           stroke_width=max(2, size // 16), stroke_fill=STROKE)


# 1920x1080 landscape: full key art (already 16:9), title in the night sky
img = shade(crop_to(1920, 1080), top_h=430, alpha=170)
d = ImageDraw.Draw(img)
y = title(d, 960, 36, 168)
subtitle(d, 960, y + 6, 46)
img.save(os.path.join(OUT, 'cover-1920x1080.png'))

# 800x1200 portrait: crop on keeper + exploding bottle, title on top
img = shade(crop_to(800, 1200, cx=0.60), top_h=400, alpha=185)
d = ImageDraw.Draw(img)
y = title(d, 400, 30, 118)
fc = ImageFont.truetype(CJK, 58)
tw = d.textlength('爆单魔药', font=fc)
d.text((400 - tw / 2, y + 8), '爆单魔药', font=fc, fill=GOLD,
       stroke_width=3, stroke_fill=STROKE)
img.save(os.path.join(OUT, 'cover-800x1200.png'))

# 512x512 square: keeper crop, title band at bottom
img = shade(crop_to(512, 512, cx=0.62, cy=0.42), bottom_h=210, alpha=205)
d = ImageDraw.Draw(img)
f = ImageFont.truetype(BOLD, 66)
for i, (txt, col) in enumerate((('POTION', GOLD), ('PANIC', WHITE))):
    tw = d.textlength(txt, font=f)
    d.text(((512 - tw) / 2, 356 + i * 70), txt, font=f, fill=col,
           stroke_width=4, stroke_fill=STROKE)
img.save(os.path.join(OUT, 'cover-512x512.png'))

print('covers done:', sorted(os.listdir(OUT)))
