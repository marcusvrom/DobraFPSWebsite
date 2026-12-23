import * as THREE from 'three';
import { TRAJES } from '../dados';
import { textura, type Cena, type Quadro } from '../nucleo/palco';
import { calmo, elastica, segue, suave, trecho } from '../nucleo/util';
import type { Parede } from './parede';
import { cor, TINTA } from './tinta';

const N = TRAJES.length, FORMA = 560 / 1060;
interface Vaga { g: THREE.Group; painel: THREE.ShaderMaterial; boneco: THREE.ShaderMaterial; x: number; y: number; volta: number; alvo: number; col: number }

/**
 * Biombo de quatro painéis. Cada um gira meia-volta e o personagem reaparece com outra roupa.
 * A conta é uma só: passo da rolagem + voltas dadas por clique. A parte inteira escolhe a coleção, a fração é o ângulo.
 */
export class Trajes implements Cena {
  raiz = new THREE.Group(); secao = 'trajes'; indice = 0; private v: Vaga[] = []; private artes: THREE.Texture[] = [];
  /** retângulos dos painéis em px, a partir do começo da seção */ caixas: { x: number; y: number; w: number; h: number }[] = [];
  /** coleção que cada personagem veste agora */ get veste() { return this.v.map(v => v.col); }
  constructor(private parede: Parede) {}
  troca(j: number) { const v = this.v[j]; if (v) v.alvo = Math.round(v.alvo) + 1; }

  async carrega() {
    const [tramas, ...artes] = await Promise.all([textura('tramas'), ...TRAJES.map(t => textura(`traje-${t.id}`))]); this.artes = artes; const plano = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0);
    for (let j = 0; j < 4; j++) {
      const painel = new THREE.ShaderMaterial({ uniforms: { uCor: { value: cor(TRAJES[0].painel[j]) }, uTr: { value: tramas }, uQual: { value: -1 }, uArte: { value: artes[0] }, uJ: { value: j }, uTam: { value: new THREE.Vector2(1, 1) }, uH: { value: 1 }, uBase: { value: .3 }, uLuz: { value: 1 } }, vertexShader: VERT, fragmentShader: PAINEL, alphaToCoverage: true });
      const boneco = new THREE.ShaderMaterial({ uniforms: { uArte: { value: artes[0] }, uJ: { value: j }, uLuz: { value: 1 }, uMiolo: { value: 0 } }, vertexShader: VERT, fragmentShader: BONECO, alphaToCoverage: true });
      const miolo = boneco.clone(); miolo.uniforms = { ...boneco.uniforms, uMiolo: { value: 1 } }; // mesma arte e luz, só a cor muda
      const g = new THREE.Group(), p = new THREE.Mesh(plano, painel), b = new THREE.Mesh(plano, boneco), m = new THREE.Mesh(plano, miolo); p.name = 'p'; b.name = 'b'; m.name = 'm'; g.add(p, m, b); this.raiz.add(g); this.v.push({ g, painel, boneco, x: 0, y: 0, volta: 0, alvo: 0, col: 0 });
    }
  }

  arruma(q: Quadro) {
    this.raiz.position.x = q.rol.de('trajes').x * q.u; const pe = q.emPe, passo = pe ? q.w * .47 : Math.min(2.95, (q.w * .59) / 4), H = pe ? Math.min(2.45, passo / .5) : Math.min(6.35, passo / .412), alto = H * (pe ? 1.05 : 1.12), larg = passo * .955, x0 = pe ? q.w * .5 - passo : q.w * .977 - passo * 4;
    this.caixas = this.v.map((v, j) => {
      v.x = x0 + passo * ((pe ? j % 2 : j) + .5); v.y = pe ? (j < 2 ? 4.18 - alto : 4.08 - alto * 2) : .42 - alto / 2; const [p, m, b] = ['p', 'm', 'b'].map(n => v.g.getObjectByName(n)!);
      p.scale.set(larg, alto, 1); v.painel.uniforms.uTam.value.set(larg, alto); v.painel.uniforms.uH.value = H; v.painel.uniforms.uBase.value = H * .035; for (const o of [m, b]) { o.scale.set(H * FORMA, H, 1); o.position.set(0, H * .035, o === b ? .34 : .29); }
      return { x: (v.x - larg / 2) / q.u, y: (5 - v.y - alto) / q.u, w: larg / q.u, h: alto / q.u };
    });
  }

  passo(q: Quadro) {
    const s = q.rol.de('trajes'), f = Math.min(s.p * N, N - .0001), i = Math.floor(f), k = f - i, antes = this.indice; this.indice = Math.min(N - 1, Math.floor(f + .16));
    if (antes !== this.indice) for (const v of this.v) v.alvo = Math.round(v.volta / N) * N;            // capítulo novo: todo mundo volta a combinar
    const a = TRAJES[i], b = TRAJES[Math.min(N - 1, i + 1)]; this.parede.tinge('trajes', a.parede, b.parede, i < N - 1 ? suave(trecho(k, .74, 1)) : 0);
    const chega = (q.rol.x * q.u + q.w - this.raiz.position.x) / q.w;
    this.v.forEach((v, j) => {
      v.volta = calmo ? v.alvo : segue(v.volta, v.alvo, 7, q.dt); const t = i < N - 1 ? suave(trecho(k, .7 + j * .035, .87 + j * .035)) : 0, total = i + t + v.volta, c = Math.round(total), giro = (total - c) * Math.PI, col = ((c % N) + N) % N;
      if (col !== v.col) { v.col = col; const u = v.painel.uniforms; u.uArte.value = v.boneco.uniforms.uArte.value = this.artes[col]; u.uCor.value.set(TRAJES[col].painel[j]); u.uQual.value = TRAJES[col].trama; }
      const r = calmo ? 1 : elastica(trecho(chega, .3 + j * .11, .72 + j * .11), .9), luz = .5 + .5 * Math.cos(giro); v.painel.uniforms.uLuz.value = v.boneco.uniforms.uLuz.value = .35 + .65 * luz;
      v.g.position.set(v.x, v.y, j % 2 ? -.12 : .08); v.g.rotation.set(-(1 - r) * 1.5, (calmo ? 0 : giro) + (j % 2 ? -.07 : .07) + q.px * .07, calmo ? 0 : Math.sin(q.t * .9 + j * 1.7) * .004 + q.batida * (j % 2 ? .012 : -.012)); v.g.visible = r > .01;
    });
  }
}

