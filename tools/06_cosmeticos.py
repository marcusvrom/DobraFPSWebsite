#!/usr/bin/env python3
"""Cosméticos: retratos dos trajes, miniaturas, estampas, adesivos, danças e as três lâminas.
uso: python tools/06_cosmeticos.py <pasta do DobraFPS> <pasta das peças> <pasta dos retratos>
  peças:    o Simulador grava as malhas de Laminas.cs em .bin (32 bytes por canto: posição, cor linear, tinta e brilho)
  retratos: tools/retratos/ (página que refaz a luz de Anime.shader) grava codigo-0.png a codigo-3.png"""
import sys, os, numpy as np, cv2
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
jogo, pecas, ret = sys.argv[1:4]; R = f'{jogo}/Assets/Dobra/Resources'; S = 'public/img'
def webp(im, nome, q=84): im.save(f'{S}/{nome}.webp', quality=q, method=6, alpha_quality=88); print(nome, im.size, os.path.getsize(f'{S}/{nome}.webp') // 1024, 'KB')

# trajes: um arquivo por coleção, quatro bonecos lado a lado, com a margem creme de adesivo
C, A = 560, 1060
for c in ('original', 'jornal', 'festival', 'correio', 'mesa'):
    tira = Image.new('RGBA', (C * 4, A))
    for s in range(4):
        im = cv2.imread(f'{ret}/{c}-{s}.png', -1).astype(np.float32); im[..., :3] *= im[..., 3:] / 255      # premultiplica antes de reduzir
        im = cv2.resize(im, None, fx=.7067, fy=.7067, interpolation=cv2.INTER_AREA); h, w = im.shape[:2]; x = (w - C) // 2; im = im[:A, x:x + C]
        if im.shape[0] < A: im = np.pad(im, ((0, A - im.shape[0]), (0, 0), (0, 0)))
        al = im[..., 3]; m = cv2.GaussianBlur(cv2.dilate(al, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))), (0, 0), 1.1); m = np.clip((m - 90) * 2.2, 0, 255)
        k = al[..., None] / 255; cor = im[..., :3] + (1 - k) * np.array([224, 243, 253], np.float32); o = np.dstack([cor[..., ::-1], np.maximum(m, al)]).clip(0, 255).astype(np.uint8)
        tira.paste(Image.fromarray(o), (C * s, 0))
    webp(tira, f'traje-{c}', 84)

