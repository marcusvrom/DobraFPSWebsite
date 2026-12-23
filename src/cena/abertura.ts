import * as THREE from 'three';
import { textura, type Cena, type Quadro } from '../nucleo/palco';
import { calmo, elastica, entrada, mix, saida, suave, trecho } from '../nucleo/util';
import { Boneco } from './papel';
import { COR, cor, TINTA } from './tinta';

/** Meio losango do emblema, em unidades. */
const A = 2.3, B = 2.95, CY = 1.0, FOLHAS = 7;
const CORES = [COR.tinta, COR.petroleo, COR.papel, COR.laranja, COR.violeta, COR.rosa, COR.marca];

/**
 * Capa: o losango do logo é um túnel de folhas furadas. Rolar atravessa o losango e cai no mundo.
 * O grupo é que vem na direção da câmera; assim a câmera continua presa à régua do HTML.
 */
export class Abertura implements Cena {
  raiz = new THREE.Group(); secao = 'capa';
  private grupo = new THREE.Group(); private folhas: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = [];
  private bonecos: { b: Boneco; x: number; y: number; z: number; ordem: number }[] = []; private logo!: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  /** instante em que a página ficou pronta */ private inicio = Infinity;

  constructor() {
    this.raiz.add(this.grupo);
    for (let i = 0; i < FOLHAS; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vP; varying vec3 vW; void main(){ vP=position.xy; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: FRAG,
        uniforms: { uI: { value: i }, uC: { value: cor(CORES[i]) }, uR: { value: new THREE.Vector2(A, B) }, uGira: { value: 0 }, uPasso: { value: 1.25 }, uT: { value: 0 }, uAbre: { value: 0 }, uBatida: { value: 0 }, uOrig: { value: new THREE.Vector3() } } }));
      m.position.z = -i * 1.25; this.folhas.push(m); this.grupo.add(m);
    }
  }
  async carrega() {
    const [logo, ...h] = await Promise.all(['logo', 'heroi-mica', 'heroi-icaro', 'heroi-kira', 'heroi-nico'].map(n => textura(n)));
    this.logo = new THREE.Mesh(new THREE.PlaneGeometry(1, 701 / 1800), new THREE.MeshBasicMaterial({ map: logo, transparent: true })); this.logo.renderOrder = 5; this.grupo.add(this.logo);
    const P = [[-4.6, .55, 2], [-6.95, .9, 3], [4.7, .8, 1], [7.15, .5, 0]];
    h.forEach((t, i) => { const b = new Boneco(t, [7.6, 7.4, 7.9, 7.6][i]); this.bonecos.push({ b, x: P[i][0], y: -5.2, z: P[i][1], ordem: P[i][2] }); this.grupo.add(b); });
  }
  comeca(t: number) { this.inicio = t; }
  arruma(q: Quadro) {
    this.raiz.position.x = q.w / 2;
    const l = Math.min(11.2, q.w * .94); this.logo.scale.set(l, l, 1); this.logo.userData.y = q.emPe ? -1.9 : -2.35;
    const k = q.emPe ? .62 : 1; this.bonecos.forEach((h, i) => { h.b.scale.setScalar(q.emPe ? .74 : 1); h.b.userData.x = q.emPe ? [-1.35, -2.9, 1.5, 2.7][i] * (q.w / 5) : h.x * Math.min(1, q.w / 16.6); h.b.userData.y = q.emPe ? -2.6 : h.y; });
    for (const f of this.folhas) f.material.uniforms.uR.value.set(A * (q.emPe ? k * .95 : 1), B * (q.emPe ? k * 1.05 : 1));
    this.grupo.userData.cy = q.emPe ? 2.35 : CY;
  }
  passo(q: Quadro) {
    const p = q.rol.de('capa').p, t = calmo ? 9 : Math.max(0, q.t - this.inicio), voo = calmo ? 0 : entrada(trecho(p, .06, .72)), cy = this.grupo.userData.cy as number;
    this.raiz.visible = p < (calmo ? .5 : .74); if (!this.raiz.visible) return;
    // Voa pelo losango: o centro dele escorrega para o meio da tela enquanto tudo vem para a frente.
    const z = voo * 31; this.grupo.position.set(0, -cy * suave(trecho(p, .03, .4)), z);
    this.folhas.forEach((f, i) => { const u = f.material.uniforms; f.position.y = cy; f.position.x = calmo ? 0 : -q.px * .1 * i; u.uT.value = q.t; u.uBatida.value = q.batida; u.uAbre.value = saida(trecho(t, .1 + i * .07, 1 + i * .09)); u.uGira.value = i * (.015 + p * .32) * (i % 2 ? 1 : -1); f.getWorldPosition(u.uOrig.value); });
    for (const h of this.bonecos) {
      const k = elastica(trecho(t, .55 + h.ordem * .12, 1.25 + h.ordem * .12)), lado = Math.sign(h.b.userData.x);
      h.b.position.set(h.b.userData.x + lado * voo * 26 + lado * (1 - k) * .4 + q.px * h.z * .1, h.b.userData.y + cy * suave(trecho(p, .03, .4)) * .3, h.z + (1 - trecho(p, 0, .1)) * 0);
      h.b.levanta(k); h.b.rotation.y = q.px * .16 - lado * p * 1.6; h.b.rotation.z = calmo ? 0 : Math.sin(q.t * 1.1 + h.ordem * 1.7) * .008 + q.batida * lado * .012;
    }
    const e = elastica(trecho(t, .95, 1.6), 1.8), cai = trecho(p, .02, .34);
    this.logo.position.set(q.px * .12, this.logo.userData.y - entrada(cai) * 9, 1.9 + cai * 3); this.logo.rotation.set((1 - e) * 1.4 + cai * -1.1, 0, (1 - e) * -.1 + cai * .25); this.logo.material.opacity = trecho(t, .95, 1.05);
    this.logo.scale.z = 1; const s = 1 + q.batida * .018; this.logo.scale.x = this.logo.scale.y = Math.min(11.2, q.w * .94) * s * mix(.8, 1, e);
  }
}

