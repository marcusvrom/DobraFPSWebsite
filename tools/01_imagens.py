#!/usr/bin/env python3
"""Imagens, fontes, áudio e vídeo do site, a partir do projeto do jogo.
uso: python tools/01_imagens.py <pasta do DobraFPS> <pasta Recordings>"""
import sys, os, subprocess
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
jogo, grav = sys.argv[1], sys.argv[2]
R, M, S = f'{jogo}/Assets/Dobra/Resources', f'{jogo}/Modelagem', 'public'
def webp(im, nome, q=82, w=None):
    if w and im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(f'{S}/img/{nome}.webp', quality=q, method=6, alpha_quality=90)
    print(nome, im.size, os.path.getsize(f'{S}/img/{nome}.webp') // 1024, 'KB')

# elenco: quatro recortes separados do mesmo quadro (componentes ligados, sem sobra do vizinho)
import cv2, numpy as np
h = np.array(Image.open(f'{R}/Hud/Herois.png').convert('RGBA'))
n, lab, st, _ = cv2.connectedComponentsWithStats((h[..., 3] > 8).astype(np.uint8))
big = sorted([i for i in range(1, n) if st[i][4] > 40000], key=lambda i: st[i][0])
for i, nome in zip(big, ['nico', 'kira', 'mica', 'icaro']):
    x, y, w, hh, _ = st[i]; c = h[y:y+hh, x:x+w].copy(); c[..., 3][lab[y:y+hh, x:x+w] != i] = 0
    webp(Image.fromarray(c), f'heroi-{nome}', 88)
for k, nome in enumerate(['mica', 'icaro', 'kira', 'nico']): webp(Image.open(f'{R}/Capa/Fundo-{k}.png'), f'capa-{nome}', 80, 1024)
webp(Image.open(f'{M}/Marca/Logo-DOBRA.png'), 'logo', 88, 1800)
webp(Image.open(f'{M}/Marca/Emblema-DOBRA.png'), 'emblema', 90, 560)
webp(Image.open(f'{M}/Marca/Capa-DOBRA-v2-2520x2000.png'), 'capa', 80, 1600)
Image.open(f'{M}/Marca/Icone-DOBRA.png').resize((192, 192), Image.LANCZOS).save(f'{S}/icone.png')
Image.open(f'{M}/Marca/Capa-DOBRA-v2-2520x2000.png').crop((0, 100, 2520, 1423)).resize((1200, 630), Image.LANCZOS).save(f'{S}/social.jpg', quality=84)
for a, b in [('GraficaVista', 'grafica'), ('MareAltaVista', 'mare'), ('MoinhoVista', 'moinho'), ('LanternasVista', 'lanternas')]: webp(Image.open(f'{R}/{a}.png'), f'mapa-{b}', 78)
webp(Image.open(f'{R}/Visual/Fibra.png').resize((512, 512), Image.LANCZOS).convert('L').convert('RGB'), 'fibra', 80)

# paleta das armas: 256 px sem perda, cada cor é uma tinta
Image.open(f'{R}/Armas3-0.png').convert('RGB').save(f'{S}/img/armas.webp', lossless=True)

# folhas dos mapas: 16 camadas numa tira de 256 x 4096. R: tom, G: segunda tinta (o alfa do original).
# Canal por canal: redimensionar com alfa zera a cor onde a folha é transparente.
tira = Image.new('RGB', (256, 256 * 16))
for i in range(16): r, _, _, a = (c.resize((256, 256), Image.LANCZOS) for c in Image.open(f'{R}/Papeis/Papel-{i:02d}.png').convert('RGBA').split()); tira.paste(Image.merge('RGB', (r, a, r)), (0, 256 * i))
webp(tira, 'folhas', 84)

# ícones dos perfis e truques: máscara branca, 96 px, 8 por linha. A ordem é a de src/dados.ts
rec = {}
for f in ('Recortes.txt', 'Recortes2.txt', 'Recortes3.txt', 'Recortes4.txt'):
    for l in open(f'{R}/Hud/{f}', encoding='utf-8-sig'):
        p = l.strip().split('|')
        if len(p) >= 6: rec[p[1]] = (p[0], *map(int, p[2:6]))
ordem = 'decoy inventor pyro pipa origami carteiro biombo zelador tinteiro remendo passos clone sentinela rede molotov impulso rajada barbante folha algodao aviao encomenda biombo dobradura ratoeira goma borrao respingo fita borracha seta-cima mascara olho muro mao'.split()
atlas = {}; folha = Image.new('RGBA', (96 * 8, 96 * 5))
for i, k in enumerate(ordem):
    a, x, y, w, hh = rec['i_' + k]; atlas.setdefault(a, Image.open(f'{R}/Hud/{a}.png').convert('RGBA'))
    im = atlas[a].crop((x, y, x + w, y + hh)).resize((88, 88), Image.LANCZOS); al = im.getchannel('A')
    branco = Image.new('RGBA', (88, 88), (255, 255, 255, 0)); branco.putalpha(al); folha.paste(branco, (96 * (i % 8) + 4, 96 * (i // 8) + 4))
webp(folha, 'icones', 90)

# fontes (SIL OFL 1.1): só latim, em woff2
from fontTools import subset
for a, b in [('DobraRecorte', 'dobra-recorte'), ('DobraNumero', 'dobra-numero'), ('DobraTexto', 'dobra-texto')]:
    subset.main([f'{R}/Hud/{a}.ttf', '--unicodes=U+0020-017F,U+2010-2026,U+2190-2193,U+20AC,U+00D7', '--flavor=woff2', '--layout-features=*', f'--output-file={S}/fontes/{b}.woff2'])
open(f'{S}/fontes/LICENCAS.txt', 'w').write(open(f'{R}/Hud/Licencas-das-fontes.txt', encoding='utf-8-sig').read())

# capturas reais: (arquivo, segundo, nome)
def ff(*a): subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)
G = lambda a: f'{grav}/auto-20261221-{a}.avi'
for a, t, nome in [('231444/lance-04-primeira', 1.62, 'tiro'), ('230242/lance-11-orbita', 1.52, 'esquadra'), ('230242/lance-21-orbita', 2.42, 'recorte'), ('231039/lance-06-orbita', 2.0, 'nico-ponte'),
                   ('230242/drone-18-drone', .4, 'praca'), ('231444/lance-01-primeira', .5, 'patio'), ('230242/lance-20-orbita', 2.0, 'feira'), ('230730/lance-01-seguir', 2.4, 'lanternas-rua'), ('230927/lance-02-seguir', 1.0, 'salao')]:
    ff('-ss', str(t), '-i', G(a), '-frames:v', '1', '/tmp/q.png'); webp(Image.open('/tmp/q.png').convert('RGB'), f'cena-{nome}', 78, 1280)
for a, t, d, nome in [('231444/lance-04-primeira', .9, 3.0, 'primeira-pessoa'), ('230242/lance-21-orbita', .6, 3.2, 'recorte'), ('230242/drone-18-drone', 0, 5.5, 'praca')]:
    ff('-ss', str(t), '-t', str(d), '-i', G(a), '-an', '-vf', 'fps=30,scale=960:-2', '-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{S}/video/{nome}.mp4')
    print(nome, os.path.getsize(f'{S}/video/{nome}.mp4') // 1024, 'KB')
ff('-i', f'{R}/Musica/VincoFresco.ogg', '-c:a', 'libmp3lame', '-b:a', '112k', f'{S}/som/vinco-fresco.mp3')
# efeitos: (arquivo em Modelagem/Sons-separados-v2.zip, nome no site)
import zipfile
with zipfile.ZipFile(f'{M}/Sons-separados-v2.zip') as z:
    for a, b in [('folha-abre-1', 'abre'), ('folha-fecha-1', 'fecha'), ('carta-1', 'carta'), ('carimbo-1', 'carimbo'), ('furo-1', 'furo'), ('tiro-vinco-1', 'tiro'), ('colar-1-1', 'fita'), ('colado-1', 'colado'), ('cola-ativa-1', 'ativa')]:
        open('/tmp/q.wav', 'wb').write(z.read(f'out/{a}.wav')); ff('-i', '/tmp/q.wav', '-c:a', 'libmp3lame', '-b:a', '80k', f'{S}/som/{b}.mp3')
