import * as THREE from 'three';
import { MAPAS } from '../dados';
import { modelo, naTela, textura, type Cena, type Quadro } from '../nucleo/palco';
import { calmo, saida, suave, toque, trava, trecho } from '../nucleo/util';
import type { Parede } from './parede';
import { TINTA } from './tinta';

export interface Ponto { texto: string; tipo: string; x: number; y: number; k: number }
const RAIO: Record<string, number> = { mare: 62, moinho: 66, lanternas: 62, grafica: 21 };
const CHAO: Record<string, number> = { mare: -3.4, moinho: -4.4, lanternas: -3.4, grafica: -.12 };

/** Maquetes dos quatro mapas: a malha sai do gerador do jogo. Rolar levanta o bairro da folha, como livro pop-up. */
export class Mapas implements Cena {
  raiz = new THREE.Group(); secao = 'mapas'; indice = 0; pontos: Ponto[] = []; giro = 0; private giroAlvo = 0;
  private m: ({ g: THREE.Group; u: { uPop: THREE.IUniform<number> }; mesh: THREE.Mesh } | undefined)[] = []; private folhas!: THREE.DataArrayTexture; private sol = new THREE.DirectionalLight(0xfff0d8, 2.5); private quadros = 0;
  constructor(private parede: Parede, private gl: THREE.WebGLRenderer) {
    const s = this.sol; s.castShadow = !toque; s.shadow.mapSize.set(2048, 2048); const c = s.shadow.camera; c.left = c.bottom = -6.4; c.right = c.top = 6.4; c.near = 1; c.far = 40; s.shadow.bias = -.0012; s.shadow.normalBias = .012;
    this.raiz.add(s, s.target, new THREE.HemisphereLight(0xdfe6ff, 0xa88fc0, 2.15));
  }
  gira(dx: number) { this.giroAlvo += dx; }
  async carrega() {
    this.folhas = camadas(await textura('folhas'));
    // Um de cada vez, na ordem em que aparecem: o primeiro não espera pelos outros.
    for (const [i, d] of MAPAS.entries()) { const cena = await modelo(d.id); this.m[i] = this.prepara(cena, d.id); this.raiz.add(this.m[i]!.g); }
  }
  private prepara(cena: THREE.Group, id: string) {
    let orig!: THREE.Mesh; cena.updateMatrixWorld(true); cena.traverse(o => { if (o instanceof THREE.Mesh) orig = o; });
    // Tira a quantização: o efeito de levantar precisa das medidas em metros.
    const g = orig.geometry as THREE.BufferGeometry, p = g.attributes.position, pos = new Float32Array(p.count * 3), v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(orig.matrixWorld).toArray(pos, i * 3);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.computeBoundingSphere();
    const u = { uPop: { value: 0 }, uRaio: { value: RAIO[id] }, uChao: { value: CHAO[id] }, uFolhas: { value: this.folhas } };
    const mesh = new THREE.Mesh(g, material(u)); mesh.castShadow = mesh.receiveShadow = true; mesh.customDepthMaterial = sombra(u); mesh.frustumCulled = false;
    const grupo = new THREE.Group(), r = RAIO[id], L = id === 'grafica' ? [r * 1.75, r * 2.15] : [r * 1.5, r * 2.1];
    const base = new THREE.Mesh(new THREE.BoxGeometry(L[0], r * .03, L[1]), papelBase()); base.position.y = CHAO[id] - r * .016; base.receiveShadow = true; base.castShadow = true; grupo.add(mesh, base); grupo.visible = false; return { g: grupo, u, mesh };
  }
  arruma(q: Quadro) { this.raiz.position.x = q.rol.de('mapas').x * q.u; }
  passo(q: Quadro) {
    const s = q.rol.de('mapas'), n = MAPAS.length, f = trava(s.p * n, 0, n - .0001), i = Math.floor(f), k = f - i; this.indice = i; this.giro += (this.giroAlvo - this.giro) * (1 - Math.exp(-9 * q.dt));
    const c = MAPAS[i].ceu, a = MAPAS[Math.max(0, i - 1)].ceu; this.parede.tinge('mapas', a, c, i ? saida(trecho(k, 0, .2)) : 0);
    const chega = i ? saida(trecho(k, 0, .18)) : saida(trecho((q.rol.x + q.rol.vw - s.x) / q.rol.vw, .25, 1)), some = i === n - 1 ? 0 : suave(trecho(k, .9, 1)), pop = calmo ? 1 : trecho(k, i ? .12 : 0, .46) * (1 - suave(trecho(k, .84, .96)));
    this.m.forEach((m, j) => { if (m) m.g.visible = j === i; }); const m = this.m[i]; this.pontos.length = 0; if (!m) return; m.u.uPop.value = pop;
    const r = RAIO[MAPAS[i].id], e = ((q.emPe ? Math.min(3.1, q.w * .56) : Math.min(5.9, q.w * .335)) / r) * (.6 + .4 * chega) * (1 - some * .35);
    m.g.scale.setScalar(e); m.g.position.set(q.emPe ? q.w * .5 : q.w * .655, (q.emPe ? 1.55 : .15) - (1 - chega) * 7 + some * 8, -1.2); m.g.rotation.set(.74 + q.py * .05 - some * .8, -.62 + k * 1.05 + q.px * .08 + this.giro, 0, 'XYZ');
    this.sol.target.position.copy(m.g.position); this.sol.position.copy(v.set(-7.5, 11, 10.5).applyAxisAngle(EIXO_X, m.g.rotation.x)).add(m.g.position); /* o sol inclina junto com a maquete */ if (++this.quadros % (toque ? 4 : 1) === 0) this.gl.shadowMap.needsUpdate = true;
    m.g.updateMatrixWorld(); const ap = trecho(k, i ? .4 : .24, i ? .52 : .4) * (1 - trecho(k, .78, .86));
    if (ap > 0) for (const pt of MAPAS[i].pontos) { v.set(-pt.at[0], pt.at[1] + r * .1, pt.at[2]).applyMatrix4(m.g.matrixWorld); const t = naTela(v, q); this.pontos.push({ texto: pt.rotulo, tipo: pt.tipo, x: t.x, y: t.y, k: ap }); }
  }
}
const v = new THREE.Vector3(), EIXO_X = new THREE.Vector3(1, 0, 0);
/** A tira de 16 folhas vira uma textura em camadas, com mipmap por camada: de longe a trama some em vez de cintilar. */
function camadas(t: THREE.Texture) {
  const im = t.image as HTMLImageElement, n = 256, c = Object.assign(document.createElement('canvas'), { width: n, height: n * 16 }), g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(im, 0, 0);
  const a = new THREE.DataArrayTexture(new Uint8Array(g.getImageData(0, 0, n, n * 16).data.buffer), n, n, 16); a.wrapS = a.wrapT = THREE.RepeatWrapping; a.magFilter = THREE.LinearFilter; a.minFilter = THREE.LinearMipmapLinearFilter; a.generateMipmaps = true; a.anisotropy = 4; a.needsUpdate = true; t.dispose(); return a;
}