const VERT = 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const BONECO = `varying vec2 vU; uniform sampler2D uArte; uniform float uJ, uLuz, uMiolo; void main(){ vec4 t=texture2D(uArte,vec2((vU.x+uJ)*.25,vU.y)); if(t.a<.4) discard; vec3 c=mix(t.rgb,vec3(.84,.77,.62),uMiolo); gl_FragColor=vec4(c*uLuz,smoothstep(.4,.6,t.a)); }`;
const PAINEL = `varying vec2 vU; uniform vec3 uCor; uniform sampler2D uTr, uArte; uniform float uQual, uJ, uH, uBase, uLuz; uniform vec2 uTam; ${TINTA}
void main(){ vec2 p=(vU-vec2(.5,0.))*uTam; vec2 b=vec2(uTam.x*.5-abs(p.x),min(p.y,uTam.y-p.y)); float d=min(min(b.x,b.y),(b.x+b.y-.16)*.7071); float a=lado(d); if(a<.02) discard;
  vec3 c=uCor*(1.-reticula(p,.17,clamp(.5-p.y/uTam.y*.8,0.,.5))*.16);
  if(uQual>-.5){ vec2 q=p/1.9; vec2 dx=dFdx(q)*vec2(.25,1.), dy=dFdy(q)*vec2(.25,1.); vec4 t=textureGrad(uTr,vec2((fract(q.x)*.992+.004+uQual)*.25,q.y-floor(q.y)),dx,dy); c=mix(c,t.rgb,t.a*(uQual>2.5?.7:.62)); }
  else { vec2 q=vec2(p.x/uTam.x*2.,(p.y-uTam.y*.52)/uTam.x*1.35); float o=abs(q.x)+abs(q.y); c=mix(c,mix(c,vec3(1.),.24),lado(.82-o)*lado(o-.66)); c=mix(c,mix(c,vec3(1.),.14),lado(.5-o)); }
  float v=abs(p.x); c*=1.-(1.-smoothstep(0.,.03,v))*.16; c*=p.x>0.?.965:1.;
  vec2 s=vec2((p.x+.16)/(uH*${(560 / 1060).toFixed(4)})+.5,(p.y-uBase+.11)/uH); if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.) c*=1.-texture2D(uArte,vec2((s.x+uJ)*.25,s.y)).a*.4;
  c=mix(vec3(.992,.953,.878),c,lado(d-.085)); gl_FragColor=vec4(c*uLuz,a); }`;
