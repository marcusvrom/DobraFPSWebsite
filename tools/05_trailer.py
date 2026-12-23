#!/usr/bin/env python3
"""Trailer em peso de web, mais o trecho mudo que passa no telão.
uso: python tools/05_trailer.py <DOBRA-trailer-16x9.mp4> [segundo em que começa o trecho do telão]"""
import subprocess, sys, os
from PIL import Image
v, ini = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else '21.8'
ff = lambda *a: subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)
# 1080p60 com teto de 3,2 Mbps: cerca de 28 MB por 70 s, e o vídeo começa antes de baixar inteiro
ff('-i', v, '-c:v', 'libx264', '-crf', '28', '-maxrate', '3200k', '-bufsize', '6400k', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', 'public/video/trailer.mp4')
ff('-ss', ini, '-t', '10', '-i', v, '-an', '-vf', 'fps=30,scale=960:-2', '-c:v', 'libx264', '-crf', '27', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', 'public/video/telao.mp4')
ff('-ss', ini, '-i', v, '-frames:v', '1', '/tmp/q.png'); Image.open('/tmp/q.png').convert('RGB').resize((1280, 720), Image.LANCZOS).save('public/img/telao.webp', quality=78, method=6)
for f in ('video/trailer.mp4', 'video/telao.mp4', 'img/telao.webp'): print(f, os.path.getsize('public/' + f) // 1024, 'KB')