const POP = /* glsl */ `
uniform float uPop, uRaio, uChao;
vec3 levanta(vec3 p){ float o=clamp((p.x*.55+p.z*.62)/uRaio*.42+.5,0.,1.); float k=clamp((uPop*1.75-o)/.75,0.,1.); float m=k-1.; k=k<=0.?0.:1.+2.5*m*m*m+1.5*m*m; float h=p.y-uChao; return vec3(p.x+h*(1.-k)*.25,uChao+h*max(k,.004)+.02,p.z+h*(1.-k)*.55); }`;
type U = Record<string, THREE.IUniform>;
function material(u: U) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 _folha; varying vec4 vF; varying vec3 vM; ${POP}`).replace('#include <begin_vertex>', 'vF=_folha; vM=position; vec3 transformed=levanta(position);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform mediump sampler2DArray uFolhas; varying vec4 vF; varying vec3 vM; ${TINTA}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 nn=normalize(cross(dFdx(vM),dFdy(vM))); float k=floor(vF.x+.5); vec3 an=abs(nn);
        vec2 uv=an.y>.94?vM.xz:(an.x>an.z?vec2(vM.z,vM.y):vec2(vM.x,vM.y));
        float tam=k<.5?4.:k<1.5?5.:k<2.5?2.4:k<4.5?2.:k<5.5?3.:k<6.5?2.:k<7.5?2.4:k<8.5?2.2:k<9.5?1.6:k<10.5?2.:k<11.5?1.6:k<12.5?4.5:k<13.5?2.4:k<14.5?2.:3.2;
        if(k>15.5){ float o=ruido(vM.xz*.45)+ruido(vM.xz*1.1)*.5; diffuseColor.rgb=mix(vec3(.16,.55,.68),vec3(.55,.86,.9),smoothstep(.84,.88,o)); }
        else { vec2 s=texture(uFolhas,vec3(uv/tam,k)).rg; diffuseColor.rgb=mix(diffuseColor.rgb*pow(max(s.r*2.,.05),.6),vec3(.93,.88,.78),s.g*.62); }
        diffuseColor.rgb=max(mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,1.38),0.)*vec3(.97,.955,.94);
        diffuseColor.rgb+=diffuseColor.rgb*(vF.y/255.*.9+vF.z/255.*.5);`)
      .replace('#include <opaque_fragment>', `float claro=dot(reflectedLight.directDiffuse,vec3(.333))/max(.02,dot(diffuseColor.rgb,vec3(.333))); outgoingLight=diffuseColor.rgb*mix(vec3(.70,.65,.86),vec3(1.04,1.02,.98),smoothstep(.08,.26,claro))*(.94+.08*abs(nn.y)); outgoingLight+=diffuseColor.rgb*vF.y/255.*.5;\n#include <opaque_fragment>`);
  };
  return m;
}
function sombra(u: U) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${POP}`).replace('#include <begin_vertex>', 'vec3 transformed=levanta(position);'); };
  return m;
}
function papelBase() {
  const m = new THREE.MeshLambertMaterial({ color: '#fdf3e0' });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM; varying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=position; vQ=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vM; varying vec3 vQ;').replace('#include <color_fragment>', `#include <color_fragment>
      if(vQ.y>.5){ vec2 q=abs(fract(vM.xz/4.)-.5)*4., w=fwidth(vM.xz)*1.3; float l=1.-min(smoothstep(0.,w.x,2.-q.x),smoothstep(0.,w.y,2.-q.y)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.62,.86),l*.45); } else diffuseColor.rgb*=.86;`)
      .replace('#include <opaque_fragment>', 'float cl=dot(reflectedLight.directDiffuse,vec3(.333))/max(.02,dot(diffuseColor.rgb,vec3(.333))); outgoingLight=diffuseColor.rgb*mix(vec3(.60,.56,.78),vec3(1.),smoothstep(.10,.32,cl));\n#include <opaque_fragment>');
  };
  return m;
}
