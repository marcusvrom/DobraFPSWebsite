import * as THREE from 'three';
import { ARMAS, CLASSES } from '../dados';
import { CAMADA_ADESIVO, modelo, naTela, type Cena, type Quadro } from '../nucleo/palco';
import { calmo, elastica, entrada, saida, suave, trava, trecho } from '../nucleo/util';
import type { Parede } from './parede';
import { TINTA } from './tinta';

/** Para onde cada peça vai quando a arma é desmontada, em metros: lado, cima, frente. */
const RUMO: [RegExp, [number, number, number]][] = [
  [/Ferrolho$/, [0, .062, -.012]], [/Pente$/, [0, -.085, .012]], [/Bala$/, [0, -.036, .01]], [/Coronha$/, [0, -.004, -.085]], [/Cano$/, [0, .012, .1]], [/Gatilho$/, [0, -.05, .034]],
  [/Cao$/, [0, .04, -.042]], [/Trava$/, [.03, .02, -.03]], [/Lente$/, [0, .075, 0]], [/^Mira/, [0, .062, .012]], [/MiraF$/, [0, .045, .05]], [/MiraT$/, [0, .045, -.05]],
];
const ROTULO: [RegExp, string][] = [[/Ferrolho$/, 'Ferrolho'], [/Pente$/, 'Carregador'], [/Coronha$/, 'Coronha'], [/Cano$/, 'Canos'], [/^Mira/, 'Mira'], [/Cao$/, 'Cão']];
const TAMANHO = { pistola: 4.7, sub: 6.7, escopeta: 7.2, rifle: 7.9, precisao: 9 } as const;

interface Peca { o: THREE.Object3D; casa: THREE.Vector3; rumo: THREE.Vector3; meio: THREE.Vector3; rotulo?: string }
interface Modelo { g: THREE.Group; pecas: Peca[]; escala: number }
export interface Marca { texto: string; x: number; y: number; baixo: boolean; k: number }

export class Arsenal implements Cena {
  raiz = new THREE.Group(); secao = 'arsenal'; indice = 0; /** 0 montada, 1 desmontada */ aberta = 0; marcas: Marca[] = []; giro = 0; private giroAlvo = 0; private m: Modelo[] = [];
  constructor(private parede: Parede) {}
  gira(dx: number) { this.giroAlvo += dx; }

