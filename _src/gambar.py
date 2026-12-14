#!/usr/bin/env python3
"""Ikon dan og.png Pangkatku. Jalankan dari akar repo: python3 _src/gambar.py"""
import base64, pathlib
from playwright.sync_api import sync_playwright
AKAR = pathlib.Path(__file__).resolve().parent.parent
IMG = AKAR / "assets" / "img"; IMG.mkdir(parents=True, exist_ok=True)
def b64(p): return "data:font/woff2;base64," + base64.b64encode((AKAR / p).read_bytes()).decode()
JN = b64("assets/fonts/archivo-narrow-latin-700-normal.woff2"); BD = b64("assets/fonts/archivo-latin-400-normal.woff2")
LOGO = ('<svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="30" height="30" rx="5" fill="#17305C"/>'
        '<path d="M9 25h18M9 19.5h18M9 14h18" stroke="#D8B25A" stroke-width="3.2" stroke-linecap="round"/><path d="M18 6.5 22 10.5h-8z" fill="#D8B25A"/></svg>')
(IMG / "favicon.svg").write_text(LOGO, encoding="utf-8")
IKON = """<!doctype html><html><head><style>html,body{margin:0;width:%(s)dpx;height:%(s)dpx;background:%(bg)s;display:grid;place-items:center}svg{width:%(w)dpx;height:auto}</style></head><body>%(logo)s</body></html>"""

def rung(g, nama, ket, kelas, bar):
    b = "".join(f'<b class="{"" if i < bar else "k"}"></b>' for i in range(4))
    return f'<li class="{kelas}"><span class="gp">{b}</span><span class="g">{g}</span><span class="t"><strong>{nama}</strong>{ket}</span></li>'

PAPAN = "".join([
    rung("IV/a", "Pembina", "Perkiraan 1 Januari 2040", "", 1),
    rung("III/d", "Penata Tingkat I", "Perkiraan 1 Januari 2036", "", 4),
    rung("III/c", "Penata", "Perkiraan 1 Januari 2032", "", 3),
    rung("III/b", "Penata Muda Tingkat I", "Perkiraan 1 Januari 2028", "", 2),
    rung("III/a", "Penata Muda", "Sekarang", "kini", 1),
])
OG = """<!doctype html><html><head><style>
@font-face{font-family:N;src:url(%(jn)s) format('woff2');font-weight:700}@font-face{font-family:B;src:url(%(bd)s) format('woff2')}
html,body{margin:0;width:1200px;height:630px;background:#fff;font-family:B;color:#182033;overflow:hidden}
.w{display:grid;grid-template-columns:600px 1fr;height:100%%}.k{padding:0 0 0 64px;align-self:center}
.m{display:flex;gap:12px;align-items:center;font:700 46px N;margin-bottom:24px;color:#17305C}.m svg{width:50px;height:50px}
h1{font:700 76px/1.0 N;margin:0 0 22px;color:#17305C}p{font-size:28px;line-height:1.38;margin:0;color:#556074}
.p{background:#17305C;display:grid;place-items:center}
.b{width:470px;background:#EDE6D5;border:3px solid #C9B68C;border-radius:20px;padding:22px 20px}
ol{list-style:none;margin:0;padding:0;display:grid;gap:9px}
li{display:grid;grid-template-columns:44px 84px 1fr;gap:12px;align-items:center;background:#F7F3EA;border:1px solid #D8CDB4;border-radius:11px;padding:11px 14px}
li.kini{background:#17305C;border-color:#17305C;color:#fff}li.kini .g{color:#fff}
.gp{display:grid;gap:4px}.gp b{display:block;height:5px;border-radius:3px;background:#C99A2E}.gp b.k{background:#D8CDB4}li.kini .gp b.k{background:rgba(255,255,255,.25)}
.g{font:700 34px/1 N;color:#17305C}.t{font-size:18px;line-height:1.3}.t strong{display:block;font-size:19px}
</style></head><body><div class="w"><div class="k"><div class="m">%(logo)s<span>Pangkatku</span></div>
<h1>Kapan saya naik pangkat?</h1><p>Angka kredit, kenaikan pangkat dan jenjang, gaji berkala, pensiun, dan contoh SKP.</p></div>
<div class="p"><div class="b"><ol>%(papan)s</ol></div></div></div></body></html>"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for n, s, w, bg in [("ikon-32.png", 32, 30, "#fff"), ("ikon-180.png", 180, 140, "#17305C"), ("ikon-192.png", 192, 150, "#17305C"), ("ikon-512.png", 512, 400, "#17305C"), ("ikon-maskable-512.png", 512, 300, "#17305C")]:
        pg = b.new_page(viewport={"width": s, "height": s}); pg.set_content(IKON % {"s": s, "w": w, "logo": LOGO, "bg": bg}); pg.screenshot(path=str(IMG / n)); pg.close()
    pg = b.new_page(viewport={"width": 1200, "height": 630}); pg.set_content(OG % {"jn": JN, "bd": BD, "logo": LOGO, "papan": PAPAN}); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(300)
    pg.screenshot(path=str(IMG / "og.png")); b.close()
print("ok")
