import * as THREE from 'three';
import { calmo, segue, suave, trava, trecho } from '../nucleo/util';
import type { Cena, Quadro } from '../nucleo/palco';
import { cor, COR, TINTA } from './tinta';

/** Cada capítulo da tira: duas cores e uma estampa. */
export const ESTAMPAS = { raios: 0, zigue: 1, corte: 2, caderno: 3, losangos: 4, ceu: 5, pontos: 6 } as const;
export interface Faixa { id: string; a: string; b: string; estampa: keyof typeof ESTAMPAS }
const FAIXAS: Faixa[] = [
  { id: 'capa', a: COR.violeta, b: '#4327b8', estampa: 'zigue' },
  { id: 'trailer', a: '#2d2670', b: '#16142e', estampa: 'raios' },
  { id: 'papel', a: '#22c2b6', b: '#0f9c97', estampa: 'raios' },
  { id: 'elenco', a: '#1d1b3a', b: '#2a2756', estampa: 'losangos' },
  { id: 'perfis', a: '#0f6f6c', b: '#0b5a5a', estampa: 'corte' },
  { id: 'arsenal', a: '#ff4f8b', b: '#d92c6b', estampa: 'raios' },
  { id: 'mapas', a: '#7fd3ea', b: '#33b4c9', estampa: 'ceu' },
  { id: 'modos', a: '#ff5f94', b: '#e63b78', estampa: 'pontos' },
  { id: 'trajes', a: '#2d2670', b: '#1b1840', estampa: 'raios' },
  { id: 'laminas', a: '#ffd23f', b: '#f7b21c', estampa: 'losangos' },
  { id: 'detalhes', a: '#a78cff', b: '#7f62ea', estampa: 'pontos' },
  { id: 'futuro', a: '#fbf1dc', b: '#efe0c2', estampa: 'caderno' },
  { id: 'discord', a: COR.violeta, b: '#4327b8', estampa: 'zigue' },
  { id: 'instalar', a: '#ff8f45', b: '#f26a2b', estampa: 'losangos' },
  { id: 'chave', a: '#22c2b6', b: '#ff6a2e', estampa: 'raios' },
];
const N = FAIXAS.length, PAINEIS = 72, LARG = 2.5, Z = -9, ALTO = 21, FUROS = 16;
/** O fundo fica longe da câmera e pareceria mais estreito que o texto. A tira é esticada por este fator para as emendas baterem com as seções. */
export const LONGE = (18.66 - Z) / 18.66;

/**
 * O fundo do site inteiro: uma tira contínua, vincada a cada 2,5 unidades, como um livro sanfonado.
 * Perto do centro da câmera ela está esticada; nas bordas ela se fecha em zigue-zague. A malha é refeita a cada quadro
 * a partir do centro, então o vinco nunca acumula erro e só existem 72 painéis, qualquer que seja o tamanho do site.
 */
export class Parede implements Cena {
  raiz: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private pos = new Float32Array(PAINEIS * 12); private tira = new Float32Array(PAINEIS * 8); private luz = new Float32Array(PAINEIS * 4);
  private furo = 0; private pressa = 0;
  readonly u: Record<string, THREE.IUniform>;