  async carrega() {
    const cena = await modelo('armas'); cena.updateMatrixWorld(true); let mat: THREE.ShaderMaterial | undefined;
    const nos = new Map<string, THREE.Object3D>(); for (const o of cena.children) nos.set(o.name, o);
    for (const a of ARMAS) {
      const g = new THREE.Group(), dentro = new THREE.Group(), pecas: Peca[] = []; g.add(dentro);
      const meus = [...nos].filter(([n]) => n.startsWith(a.id + '_') && !(a.mira && /_Mira[FT]$/.test(n))).map(([, o]) => o);
      if (a.mira) { const m = nos.get(a.mira)!.clone(); m.position.add(new THREE.Vector3(0, .0665, .045)); meus.push(m); }
      for (const o of meus) {
        dentro.add(o); o.traverse(f => { if (!(f instanceof THREE.Mesh)) return; mat ??= tinta((f.material as THREE.MeshStandardMaterial).map!); f.material = mat; f.layers.set(CAMADA_ADESIVO); });
        const r = RUMO.find(([x]) => x.test(o.name))?.[1] ?? [0, 0, 0]; pecas.push({ o, casa: o.position.clone(), rumo: new THREE.Vector3(...r), meio: new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()), rotulo: ROTULO.find(([x]) => x.test(o.name))?.[1] });
      }
      const cx = new THREE.Box3().setFromObject(dentro), c = cx.getCenter(new THREE.Vector3()), t = cx.getSize(new THREE.Vector3()); dentro.position.copy(c).negate(); for (const p of pecas) p.meio.sub(c);
      g.visible = false; this.raiz.add(g); this.m.push({ g, pecas, escala: TAMANHO[a.classe] / t.z });
    }
  }
  arruma(q: Quadro) { this.raiz.position.x = q.rol.de('arsenal').x * q.u; }

  passo(q: Quadro) {
    const s = q.rol.de('arsenal'), n = ARMAS.length, f = trava(s.p * n, 0, n - .0001), i = Math.floor(f), k = f - i; this.indice = i; this.giro += (this.giroAlvo - this.giro) * (1 - Math.exp(-9 * q.dt)); this.giroAlvo *= Math.exp(-.5 * q.dt);
    const c = CLASSES[ARMAS[i].classe], ant = CLASSES[ARMAS[Math.max(0, i - 1)].classe]; this.parede.tinge('arsenal', [ant.cor, ant.tinta], [c.cor, c.tinta], ant === c ? 0 : saida(trecho(k, 0, .22)));
    // Primeira e última entram e saem com a própria tira.
    const vem = i === 0 ? 1 : saida(trecho(k, 0, .2)), vai = i === n - 1 ? 0 : entrada(trecho(k, .87, 1)); this.aberta = suave(trecho(k, .27, .5)) * (1 - suave(trecho(k, .66, .84)));
    this.m.forEach((m, j) => { m.g.visible = j === i; }); const m = this.m[i]; if (!m) return;
    const curta = ARMAS[i].classe === 'pistola', cabe = Math.min(1, (q.emPe ? q.w * (curta ? .62 : .9) : q.w * .56) / (TAMANHO[ARMAS[i].classe] * 1.05)), e = m.escala * cabe * (1 - this.aberta * (q.emPe && !curta ? .24 : .1)), cx = q.emPe ? q.w * (.5 + this.aberta * (curta ? .02 : .05)) : q.w * .655, cy = q.emPe ? 2.15 : .75;
    m.g.scale.setScalar(e); m.g.position.set(cx + (1 - vem) * q.w * .9 - vai * q.w * 1.1, cy + (calmo ? 0 : Math.sin(q.t * 1.3) * .07) + (1 - vem) * 1.2, 0);
    m.g.rotation.set(-q.py * .12 + .06 + this.aberta * .1, Math.PI / 2 + (1 - vem) * -2.4 + vai * 1.6 - .32 + this.aberta * .5 + q.px * .25 + this.giro, (1 - vem) * .5 - .02 + vai * .4, 'YXZ');
    const ab = elastica(this.aberta, .6); this.marcas.length = 0; const usados = new Set<string>();
    for (const p of m.pecas) {
      p.o.position.copy(p.casa).addScaledVector(p.rumo, ab * (ARMAS[i].classe === 'pistola' ? .72 : 1));
      if (p.rotulo && !usados.has(p.rotulo) && this.aberta > .02 && this.marcas.length < 4) {
        usados.add(p.rotulo); v.copy(p.meio).addScaledVector(p.rumo, ab); m.g.updateMatrixWorld(); v.applyMatrix4(m.g.matrixWorld); const t = naTela(v, q);
        this.marcas.push({ texto: p.rotulo, x: t.x, y: t.y, baixo: p.rumo.y < 0, k: trecho(this.aberta, .35, .9) });
      }
    }
  }
}
const v = new THREE.Vector3();

/** Duas tintas e retícula na sombra, luz presa à câmera. */
function tinta(mapa: THREE.Texture) {
  mapa.colorSpace = THREE.NoColorSpace; mapa.minFilter = mapa.magFilter = THREE.NearestFilter; mapa.generateMipmaps = false;
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uArte: { value: mapa } },
    vertexShader: 'varying vec2 vU; varying vec3 vN, vV; void main(){ vU=uv; vec4 p=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-p.xyz; gl_Position=projectionMatrix*p; }',
    fragmentShader: `varying vec2 vU; varying vec3 vN, vV; uniform sampler2D uArte; ${TINTA}
      void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 c=texture2D(uArte,vU).rgb; vec3 l=normalize(vec3(-.35,.8,.55)); float d=dot(n,l)*.5+.5;
        float s=smoothstep(.40,.46,d); vec3 sombra=c*vec3(.56,.54,.76); vec3 k=mix(sombra,c,s); k=mix(k,c*vec3(.72,.7,.88),(1.-smoothstep(.46,.66,d))*s*reticula(gl_FragCoord.xy,6.,.42));
        float br=pow(max(0.,dot(reflect(-l,n),normalize(vV))),26.); k+=smoothstep(.35,.5,br)*.2; float b=1.-max(0.,dot(n,normalize(vV))); k+=smoothstep(.72,.8,b)*s*.12; gl_FragColor=vec4(min(k*1.04,1.),1.); }` });
}
