import * as THREE from 'three';
import { LAMINAS, TINTAS } from '../dados';
import { CAMADA_ADESIVO, modelo, type Cena, type Quadro } from '../nucleo/palco';
import { calmo, entrada, saida, suave, trava, trecho } from '../nucleo/util';
import { cor, TINTA } from './tinta';

const N = LAMINAS.length;
/** Onde cada peça gira, em metros. Laminas.cs: argola da Lua em y = -97 mm; pinos do Leque a 12 mm do eixo, espelhados aqui. */
const ARGOLA = new THREE.Vector3(-.004, -.097, 0), PINO_FIO = new THREE.Vector3(.012, .001, 0), PINO_LIVRE = new THREE.Vector3(-.012, .001, 0);
const gira = (g: THREE.Object3D, pino: THREE.Vector3, a: number) => { g.rotation.z = a; g.position.copy(pino).applyAxisAngle(EIXO, a).negate().add(pino); };
const EIXO = new THREE.Vector3(0, 0, 1);

/** As três lâminas do jogo. As malhas saem do mesmo gerador que o jogo usa, e o truque de cada uma acompanha a rolagem. */
export class Laminas implements Cena {
  raiz = new THREE.Group(); secao = 'laminas'; indice = 0; tinta = 0; brilho = 0; private giro = 0; private alvo = 0; private m: { g: THREE.Group; truque: (t: number, tempo: number) => void; alto: number }[] = [];
  private u = { uCor: { value: cor('#ffffff') }, uTinge: { value: 0 }, uBrilho: { value: 0 }, uT: { value: 0 } };
  gira(dx: number) { this.alvo += dx; }

  async carrega() {
    const cena = await modelo('laminas'); const mats = [0, 1].map(aco => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...this.u, uTesoura: { value: aco } }, vertexShader: V, fragmentShader: F }));
    const pega = (n: string, tesoura = 0) => { const o = cena.getObjectByName(n)!, g = new THREE.Group(); o.traverse(f => { if (f instanceof THREE.Mesh) { f.material = mats[tesoura]; f.layers.set(CAMADA_ADESIVO); } }); g.add(o); return g; };
    const monta = (centro: number, alto: number, truque: (t: number, tempo: number) => void, ...p: THREE.Object3D[]) => { const g = new THREE.Group(), d = new THREE.Group(); d.position.y = -centro; d.add(...p); g.add(d); g.visible = false; this.raiz.add(g); this.m.push({ g, truque, alto }); };
    const a = pega('Tesoura_Asa_A', 1), b = pega('Tesoura_Asa_B', 1);
    monta(.047, .33, (t, s) => { const o = .16 + (calmo ? 0 : Math.sin(s * 1.5) * .02) + Math.abs(Math.sin(t * Math.PI * 3)) * .26; a.rotation.z = o; b.rotation.z = -o; }, a, b, pega('Tesoura_Parafuso', 1));
    const lua = new THREE.Group(); lua.add(pega('Lua_Fio'), pega('Lua_Cabo')); monta(.012, .285, t => gira(lua, ARGOLA, suave(t) * Math.PI * 4), lua);
    const fio = new THREE.Group(), livre = pega('Leque_Livre'); fio.add(pega('Leque_Fio'), livre);
    monta(.007, .262, t => { const o = .5 + .5 * Math.cos(t * Math.PI * 2), f = 176 * (1 - o); gira(fio, PINO_FIO, -f * RAD); gira(livre, PINO_LIVRE, (f + 161 * Math.sin(Math.PI * o) * (t > .5 ? 1 : -1)) * RAD); }, pega('Leque_Cabo'), fio);
  }
  arruma(q: Quadro) { this.raiz.position.x = q.rol.de('laminas').x * q.u; }

  passo(q: Quadro) {
    const s = q.rol.de('laminas'), f = trava(s.p * N, 0, N - .0001), i = Math.floor(f), k = f - i; this.indice = i; this.giro += (this.alvo - this.giro) * (1 - Math.exp(-9 * q.dt)); this.alvo *= Math.exp(-.5 * q.dt);
    const u = this.u; u.uT.value = calmo ? 1.4 : q.t; u.uBrilho.value = this.brilho; u.uTinge.value = this.tinta ? 1 : 0; u.uCor.value.set(this.tinta ? TINTAS[this.tinta][1] : LAMINAS[i].cor);
    this.m.forEach((m, j) => { m.g.visible = j === i; }); const m = this.m[i]; if (!m) return;
    const vem = i === 0 ? 1 : saida(trecho(k, 0, .22)), vai = i === N - 1 ? 0 : entrada(trecho(k, .86, 1)); m.truque(calmo ? 0 : trecho(k, .3, .76), q.t);
    const e = (q.emPe ? Math.min(4.3, q.w * (i === 1 ? .72 : .86)) : Math.min(6.9, q.w * .5)) / m.alto; m.g.scale.setScalar(e);
    m.g.position.set((q.emPe ? q.w * .5 : q.w * .67) + (1 - vem) * q.w * .8 - vai * q.w * 1.1, (q.emPe ? 1.95 : .35) + (calmo ? 0 : Math.sin(q.t * 1.2) * .08) + (1 - vem) * 1.4, 0);
    m.g.rotation.set(-q.py * .15, (calmo ? .35 : Math.sin(q.t * .55) * .55) + q.px * .3 + this.giro, -.52 + (1 - vem) * -4 + vai * 2.4, 'ZYX');
  }
}
const RAD = Math.PI / 180;

