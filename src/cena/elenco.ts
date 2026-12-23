import * as THREE from 'three';
import { ELENCO } from '../dados';
import { textura, type Cena, type Quadro } from '../nucleo/palco';
import { calmo, elastica, trecho } from '../nucleo/util';
import { Boneco, Folha } from './papel';

/** Quatro capas de revista que se abrem, com o personagem levantando na frente de cada uma. */
export class Elenco implements Cena {
  raiz = new THREE.Group(); secao = 'elenco'; private p: { capa: Folha; b: Boneco; x: number }[] = [];
  async carrega() {
    await Promise.all(ELENCO.map(async (e, i) => {
      const [c, h] = await Promise.all([textura(`capa-${e.id}`), textura(`heroi-${e.id}`)]);
      const capa = new Folha(c, 8.4, 8.4, 4, .16), b = new Boneco(h, e.id === 'icaro' ? 7.3 : 8); this.p[i] = { capa, b, x: 0 }; this.raiz.add(capa, b);
    }));
  }
  arruma(q: Quadro) {
    const s = q.rol.de('elenco'); this.raiz.position.x = s.x * q.u; const passo = (s.w * q.u) / 4;
    this.p.forEach((k, i) => { k.x = passo * (i + (q.emPe ? .5 : .62)); const e = q.emPe ? Math.min(.72, q.w / 7.4) : Math.min(1, q.w / 16.5); k.capa.scale.setScalar(e); k.b.scale.setScalar(e); k.capa.position.set(k.x, q.emPe ? 1.7 : .55, -3); });
  }
  passo(q: Quadro) {
    this.p.forEach((k, i) => {
      const r = (q.rol.x * q.u + q.w - this.raiz.position.x - k.x) / q.w, t = trecho(r, -.12, .3), e = k.b.scale.x;
      k.capa.abre(calmo ? 1 : elastica(t, .8)); k.capa.rotation.set(0, q.px * .05, (i % 2 ? .035 : -.035) + (1 - t) * .2); k.capa.position.x = k.x + (r - .5) * -.9;
      k.b.levanta(calmo ? 1 : elastica(trecho(r, .08, .42), 1.6)); k.b.position.set(k.x + (q.emPe ? 0 : 2.1 * e) + (r - .5) * 1.1, (q.emPe ? -1.25 : -4.15 ), .4); k.b.rotation.y = q.px * .18 + (r - .5) * -.35; k.b.rotation.z = calmo ? 0 : Math.sin(q.t * 1.2 + i) * .01 + q.batida * .012;
    });
  }
}
