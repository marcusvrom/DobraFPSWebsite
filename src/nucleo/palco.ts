import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { arq } from '../config';
import type { Rolagem } from './rolagem';
import { calmo, segue, toque, trava } from './util';

/** Altura da tela em unidades de mundo no plano z = 0. O texto em HTML e o 3D dividem essa mesma régua. */
export const ALTURA = 10;
const FOV = 30;
export const RECUO = ALTURA / 2 / Math.tan((FOV / 2) * (Math.PI / 180));
/** Camada desenhada à parte e contornada como adesivo. */
export const CAMADA_ADESIVO = 1;

export interface Quadro {
  t: number; dt: number; rol: Rolagem; cam: THREE.PerspectiveCamera;
  /** unidades por px */ u: number; /** largura da tela em unidades */ w: number;
  /** 1 em tela larga, menor em tela em pé */ e: number; emPe: boolean;
  /** ponteiro de -1 a 1, suavizado */ px: number; py: number;
  /** pulso da música, 0..1 */ batida: number;
}
export interface Cena {
  raiz: THREE.Object3D;
  /** seção que decide quando a cena aparece; vazio: sempre */ secao?: string;
  carrega?(): Promise<void>;
  arruma(q: Quadro): void;
  passo(q: Quadro): void;
}

// Cores tratadas em espaço de tela do começo ao fim: é impressão chapada, não iluminação física.
THREE.ColorManagement.enabled = false;

export const cargas = new THREE.LoadingManager();
const texturas = new THREE.TextureLoader(cargas);
const modelos = new GLTFLoader(cargas).setMeshoptDecoder(MeshoptDecoder);
let aniso = 1;
export function textura(nome: string, opt: { repete?: boolean; ponto?: boolean } = {}): Promise<THREE.Texture> {
  return texturas.loadAsync(arq(`img/${nome}.webp`)).then(t => {
    t.colorSpace = THREE.NoColorSpace; t.anisotropy = aniso;
    if (opt.repete) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  });
}
export const modelo = (nome: string) => modelos.loadAsync(arq(`modelos/${nome}.glb`)).then(g => g.scene);

export class Palco {
  readonly gl: THREE.WebGLRenderer;
  readonly cena = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(FOV, 1, .1, 90);
  readonly q: Quadro;
  cenas: Cena[] = [];
  depois: ((q: Quadro) => void)[] = [];
  batida = () => 0;
  private alvo = { x: 0, y: 0 };
  private dpr: number; private lentos = 0; private medidos = 0; private vivo = true;

  constructor(tela: HTMLCanvasElement, private rol: Rolagem) {
    this.gl = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' });
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.gl.shadowMap.enabled = true; this.gl.shadowMap.type = THREE.PCFShadowMap; this.gl.shadowMap.autoUpdate = false;
    this.gl.setClearColor(0x131226);
    aniso = Math.min(8, this.gl.capabilities.getMaxAnisotropy());
    this.dpr = Math.min(devicePixelRatio, toque ? 1.5 : 1.75);
    this.q = { t: 0, dt: 0, rol, cam: this.camera, u: 1, w: 1, e: 1, emPe: false, px: 0, py: 0, batida: 0 };
    addEventListener('pointermove', e => { this.alvo.x = (e.clientX / innerWidth) * 2 - 1; this.alvo.y = 1 - (e.clientY / innerHeight) * 2; }, { passive: true });
    document.addEventListener('visibilitychange', () => { this.vivo = !document.hidden; });
  }

  poe(...c: Cena[]) { for (const x of c) { this.cenas.push(x); this.cena.add(x.raiz); } }

  arruma() {
    const { vw, vh } = this.rol;
    this.gl.setPixelRatio(this.dpr); this.gl.setSize(vw, vh, false);
    this.camera.aspect = vw / vh; this.camera.updateProjectionMatrix();
    const q = this.q; q.u = ALTURA / vh; q.w = vw * q.u; q.emPe = vw < vh * .95; q.e = trava(q.w / 16, .42, 1);
    for (const c of this.cenas) c.arruma(q);
  }

  quadro(dt: number) {
    const q = this.q, rol = this.rol; q.dt = dt; q.t += dt;
    if (!calmo && !toque) { q.px = segue(q.px, this.alvo.x, 4, dt); q.py = segue(q.py, this.alvo.y, 4, dt); }
    q.batida = this.batida();
    this.camera.position.set(rol.x * q.u + q.w / 2 + q.px * .22, q.py * .14, RECUO);
    this.camera.rotation.set(0, 0, calmo ? 0 : trava(-rol.vel * .012, -.03, .03));
    for (const c of this.cenas) {
      c.raiz.visible = !c.secao || rol.de(c.secao).perto;
      if (c.raiz.visible) c.passo(q);
    }
    this.gl.render(this.cena, this.camera);
    for (const f of this.depois) f(q);
    this.mede(dt);
  }

  /** Se o aparelho não acompanha, baixa a resolução antes de cortar qualquer efeito. */
  private mede(dt: number) {
    if (!this.vivo || dt > .2) return;
    this.medidos++; if (dt > 1 / 42) this.lentos++;
    if (this.medidos < 90) return;
    if (this.lentos > 45 && this.dpr > .8) { this.dpr = Math.max(.8, this.dpr * .8); this.arruma(); }
    this.medidos = this.lentos = 0;
  }
  get resolucao() { return this.dpr; }
}

/** Onde um ponto do mundo cai na tela, em px. */
const v = new THREE.Vector3();
export function naTela(p: THREE.Vector3, q: Quadro) {
  v.copy(p).project(q.cam); return { x: (v.x * .5 + .5) * q.rol.vw, y: (.5 - v.y * .5) * q.rol.vh };
}
