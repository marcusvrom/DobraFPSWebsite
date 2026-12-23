import * as THREE from 'three';
import { arq } from '../config';
import { textura, type Cena, type Quadro } from '../nucleo/palco';
import { calmo, elastica, saida, trecho } from '../nucleo/util';
import { Folha } from './papel';

/** imagem parada e vídeo: o do telão (trecho mudo do trailer) e o da folha da capa */
const CLIPES = [['telao', 'telao'], ['cena-recorte', 'recorte']] as const;

/** Telão de papel: seis vincos que se abrem até virar tela de cinema. Passa um trecho mudo e convida para o trailer. */
export class Telao implements Cena {
  raiz = new THREE.Group(); secao = 'trailer'; /** o player está aberto por cima: os trechos param */ ocupado = false;
  private tela!: Folha; private foto!: Folha; private artes: THREE.Texture[] = []; private v: { el: HTMLVideoElement; tex: THREE.VideoTexture; vivo: boolean }[] = [];

  async carrega() {
    this.artes = await Promise.all(CLIPES.map(([a]) => textura(a)));
    this.tela = new Folha(this.artes[0], 12.4, 6.975, 6, .2); this.foto = new Folha(this.artes[1], 9.4, 5.29, 6); this.raiz.add(this.tela, this.foto);
    if (!calmo) this.v = CLIPES.map(([, n]) => {
      const el = Object.assign(document.createElement('video'), { src: arq(`video/${n}.mp4`), muted: true, loop: true, playsInline: true, preload: 'none', crossOrigin: 'anonymous' }), tex = new THREE.VideoTexture(el); tex.colorSpace = THREE.NoColorSpace;
      const o = { el, tex, vivo: false }; el.addEventListener('playing', () => { o.vivo = true; }); return o;
    });
  }
  arruma(q: Quadro) {
    this.raiz.position.x = q.rol.de('trailer').x * q.u; if (!this.tela) return;
    this.tela.scale.setScalar(Math.min(1, (q.w * (q.emPe ? .95 : .76)) / 12.4)); this.foto.scale.setScalar(Math.min(1, q.w / 17));
  }
  passo(q: Quadro) {
    if (!this.tela) return; const s = q.rol.de('trailer'), chega = (q.rol.x + q.rol.vw - s.x) / q.rol.vw;
    // A folha de "Tudo aqui é papel" mora na capa, mas divide o vídeo com o telão.
    const f = q.emPe ? 0 : trecho(q.rol.de('capa').p, .6, .9); this.foto.abre(calmo && f ? 1 : elastica(f, .9)); this.foto.position.set(q.w * -.27, .55, -2.4); this.foto.rotation.set(0, q.px * .06, .035 + (1 - f) * .2);
    const k = calmo ? 1 : trecho(chega, .35, 1) * .45 + saida(trecho(s.p, 0, .5)) * .55; this.tela.abre(elastica(k, .5)); this.tela.position.set(q.w / 2, q.emPe ? 1.1 : .5, -1 + (1 - k) * -3); this.tela.rotation.set(-q.py * .05, q.px * .09, (1 - k) * .22 - .012);
    const naTela = chega > .35 && q.rol.x < s.x + s.w * .95, naFoto = f > 0 && q.rol.x < s.x * .95;
    this.v.forEach((o, j) => { const toca = !this.ocupado && (j ? naFoto : naTela); if (toca && o.el.paused) o.el.play().catch(() => {}); else if (!toca && !o.el.paused) o.el.pause(); });
    [this.tela, this.foto].forEach((m, j) => { m.material.uniforms.uArte.value = this.v[j]?.vivo ? this.v[j].tex : this.artes[j]; });
  }
}