  constructor(fibra: THREE.Texture) {
    const g = new THREE.BufferGeometry(), idx: number[] = [];
    for (let i = 0; i < PAINEIS; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
    g.setIndex(idx);
    const A = (a: Float32Array, n: number) => new THREE.BufferAttribute(a, n).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', A(this.pos, 3)); g.setAttribute('tira', A(this.tira, 2)); g.setAttribute('luz', A(this.luz, 1));
    this.u = {
      uFibra: { value: fibra }, uLim: { value: new Float32Array(N).fill(1e6) }, uA: { value: FAIXAS.map(f => cor(f.a)) }, uB: { value: FAIXAS.map(f => cor(f.b)) },
      uA2: { value: FAIXAS.map(f => cor(f.a)) }, uB2: { value: FAIXAS.map(f => cor(f.b)) }, uCorte: { value: new Float32Array(N) },
      uEst: { value: FAIXAS.map(f => ESTAMPAS[f.estampa]) }, uCam: { value: 0 }, uMeia: { value: 10 }, uFecha: { value: 0 }, uT: { value: 0 }, uBatida: { value: 0 },
      uFuro: { value: Array.from({ length: FUROS }, () => new THREE.Vector4(1e6, 0, 0, 0)) },
    };
    this.raiz = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: V, fragmentShader: F, side: THREE.DoubleSide }));
    this.raiz.frustumCulled = false;
  }

  /** Troca a tinta de um capítulo com um rasgo que atravessa a tela. k: 0 só a cor atual, 1 só a próxima. */
  tinge(id: string, a: [string, string], b: [string, string], k: number) {
    const i = FAIXAS.findIndex(f => f.id === id), u = this.u;
    u.uA.value[i].set(a[0]); u.uB.value[i].set(a[1]); u.uA2.value[i].set(b[0]); u.uB2.value[i].set(b[1]); u.uCorte.value[i] = k;
  }

  /** Fura o papel onde a pessoa atirou. x: na tira; devolve se acertou. */
  atira(mundo: number, y: number, raio = .2) { const x = mundo - this.raiz.position.x; this.u.uFuro.value[this.furo++ % FUROS].set(x, y, raio * (.8 + Math.random() * .5), Math.random() * 40); }

  arruma(q: Quadro) {
    FAIXAS.forEach((f, i) => { this.u.uLim.value[i] = i ? (q.rol.de(f.id).x * q.u) * LONGE : -1e6; });
  }

  passo(q: Quadro) {
    // No final, a tira inteira se fecha atrás do emblema: todas as cores do site viram um maço de papel.
    const fecha = calmo ? 0 : suave(trecho(q.rol.de('chave').p, .08, .66));
    const c = (q.rol.x * q.u + q.w / 2) * LONGE, meia = (q.w / 2) * LONGE; this.raiz.position.x = q.rol.x * q.u + q.w / 2 - c;
    this.pressa = segue(this.pressa, calmo ? 0 : trava(Math.abs(q.rol.vel) * .16, 0, .42), 6, q.dt);
    const u = this.u; u.uCam.value = c; u.uMeia.value = meia; u.uT.value = q.t; u.uBatida.value = q.batida; u.uFecha.value = fecha;
    // Índice do vinco à esquerda do centro. Os painéis nascem dali para os dois lados.
    const base = Math.floor(c / LARG), meio = PAINEIS / 2;
    const dobra = (i: number) => {
      const d = Math.abs((i + .5) * LARG - c) / meia;
      return Math.min(1.46, suave(trava((d - .42) / .8)) * 1.3 + this.pressa * (.35 + d * .6) + fecha * 1.46);
    };
    const poe = (k: number, i: number, x0: number, z0: number, x1: number, z1: number, sinal: number, ang: number) => {
      const p = k * 12, t = k * 8, h = ALTO / 2;
      this.pos.set([x0, -h, z0, x1, -h, z1, x0, h, z0, x1, h, z1], p);
      this.tira.set([i * LARG, -h, (i + 1) * LARG, -h, i * LARG, h, (i + 1) * LARG, h], t);
      this.luz.fill(1 - Math.sin(ang) * (sinal > 0 ? -.05 : .42), k * 4, k * 4 + 4);
    };
    const f0 = (c - base * LARG) / LARG, a0 = dobra(base), s0 = base % 2 ? -1 : 1;
    // Painel do centro: gira em torno do ponto que está bem na frente da câmera.
    let xe = c - f0 * LARG * Math.cos(a0), ze = Z - s0 * f0 * LARG * Math.sin(a0) ;
    let xd = c + (1 - f0) * LARG * Math.cos(a0), zd = Z + s0 * (1 - f0) * LARG * Math.sin(a0);
    poe(0, base, xe, ze, xd, zd, s0, a0);
    for (let k = 1; k < meio; k++) {
      let i = base + k, a = dobra(i), s = i % 2 ? -1 : 1;
      let nx = xd + LARG * Math.cos(a), nz = zd + s * LARG * Math.sin(a); poe(k * 2 - 1, i, xd, zd, nx, nz, s, a); xd = nx; zd = nz;
      i = base - k; a = dobra(i); s = i % 2 ? -1 : 1;
      nx = xe - LARG * Math.cos(a); nz = ze - s * LARG * Math.sin(a); poe(k * 2, i, nx, nz, xe, ze, s, a); xe = nx; ze = nz;
    }
    for (const n of ['position', 'tira', 'luz']) this.raiz.geometry.attributes[n].needsUpdate = true;
  }
}

