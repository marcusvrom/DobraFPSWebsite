import * as THREE from 'three';
import { textura, type Cena, type Quadro } from '../nucleo/palco';
import { calmo, elastica, trecho } from '../nucleo/util';
import { Boneco } from './papel';

/** Final: a tira inteira se dobra para o centro e sobra o emblema, com o elenco em volta. */
export class Fecho implements Cena {
  raiz = new THREE.Group(); secao = 'chave'; private e!: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; private b: { b: Boneco; x: number }[] = [];
  async carrega() {
    const [emb, ...h] = await Promise.all(['emblema', 'heroi-icaro', 'heroi-mica', 'heroi-kira', 'heroi-nico'].map(n => textura(n)));
    this.e = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 5.6), new THREE.MeshBasicMaterial({ map: emb, transparent: true, side: THREE.DoubleSide })); this.raiz.add(this.e);
    h.forEach((t, i) => { const b = new Boneco(t, i ? 7 : 6.4); this.b.push({ b, x: [-7.3, -4.4, 4.5, 7.2][i] }); this.raiz.add(b); });
  }
  arruma(q: Quadro) { const s = q.rol.de('chave'); this.raiz.position.x = s.x * q.u + q.w / 2; }
  passo(q: Quadro) {
    const s = q.rol.de('chave'), p = s.p; if (!this.e) return;
    const k = elastica(trecho(p, .3, .62), 1.2), m = q.emPe ? .56 : 1; this.e.visible = k > 0; this.e.scale.setScalar((.2 + .8 * k) * (q.emPe ? .56 : .92) * (1 + q.batida * .03)); this.e.position.set(0, q.emPe ? 2.85 : 1.85, -1.5); this.e.rotation.set(0, (1 - k) * -5 + q.px * .3 + (calmo ? 0 : Math.sin(q.t * .8) * .12), 0);
    this.b.forEach((h, i) => { const t = elastica(trecho(p, .42 + i * .05, .7 + i * .05), 1.4); h.b.scale.setScalar(m); h.b.levanta(t); h.b.position.set(q.emPe ? [-1.7, -.9, .95, 1.75][i] * (q.w / 5) : h.x * Math.min(1, q.w / 17), q.emPe ? -1.35 : -4.3, i % 3 ? .1 : .8); h.b.rotation.y = q.px * .16; h.b.rotation.z = calmo ? 0 : Math.sin(q.t * 1.1 + i * 2) * .01 + q.batida * (i % 2 ? .015 : -.015); });
  }
}