const V = `attribute vec4 color, _tinta; varying vec4 vC; varying vec2 vI; varying vec3 vN, vV, vL; void main(){ vC=color; vI=_tinta.xy/255.; vL=(modelMatrix*vec4(position,1.)).xyz; vec4 p=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-p.xyz; gl_Position=projectionMatrix*p; }`;
/** Papel laqueado (Lapida.shader): a tinta escolhida entra só nas partes de cor, e o brilho corre pelo aço. */
const F = `varying vec4 vC; varying vec2 vI; varying vec3 vN, vV, vL; uniform vec3 uCor; uniform float uTinge, uBrilho, uT, uTesoura; ${TINTA}
void main(){ vec3 n=normalize(vN), v=normalize(vV); if(dot(n,v)<0.) n=-n; vec3 b=vC.rgb; float aco=vI.y;
  if(uTesoura>.5){ float mx=max(b.r,max(b.g,b.b)), sat=(mx-min(b.r,min(b.g,b.b)))/max(mx,.01), cabo=smoothstep(.38,.5,sat)*step(.3,mx); b=mix(b,uCor*(mx*1.05),cabo*uTinge); aco=(1.-cabo)*smoothstep(.3,.6,mx)*.6; }
  else b*=mix(vec3(1.),uCor,vI.x);
  vec3 l=normalize(vec3(-.45,.8,.5)); float d=dot(n,l)*.5+.5; vec3 c=b*mix(vec3(.58,.53,.74),vec3(1.05),smoothstep(.46,.5,d)); c=mix(c,b*vec3(.8,.76,.92),(1.-smoothstep(.5,.72,d))*smoothstep(.46,.5,d)*reticula(gl_FragCoord.xy,6.,.4));
  float s=dot(n,normalize(l+v)); c+=aco*(.42*smoothstep(.945,.96,s)+.16*smoothstep(.72,.78,1.-dot(n,v)));
  if(uBrilho>.5&&aco>.1){ float k=vL.y*1.9+vL.x*1.1, o=sin(k+2.*sin(k*.55-uT*2.)+uT*3.), g=smoothstep(.5,.96,o); vec3 q=uBrilho<1.5?vec3(1.,.42,.08):uBrilho<2.5?vec3(.55,.68,1.):uCor.gbr*1.1;
    if(uBrilho>1.5&&uBrilho<2.5){ vec2 e=abs(fract(vL.xy*1.5)-.5); g=clamp(1.-10.*min(e.x,e.y)-2.3*max(e.x,e.y),0.,1.)*(1.1+.6*o); } c=mix(c,q,clamp((.12+.88*g)*min(1.,aco*1.8),0.,1.)); }
  gl_FragColor=vec4(min(c,1.),1.); }`;