const FRAG = /* glsl */ `
varying vec2 vP; varying vec3 vW; uniform float uI, uGira, uPasso, uT, uAbre, uBatida; uniform vec3 uC, uOrig; uniform vec2 uR;
${TINTA}
float losango(vec2 p, vec2 r){ p=abs(p); return (p.x/r.x+p.y/r.y-1.)*(r.x*r.y)/length(r); }
mat2 gira(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
void main(){
  vec2 p=gira(uGira)*vP; vec2 r=uR*(.001+uAbre*.999); float d=losango(p,r)+ (ruido(p*3.+uI*7.)-.5)*.05*step(.5,uI);
  if(d<0.) discard;
  vec3 c=uC;
  if(uI<.5){
    // folha da frente: a capa do jogo. Petróleo de um lado, laranja do outro, estrela de tinta no meio.
    vec2 q=vP; float corte=q.x+q.y*.22+(ruido(vec2(q.y*.8,2.))-.5)*1.6; float dir=lado(corte);
    float raio=lado(abs(fract(atan(q.y,q.x)*4.456+uT*.015)-.5)-.25);
    vec3 pet=mix(vec3(.2,.86,.8),vec3(.08,.66,.63),raio), lar=mix(vec3(1.,.5,.26),vec3(.9,.33,.12),raio);
    c=mix(pet,lar,dir); float lon=length(q); c=mix(c,c*.62,reticula(q,.3,clamp(lon/17.-.22,0.,.62)));
    float ang=atan(q.y/1.22,q.x), n=ang*13./6.28318; float bico=abs(fract(n)-.5)*2.; float tam=(3.9+acaso(vec2(floor(n),4.))*1.5+uBatida*.35)*mix(.72,1.15,bico); float e=length(q*vec2(1.,.82))-tam*uAbre;
    float e2=length((q-vec2(.16,.12))*vec2(1.,.82))-tam*uAbre-.16, e3=length((q+vec2(.16,.12))*vec2(1.,.82))-tam*uAbre-.16;
    c=mix(c,vec3(1.,.31,.545),1.-lado(e2)); c=mix(c,vec3(.95,1.,.24),1.-lado(e3)); c=mix(c,vec3(.075,.07,.15)+reticula(q,.24,.16)*.045,1.-lado(e));
    // moldura do emblema: as quatro abas dobradas do logo
    float m=d-.62*uAbre; vec3 aba=q.y>0.?(q.x<0.?vec3(.91,.85,.74):vec3(1.,.965,.89)):(q.x<0.?vec3(.16,.79,.74):vec3(1.,.42,.17));
    aba=mix(aba,aba*.55,reticula(q,.17,q.y>0.?0.:clamp(.55+q.y*.55,0.,.6))); c=mix(c,vec3(.03,.025,.08),(1.-smoothstep(0.,.35,losango(q-vec2(.12,-.18),r)-.62))*.5); c=mix(c,aba,1.-lado(m));
    c*=1.-(1.-smoothstep(0.,.05,min(abs(q.x),abs(q.y))))*(1.-lado(m))*.18;
  } else {
    // sombra da folha da frente, projetada a partir da câmera
    vec3 cam=cameraPosition; float k=(cam.z-vW.z-uPasso)/max(.01,cam.z-vW.z); vec2 f=cam.xy+(vW.xy-cam.xy)*k-uOrig.xy; float s=losango(f+vec2(-.16,.24),uR*uAbre);
    c=mix(c,c*.72,reticula(p,.22,clamp(.75-d*.6,0.,.55))); c*=mix(1.,.45,smoothstep(-.75,.05,s)); c=mix(vec3(1.,.965,.89),c,lado(d-.055));
  }
  gl_FragColor=vec4(c,1.);
}`;
