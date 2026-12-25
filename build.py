#!/usr/bin/env python3
"""Assemble single-file index.html (+ CrazyGames forced-English copy) from src/.

Art assets in assets/*.png are downscaled, WebP-encoded and base64-inlined
as window.ART so the game stays a true single file (no external requests).
cover.png is only used by covers.py, not inlined.
"""
import base64
import io
import json
import os

from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))

# filename stem -> (max_w, max_h, webp_quality)
ART_SPEC = {}
for stem in (
    'suit-fire suit-water suit-herb suit-star suit-bone '
    'relic-ember-core relic-tide-flask relic-herb-wreath relic-star-chart '
    'relic-bone-flute relic-golden-scale relic-cat-charm relic-cauldron '
    'relic-hourglass relic-jester-mask relic-lens relic-wax-seal relic-frame '
    'icon-coin icon-potion icon-key'
).split():
    ART_SPEC[stem] = (128, 128, 82)
ART_SPEC['keeper'] = (360, 452, 80)
ART_SPEC['bg'] = (640, 860, 72)  # source file is bg-stall.png


def art_data_uris():
    art = {}
    total = 0
    for stem, (mw, mh, q) in ART_SPEC.items():
        fname = 'bg-stall.png' if stem == 'bg' else stem + '.png'
        path = os.path.join(ROOT, 'assets', fname)
        im = Image.open(path)
        im.thumbnail((mw, mh), Image.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, 'WEBP', quality=q, method=4)
        raw = buf.getvalue()
        total += len(raw)
        art[stem] = 'data:image/webp;base64,' + base64.b64encode(raw).decode()
    print(f'art: {len(art)} images, {total} bytes webp '
          f'({total * 4 // 3} base64)')
    return art


def main():
    tpl = open(os.path.join(ROOT, 'src/template.html'), encoding='utf-8').read()
    core = open(os.path.join(ROOT, 'src/core.js'), encoding='utf-8').read()
    ui = open(os.path.join(ROOT, 'src/ui.js'), encoding='utf-8').read()
    art_json = json.dumps(art_data_uris(), separators=(',', ':'))
    html = (tpl.replace('/*__CORE__*/', core)
               .replace('/*__UI__*/', ui)
               .replace('/*__ART__*/null', art_json))
    assert '/*__CORE__*/' not in html and '/*__UI__*/' not in html
    assert '/*__ART__*/' not in html
    with open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(html)
    cg = html.replace('window.FORCE_LANG=null;', "window.FORCE_LANG='en';")
    import re as _re  # CrazyGames包不带自站GA4
    cg = _re.sub(r"<!-- Google tag.*?gtag\('config'.*?</script>\n", "", cg, flags=_re.S)
    assert cg != html
    os.makedirs(os.path.join(ROOT, 'crazygames-single'), exist_ok=True)
    with open(os.path.join(ROOT, 'crazygames-single/index.html'), 'w',
              encoding='utf-8') as f:
        f.write(cg)
    print('index.html', len(html.encode()),
          'bytes; crazygames-single/index.html', len(cg.encode()), 'bytes')


if __name__ == '__main__':
    main()