const V = /* glsl */ `
attribute vec2 tira; attribute float luz; varying vec2 vT; varying float vL;
void main(){ vT=tira; vL=luz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;

const F = /* glsl */ `
#define N ${N}
#define FUROS ${FUROS}
#define PASSO ${LARG.toFixed(2)}
varying vec2 vT; varying float vL;
uniform sampler2D uFibra; uniform float uLim[N], uCorte[N]; uniform vec3 uA[N], uB[N], uA2[N], uB2[N]; uniform int uEst[N];
uniform float uCam, uMeia, uT, uBatida; uniform float uFecha; uniform vec4 uFuro[FUROS];
${TINTA}
vec3 estampa(int e, vec2 p, vec2 c, vec3 a, vec3 b, float ultima){
  vec2 d=p-c; vec3 k=a; float g=clamp(.5-(p.y+1.)/12.,0.,1.);
  if(e==0){ // raios saindo do centro, com retícula nas pontas
    if(ultima>.5) { float s=lado(d.x+sin(p.y*1.7)*.5+d.y*.18); vec3 q=mix(a,b,s); float r=atan(d.y,d.x)*3.8197; float f=lado(abs(fract(r)-.5)-.25); return mix(q,q*.84,f)*(1.-reticula(p,.34,clamp(length(d)/16.-.12,0.,.5))*.16); }
    float r=atan(d.y+3.,d.x)*3.8197+uT*.02; float f=lado(abs(fract(r)-.5)-.25);
    k=mix(a,b,f*.62); k=mix(k,b,reticula(p,.36,clamp(length(d)/15.-.1,0.,.8))*.75);
  } else if(e==1){ float z=abs(fract(p.x/2.5)-.5)*1.5; float f=lado(abs(fract((p.y+z)/1.5)-.5)-.25); k=mix(a,b,f*.6); k=mix(k,b,reticula(p,.34,g*.8)*.8); }
  else if(e==2){ // base de corte
    vec2 q=abs(fract(p-.5)-.5), w=fwidth(p)*1.2; float fina=1.-min(smoothstep(0.,w.x,q.x),smoothstep(0.,w.y,q.y));
    vec2 q5=abs(fract(p/5.-.5)-.5)*5.; float larga=1.-min(smoothstep(.018,.018+w.x,q5.x),smoothstep(.018,.018+w.y,q5.y));
    float diag=1.-smoothstep(.0,fwidth(p.x+p.y)*1.4,abs(fract((p.x+p.y)/10.)-.5)*10.*.7);
    k=mix(b,a,fibra2(p*.5)); k=mix(k,vec3(.55,.95,.88),max(max(fina*.16,larga*.38),diag*.22));
    float risco=smoothstep(.985,1.,ruido(vec2(p.x*.7+p.y*.22,p.y*9.-p.x*3.)))*.25; k=mix(k,vec3(.7,1.,.95),risco);
  } else if(e==3){ // caderno
    k=mix(a,b,fibra2(p*.6)*.7); float l=abs(fract(p.y/.72)-.5)*.72; k=mix(k,vec3(.42,.63,.86),(1.-smoothstep(.012,.012+fwidth(p.y),l))*.5);
    float m=abs(p.x-c.x+uMeia*.86); k=mix(k,vec3(.95,.35,.42),(1.-smoothstep(.02,.02+fwidth(p.x),m))*.7);
  } else if(e==4){ vec2 q=vec2(p.x/2.5,p.y/3.6); float f=lado(.5-(abs(fract(q.x)-.5)+abs(fract(q.y)-.5))); k=mix(a,b,f); k=mix(k,b*1.35,reticula(p,.3,g*.6)*.5); }
  else if(e==5){ // céu de papel recortado
    k=mix(b,a,clamp((p.y+7.)/13.,0.,1.));
    for(int i=0;i<3;i++){ float fi=float(i); vec2 q=vec2(p.x*.16+fi*7.3+uT*.012*(fi+1.),fi*3.); float h=-4.2+fi*3.1+pow(abs(sin(q.x*2.9)),.6)*1.1+pow(abs(sin(q.x*1.3+fi)),.7)*1.5; float dd=h-p.y; float m=lado(dd)*lado(1.25-dd+pow(abs(sin(q.x*4.1)),.7)*.35); float so=smoothstep(-.35,0.,dd+.0)*(1.-lado(dd)); k*=1.-so*.10; k=mix(k,mix(k,vec3(1.,.97,.9),.52-.1*fi),m*step(.32,ruido(vec2(q.x*.8,fi*9.)))); }
    k=mix(k,b,reticula(p,.36,g*.55)*.4);
  } else { k=mix(a,b,reticula(p,.62,.18+g*.5)*.55); }
  return k; }