# 26 miniaturas (8 x 4) e a folha de adesivos e danças (4 x 3)
im = Image.open(f'{R}/Trajes/pecas.png').convert('RGBA').resize((1440, 720), Image.LANCZOS); a = np.array(im).astype(np.float32) / 255; a[..., :3] = np.clip(a[..., :3] ** .78 * 1.06, 0, 1); webp(Image.fromarray((a * 255).astype(np.uint8)), 'pecas', 84)
f = Image.new('RGBA', (880, 660))
for i, n in enumerate('koi onigiri tsuru olho cereja chama fita brilho'.split()): f.paste(Image.open(f'{R}/Enfeites/{n}.png').convert('RGBA').resize((212, 212), Image.LANCZOS), (220 * (i % 4) + 4, 220 * (i // 4) + 4))
for i in range(4): im = Image.open(f'{R}/Dancas/Danca-{i + 1}.png').convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((208, 208), Image.LANCZOS); f.paste(im, (220 * i + (220 - im.width) // 2, 440 + (220 - im.height) // 2))
webp(f, 'adesivos', 88)
f = Image.new('RGBA', (1536, 384))       # tramas do biombo
for i, n in enumerate('jornal festival correio mesa'.split()): f.paste(Image.open(f'{R}/Trajes/{n}-trama.png').convert('RGBA').resize((384, 384), Image.LANCZOS), (384 * i, 0))
webp(f, 'tramas', 80)

# lâminas: /tmp/lamina-<peça>.raw, 11 números por canto: posição, cor de tela, tinta, brilho e normal
import bpy
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, 1) ** (1 / 2.4) - .055)
o = {}
for n in ('Lua_Fio', 'Lua_Cabo', 'Leque_Fio', 'Leque_Cabo', 'Leque_Livre'):
    b = open(f'{pecas}/{n}.bin', 'rb').read(); a = np.frombuffer(b, '<f4', offset=4).reshape(-1, 8).copy(); a[:, 0] *= -1; a[:, 3:6] = srgb(a[:, 3:6])
    p = a[:, :3].reshape(-1, 3, 3); q = np.cross(p[:, 2] - p[:, 0], p[:, 1] - p[:, 0]); q /= np.maximum(np.linalg.norm(q, axis=1, keepdims=True), 1e-12); o[n] = np.hstack([a, np.repeat(q, 3, 0)])      # Unity é canhoto
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=f'{R}/Armas.fbx'); tex = np.array(Image.open(f'{R}/Armas-0.png').convert('RGB')).astype(np.float32) / 255; T = tex.shape[0]
for ob in bpy.data.objects:
    if not ob.name.startswith('Tesoura') or ob.type != 'MESH': continue
    me = ob.data; me.calc_loop_triangles(); uv = np.array([u.uv for u in me.uv_layers[0].data]); L = np.array([t.loops for t in me.loop_triangles]); V = np.array([ob.matrix_world @ v.co for v in me.vertices]); I = np.array([t.vertices for t in me.loop_triangles])
    P = V[I]; U = uv[L]; q = U * .72 + U.mean(1, keepdims=True) * .28                       # cor um pouco para dentro do triângulo, longe da costura
    c = tex[np.clip(((1 - q[..., 1]) * T).astype(int), 0, T - 1), np.clip((q[..., 0] * T).astype(int), 0, T - 1)]
    N = np.array([me.corner_normals[i].vector for i in L.ravel()])
    a = np.zeros((len(P) * 3, 11)); a[:, 8:] = N[:, [0, 2, 1]] * [1, 1, -1]; a[:, 0] = P[..., 0].ravel(); a[:, 1] = P[..., 2].ravel(); a[:, 2] = -P[..., 1].ravel(); a[:, 3:6] = c.reshape(-1, 3)
    o[ob.name.replace('.', '_').replace(' ', '_')] = a
for n, a in o.items(): a.astype('<f4').tofile(f'/tmp/lamina-{n}.raw'); print(n, len(a) // 3, a[:, :3].min(0).round(3), a[:, :3].max(0).round(3))

# armas com estampa e adesivo (tools/retratos/armas.html), com margem creme
for n in ('seigaiha', 'recorte', 'manga', 'xadrez'):
    im = Image.open(f'{ret}/arma-{n}.png'); im = im.crop(im.getbbox()); im = im.resize((1000, round(im.height * 1000 / im.width)), Image.LANCZOS); b = Image.new('RGBA', (im.width + 40, im.height + 40)); b.paste(im, (20, 20)); a = np.array(b).astype(np.float32); al = a[..., 3]
    m = np.clip((cv2.GaussianBlur(cv2.dilate(al, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (23, 23))), (0, 0), 1.2) - 90) * 2.2, 0, 255); k = al[..., None] / 255; cor = a[..., :3] * k + (1 - k) * np.array([253, 243, 224], np.float32)
    webp(Image.fromarray(np.dstack([cor, np.maximum(m, al)]).clip(0, 255).astype(np.uint8)), f'arma-{n}', 86)

# rostos dos bilhetes: base, foco, feliz, dor x Mica, Ícaro, Kira, Nico
rec = {p[1]: tuple(map(int, p[2:6])) for l in open(f'{R}/Hud/Recortes.txt', encoding='utf-8-sig') if len(p := l.strip().split('|')) >= 6 and p[0] == 'Adesivos'}
A_ = Image.open(f'{R}/Hud/Adesivos.png').convert('RGBA'); f = Image.new('RGBA', (160 * 4, 160 * 4))
for j, e in enumerate(('base', 'foco', 'feliz', 'dor')):
    for i in range(4): x, y, w, h = rec[f'{e}{i}']; f.paste(A_.crop((x, y, x + w, y + h)).resize((160, 160), Image.LANCZOS), (160 * i, 160 * j))
webp(f, 'rostos', 84)
