import * as THREE from 'three';
import { arq } from '../config';
import { textura, type Cena, type Quadro } from '../nucleo/palco';
import { calmo, elastica, trecho } from '../nucleo/util';
import { Folha } from './papel';

interface Foto { arte: string; video?: string; x: number; y: number; z: number; w: number; n: number; gira: number }
/** x em larguras de tela a partir do começo da seção; y, z e w em unidades. */
const LARGA: Foto[] = [
  { arte: 'cena-recorte', x: -.27, y: .55, z: -2.4, w: 9.4, n: 6, gira: .035 },
  { arte: 'cena-tiro', video: 'primeira-pessoa', x: .72, y: .75, z: -1.4, w: 8.2, n: 4, gira: -.03 },
  { arte: 'cena-patio', x: 1.06, y: -2.35, z: .4, w: 3.9, n: 2, gira: .06 },
  { arte: 'cena-nico-ponte', x: 1.2, y: 2.7, z: -3.6, w: 5.2, n: 4, gira: .04 },
  { arte: 'cena-praca', video: 'praca', x: 1.78, y: .7, z: -1.6, w: 7.6, n: 4, gira: .025 },
  { arte: 'cena-feira', x: 2.09, y: -2.2, z: .6, w: 3.8, n: 2, gira: -.07 },
  { arte: 'cena-lanternas-rua', x: 2.2, y: 2.75, z: -3.4, w: 5, n: 4, gira: -.03 },
  { arte: 'cena-recorte', video: 'recorte', x: 2.86, y: .7, z: -1.4, w: 7.8, n: 4, gira: -.02 },
  { arte: 'cena-esquadra', x: 3.17, y: -2.2, z: .5, w: 4, n: 2, gira: .05 },
];
const EMPE: Foto[] = [
  { ...LARGA[1], x: .55, y: 2.35, w: 5.4, z: -.6 }, { ...LARGA[2], x: 1.02, y: 3.1, w: 3 }, { ...LARGA[4], x: 1.55, y: 2.35, w: 5.4, z: -.6 },
  { ...LARGA[6], x: 2.04, y: 3.2, w: 3.4 }, { ...LARGA[7], x: 2.55, y: 2.35, w: 5.4, z: -.6 },
];

/** Capturas do jogo, vincadas como mapa de bolso. Cada uma se abre quando entra na tela. */
export class Fotos implements Cena {
  raiz = new THREE.Group(); secao = 'papel'; private itens: { f: Folha; d: Foto; video?: HTMLVideoElement }[] = [];
  private artes = new Map<string, THREE.Texture>(); private videos = new Map<string, HTMLVideoElement>(); private modo = '';
  async carrega() { await Promise.all(LARGA.map(async f => this.artes.set(f.arte, await textura(f.arte)))); this.modo = ''; }
  private monta(lista: Foto[]) {
    for (const i of this.itens) { i.f.geometry.dispose(); i.f.material.dispose(); } this.itens = []; this.raiz.clear();
    for (const d of lista) {
      const f = new Folha(this.artes.get(d.arte)!, d.w, d.w * .5625, d.n); this.raiz.add(f); let video: HTMLVideoElement | undefined;
      if (d.video && !calmo) {
        video = this.videos.get(d.video); if (!video) { video = Object.assign(document.createElement('video'), { src: arq(`video/${d.video}.mp4`), muted: true, loop: true, playsInline: true, preload: 'none', crossOrigin: 'anonymous' }); this.videos.set(d.video, video); }
        const v = video, t = new THREE.VideoTexture(v); t.colorSpace = THREE.NoColorSpace; v.addEventListener('playing', () => { f.material.uniforms.uArte.value = t; }, { once: true });
      }
      this.itens.push({ f, d, video });
    }
  }
  arruma(q: Quadro) {
    if (!this.artes.size) return; const m = q.emPe ? 'pe' : 'largo'; if (m !== this.modo) { this.modo = m; this.monta(q.emPe ? EMPE : LARGA); }
    this.raiz.position.x = q.rol.de('papel').x * q.u; const k = q.emPe ? Math.min(1, q.w / 5.2) : Math.min(1, q.w / 17);
    for (const { f, d } of this.itens) { f.position.set(d.x * q.w, d.y, d.z); f.scale.setScalar(k); }
  }
  passo(q: Quadro) {
    for (const { f, d, video } of this.itens) {
      const r = (q.rol.x * q.u + q.w - this.raiz.position.x - f.position.x) / q.w, t = d.x < 0 ? trecho(q.rol.de('capa').p, .6, .9) : trecho(r, -.12, .3);
      f.abre(calmo ? 1 : elastica(t, .9)); f.rotation.z = d.gira * (1 + (1 - t) * 6); f.rotation.y = q.px * .06; f.position.y = d.y + (calmo ? 0 : Math.sin(q.t * .7 + d.x * 5) * .05);
      if (video) { const toca = r > -.2 && r < 1.35; if (toca && video.paused) video.play().catch(() => {}); else if (!toca && !video.paused) video.pause(); }
    }
  }
}