void main(){
  vec2 p=vT; float borda=(ruido(vec2(p.y*.9,7.))-.5)*.9+(ruido(vec2(p.y*5.,3.))-.5)*.26+(ruido(vec2(p.y*19.,1.))-.5)*.07;
  int i=0; float dist=1e3;
  for(int k=1;k<N;k++){ float d=p.x-uLim[k]+borda; if(d>0.) i=k; if(abs(d)<abs(dist)) dist=d; }
  vec2 c=vec2(uCam,0.);
  float ult=float(i==N-1);
  vec3 q=estampa(uEst[i],p,c,uA[i],uB[i],ult);
  float corte=uCorte[i];
  if(corte>.001){ float sx=(p.x-uCam)/(uMeia*2.)+.5; float d=(sx-(1.08-corte*1.16))*uMeia*2.+borda*1.4; vec3 q2=estampa(uEst[i],p,c,uA2[i],uB2[i],ult);
    q*=1.-smoothstep(-.8,0.,d)*.35*step(d,0.); q=mix(q,q2,lado(d)); q=mix(q,vec3(1.,.965,.89),lado(d)*lado(.16+borda*.08-d)); }
  // junção entre capítulos: papel rasgado, com o miolo claro e a sombra da folha de cima
  q*=1.-(1.-smoothstep(0.,.9,-dist))*step(dist,0.)*.38;
  q=mix(q,vec3(1.,.965,.89),lado(dist)*lado(.17+(ruido(vec2(p.y*7.,5.))-.5)*.16-dist));
  if(uFecha>.001){ float n=floor(p.x/PASSO), h=mod(n,7.); vec3 m=h<1.?vec3(.2,.86,.8):h<2.?vec3(.992,.953,.878):h<3.?vec3(1.,.46,.24):h<4.?vec3(.36,.25,.84):h<5.?vec3(1.,.31,.545):h<6.?vec3(.95,1.,.24):vec3(.1,.09,.2);
    m=mix(m,m*.8,reticula(p,.36,clamp(.42-p.y/16.,0.,.7))); q=mix(q,m,smoothstep(.0,1.,clamp(uFecha*2.6-abs(p.x-uCam)/90.-.5,0.,1.))); }
  float v=abs(fract(p.x/PASSO+.5)-.5)*PASSO; q*=1.-(1.-smoothstep(0.,.05,v))*.13; q+=(1.-smoothstep(.03,.09,abs(v-.05)))*.03;
  float fib=texture2D(uFibra,p*.12).r; q*=.86+fib*.22+uBatida*.035;
  q*=vL;
  for(int k=0;k<FUROS;k++){ vec4 f=uFuro[k]; vec2 d=p-f.xy; float r=length(d); if(r<f.z*3.){ float a=atan(d.y,d.x); float R=f.z*(.72+ruido(vec2(a*2.2+f.w,f.w))*.55); 
      float trinca=1.-smoothstep(0.,.05,abs(fract(a*1.11+f.w)-.5)*r); q*=1.-trinca*(1.-smoothstep(R,f.z*2.6,r))*.35;
      q=mix(q,vec3(1.,.965,.89),lado(R*1.32+.03-r)); q=mix(q,vec3(.075,.07,.15),lado(R-length(d-vec2(-.015,.02)))); } }
  gl_FragColor=vec4(q,1.);
}`;
