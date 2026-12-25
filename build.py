#!/usr/bin/env python3
"""Assemble single-file index.html (+ CrazyGames forced-English copy) from src/."""
import os
ROOT = os.path.dirname(os.path.abspath(__file__))
tpl = open(os.path.join(ROOT, 'src/template.html'), encoding='utf-8').read()
core = open(os.path.join(ROOT, 'src/core.js'), encoding='utf-8').read()
ui = open(os.path.join(ROOT, 'src/ui.js'), encoding='utf-8').read()
html = tpl.replace('/*__CORE__*/', core).replace('/*__UI__*/', ui)
assert '/*__CORE__*/' not in html and '/*__UI__*/' not in html
with open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8') as f:
    f.write(html)
cg = html.replace('window.FORCE_LANG=null;', "window.FORCE_LANG='en';")
assert cg != html
os.makedirs(os.path.join(ROOT, 'crazygames-single'), exist_ok=True)
with open(os.path.join(ROOT, 'crazygames-single/index.html'), 'w', encoding='utf-8') as f:
    f.write(cg)
print('index.html', len(html.encode()), 'bytes; crazygames-single/index.html', len(cg.encode()), 'bytes')
