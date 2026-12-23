"""Fotografa trajes.html e armas.html com o Chrome. Rode dentro de uma pasta de trabalho com:
  c0..c3.glb (corpos.py), lam/ (peças do Simulador), tex/<coleção>-<0..3>.png (pinturas; "original" é o quarto de Art/Papel.png de cada um),
  enf/ -> Resources/Enfeites, nm/ -> node_modules, site/ -> public, out/, e os dois .html ao lado.
uso: python fotografa.py"""
import base64, functools, http.server, threading
from playwright.sync_api import sync_playwright
class Quieto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Quieto); threading.Thread(target=s.serve_forever, daemon=True).start(); base = f'http://127.0.0.1:{s.server_port}'
J=[('Vinco','MiraPonto','seigaiha',6.5,'koi',.02,.045,.06,.12),('Picote',None,'recorte',5.9,'onigiri',.0,.045,.05,-.15),('Reticula',None,'manga',5.9,'cereja',-.045,.045,.055,.2),('Prisma',None,'xadrez',6.5,'chama',-.2,.012,.055,-.1)]
png = lambda d, n: open(f'out/{n}.png', 'wb').write(base64.b64decode(d.split(',')[1]))
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); p = b.new_page()
    p.goto(base + '/trajes.html'); p.wait_for_function("document.title=='ok'")
    for c in ('original', 'jornal', 'festival', 'correio', 'mesa'):
        for i, giro in enumerate((.2, .1, -.1, -.2)): png(p.evaluate('a => faz(...a)', [c, i, giro]), f'{c}-{i}')
    p.goto(base + '/armas.html'); p.wait_for_function("document.title=='ok'")
    for j in J: png(p.evaluate('a => faz(...a)', list(j))[0], f'arma-{j[2]}')
    b.close()
