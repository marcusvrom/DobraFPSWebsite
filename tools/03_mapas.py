#!/usr/bin/env python3
"""Malha dos mapas (gerada pelo Simulador: `mapas dump 1 2 3` e `salao`) -> /tmp/<mapa>.npz enxuto.
Tira o que some na escala de maquete: triângulo menor que 6 dm², subsolo e horizonte fora da área jogável.
uso: python tools/03_mapas.py <Simulador/dados/mapa>"""
import numpy as np, sys, json
d = sys.argv[1]
for m, nome, X, Z, amin in [('Grafica', 'grafica', 16, 21.5, .004), ('MareAlta', 'mare', 42.5, 62, .075), ('Moinho', 'moinho', 40.5, 66, .075), ('Lanternas', 'lanternas', 44, 66, .075)]:
    b = open(f'{d}/{m}.bin', 'rb').read(); n, f = np.frombuffer(b, '<i4', 2)
    V = np.frombuffer(b, '<f4', n * 17, 8).reshape(n, 17); I = np.frombuffer(b, '<i4', f * 3, 8 + n * 68).reshape(f, 3)
    P = V[I][:, :, :3]; c = P.mean(1); a = np.linalg.norm(np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), axis=1) / 2
    fio = np.max(np.linalg.norm(P - np.roll(P, 1, 1), axis=2), 1)
    ok = (np.abs(c[:, 0]) < X) & (np.abs(c[:, 2]) < Z) & (a > amin) & (P[:, :, 1].max(1) > -4.2) & (a / fio > .03)
    base = V[I[:, 0], 1]; ok &= ~((P[:, :, 1].max(1) < -3.5) & (V[I[:, 0], 12] != 16))
    ok &= ~((P[:, :, 1].min(1) < -5.5) & (V[I[:, 0], 12] == 0))      # morros recortados do horizonte
    if nome == 'grafica': ok &= c[:, 1] < 4.2          # galpão aberto por cima, como uma caixa sem tampa
    # restos lisos longe de qualquer coisa com textura (morros, navio, varais soltos): fora
    if nome != 'grafica':
        t = V[I[:, 0], 12]; cel = lambda p: ((p[:, [0, 2]] + 100) / 3).astype(int); g = np.zeros((70, 70), bool); k = cel(c[ok & (t != 0)]); g[k[:, 0], k[:, 1]] = True
        g = g | np.roll(g, 1, 0) | np.roll(g, -1, 0) | np.roll(g, 1, 1) | np.roll(g, -1, 1); k = np.clip(cel(c), 0, 69); ok &= g[k[:, 0], k[:, 1]] & ~((t == 0) & (a > 9) & (c[:, 1] < 13) & (np.hypot(c[:, 0] / 40, c[:, 2] / 58) > 1.02))
    F = I[ok]; u, inv = np.unique(F, return_inverse=True); W = V[u]; F = inv.reshape(-1, 3)
    # Unity é canhoto: espelha X e inverte a ordem dos vértices
    pos = W[:, :3] * [-1, 1, 1]; F = F[:, ::-1]
    nrm = W[:, 3:6] * [-1, 1, 1]
    cor = np.clip(W[:, 6:9], 0, 1)                      # linear
    folha = W[:, 12].astype(np.int32); brilho = np.clip(W[:, 13], 0, 1)
    quente = np.clip(W[:, 14:17].max(1), 0, 1)
    print(nome, len(W), 'vértices', len(F), 'faces', pos.min(0).round(1), pos.max(0).round(1))
    np.savez(f'/tmp/{nome}.npz', pos=pos.astype('f4'), nrm=nrm.astype('f4'), cor=cor.astype('f4'), folha=folha, brilho=brilho.astype('f4'), quente=quente.astype('f4'), F=F.astype('i4'))
    W2 = np.concatenate([pos, nrm, cor, folha[:, None], brilho[:, None], quente[:, None]], 1).astype('<f4')
    open(f'/tmp/{nome}.raw', 'wb').write(np.array([len(W2), len(F)], '<i4').tobytes() + W2.tobytes() + F.astype('<i4').tobytes())
