#!/usr/bin/env python3
"""Compose CrazyGames covers (1920x1080, 800x1200, 512x512) from verify screenshots + title."""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(ROOT, 'shots')
OUT = os.path.join(ROOT, 'covers')
os.makedirs(OUT, exist_ok=True)
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
CJK = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
GOLD = (255, 217, 77)
WHITE = (255, 255, 255)

def bg(w, h):
    img = Image.new('RGB', (w, h), (20, 11, 38))
    glow = Image.new('RGB', (w, h), (0, 0, 0))
    d = ImageDraw.Draw(glow)
    d.ellipse([-w*0.2, -h*0.55, w*0.75, h*0.45], fill=(74, 42, 110))
    d.ellipse([w*0.55, h*0.55, w*1.25, h*1.45], fill=(94, 42, 58))
    glow = glow.filter(ImageFilter.GaussianBlur(90))
    return Image.blend(img, glow, 0.85)

def paste_rounded(base, shot, box, radius=28):
    x, y, w, h = box
    im = Image.open(shot).convert('RGB')
    # center-crop to box aspect
    target = w / h
    sw, sh = im.size
    if sw / sh > target:
        nw = int(sh * target); im = im.crop(((sw-nw)//2, 0, (sw-nw)//2+nw, sh))
    else:
        nh = int(sw / target); im = im.crop((0, (sh-nh)//2, sw, (sh-nh)//2+nh))
    im = im.resize((w, h), Image.LANCZOS)
    mask = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, w, h], radius, fill=255)
    base.paste(im, (x, y), mask)
    ImageDraw.Draw(base).rounded_rectangle([x, y, x+w, y+h], radius, outline=(255, 217, 77), width=5)

def title(d, x, y, size, align='left'):
    f1 = ImageFont.truetype(BOLD, size)
    f2 = ImageFont.truetype(BOLD, int(size*0.92))
    for i, (txt, f, col) in enumerate([('POTION', f1, GOLD), ('PANIC', f2, WHITE)]):
        if align == 'center':
            tw = d.textlength(txt, font=f)
            d.text((x-tw/2, y+i*size*1.05), txt, font=f, fill=col,
                   stroke_width=max(2, size//28), stroke_fill=(58, 28, 0))
        else:
            d.text((x, y+i*size*1.05), txt, font=f, fill=col,
                   stroke_width=max(2, size//28), stroke_fill=(58, 28, 0))

# 1920x1080 landscape: title left, gameplay right
img = bg(1920, 1080); d = ImageDraw.Draw(img)
title(d, 110, 240, 190)
f = ImageFont.truetype(BOLD, 52)
d.text((118, 680), 'Brew recipes. Stack relics.', font=f, fill=(205, 188, 240))
d.text((118, 748), 'Clear 8 crazy orders!', font=f, fill=(205, 188, 240))
fc = ImageFont.truetype(CJK, 64)
d.text((118, 850), '爆单魔药', font=fc, fill=GOLD)
paste_rounded(img, os.path.join(SHOTS, '02-trio-selected.png'), (1080, 90, 760, 900))
img.save(os.path.join(OUT, 'cover-1920x1080.png'))

# 800x1200 portrait: title top, mobile gameplay below
img = bg(800, 1200); d = ImageDraw.Draw(img)
title(d, 400, 56, 118, align='center')
paste_rounded(img, os.path.join(SHOTS, '13-mobile-selected.png'), (70, 360, 660, 780))
img.save(os.path.join(OUT, 'cover-800x1200.png'))

# 512x512 square: gameplay crop + title bottom
img = bg(512, 512); d = ImageDraw.Draw(img)
paste_rounded(img, os.path.join(SHOTS, '02-trio-selected.png'), (26, 26, 460, 330), radius=22)
f = ImageFont.truetype(BOLD, 62)
for i, (txt, col) in enumerate([('POTION', GOLD), ('PANIC', WHITE)]):
    tw = d.textlength(txt, font=f)
    d.text(((512-tw)/2, 368+i*66), txt, font=f, fill=col, stroke_width=2, stroke_fill=(58, 28, 0))
img.save(os.path.join(OUT, 'cover-512x512.png'))
print('covers done:', os.listdir(OUT))
