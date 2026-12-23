import * as THREE from 'three';
import { TINTA } from './tinta';

const FRAG_ARTE = /* glsl */ `
varying vec2 vU; varying float vL; uniform sampler2D uArte; uniform float uLuz, uAlfa; uniform vec3 uMiolo; uniform float uVerso, uMoldura; uniform vec2 uTam;
${TINTA}
void main(){
  vec4 t=texture2D(uArte,vU); if(t.a<.42) discard;
  vec3 c=uVerso>.5?uMiolo:t.rgb; 
  if(uMoldura>0.){ vec2 b=min(vU,1.-vU)*uTam; float d=min(b.x,b.y); c=mix(vec3(.992,.953,.878),c,lado(d-uMoldura)); }
  gl_FragColor=vec4(c*uLuz*vL,uAlfa*smoothstep(.42,.6,t.a)); }`;

function material(arte: THREE.Texture, extra: Partial<Record<string, unknown>> = {}) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide, alphaToCoverage: true,
    uniforms: { uArte: { value: arte }, uLuz: { value: 1 }, uAlfa: { value: 1 }, uMiolo: { value: new THREE.Color('#e9d9b8') }, uVerso: { value: 0 }, uMoldura: { value: 0 }, uTam: { value: new THREE.Vector2(1, 1) }, ...extra } as Record<string, THREE.IUniform>,
    vertexShader: 'attribute float luz; varying vec2 vU; varying float vL; void main(){ vU=uv; vL=luz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: FRAG_ARTE,
  });
}

/** Figura recortada em pé, com espessura de papelão. A origem fica nos pés: girar em X é levantar do chão. */
export class Boneco extends THREE.Group {
  readonly mat: THREE.ShaderMaterial; readonly largura: number;
  private sombra: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  constructor(arte: THREE.Texture, readonly altura: number) {
    super();
    const im = arte.image as { width: number; height: number }; this.largura = (altura * im.width) / im.height;
    const g = new THREE.PlaneGeometry(this.largura, altura).translate(0, altura / 2, 0);
    g.setAttribute('luz', new THREE.BufferAttribute(new Float32Array(4).fill(1), 1));
    this.mat = material(arte);
    const papelao = this.mat.clone(); papelao.uniforms.uArte.value = arte; papelao.uniforms.uVerso.value = 1;
    for (let i = 1; i <= 3; i++) { const m = new THREE.Mesh(g, papelao); m.position.z = -i * .035; this.add(m); }
    this.add(new THREE.Mesh(g, this.mat));
    this.sombra = new THREE.Mesh(new THREE.PlaneGeometry(this.largura * 1.5, 1.1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uK: { value: .5 } },
      vertexShader: 'varying vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 vU; uniform float uK; void main(){ gl_FragColor=vec4(.07,.065,.14,uK*pow(max(0.,1.-dot(vU,vU)),1.3)); }',
    }));
    this.sombra.position.y = -.02; this.add(this.sombra);
  }
  /** 0 deitado, 1 em pé (pode passar de 1). */
  levanta(k: number) { this.rotation.x = -(1 - k) * 1.5; this.mat.uniforms.uLuz.value = .55 + .45 * Math.min(1, k); this.visible = k > .01; this.sombra.material.uniforms.uK.value = .5 * Math.max(0, 1 - Math.abs(1 - k)); }
}

/** Folha vincada em n partes que se abre como mapa de bolso. Serve para fotos e capas. */
export class Folha extends THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
  constructor(arte: THREE.Texture, readonly w: number, readonly h: number, private n = 4, moldura = .14) {
    const g = new THREE.BufferGeometry(), uv: number[] = [], idx: number[] = [];
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, k = i * 4; uv.push(a, 0, b, 0, a, 1, b, 1); idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 12), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('luz', new THREE.BufferAttribute(new Float32Array(n * 4), 1)); g.setIndex(idx);
    const m = material(arte, { uMoldura: { value: moldura }, uTam: { value: new THREE.Vector2(w, h) } });
    super(g, m); this.frustumCulled = false; this.abre(0);
  }
  /** t: 0 fechada, 1 esticada. O centro da folha fica parado. */
  abre(t: number) {
    const { n, w, h } = this, p = this.geometry.attributes.position as THREE.BufferAttribute, l = this.geometry.attributes.luz as THREE.BufferAttribute;
    const ang = (1 - t) * 1.45, lw = w / n, c = Math.cos(ang) * lw, s = Math.sin(ang) * lw; let x = -c * n / 2, z = 0;
    for (let i = 0; i < n; i++) {
      const nz = i % 2 ? 0 : s, nx = x + c, k = i * 4; p.setXYZ(k, x, -h / 2, z); p.setXYZ(k + 1, nx, -h / 2, nz); p.setXYZ(k + 2, x, h / 2, z); p.setXYZ(k + 3, nx, h / 2, nz);
      const luz = 1 + Math.sin(ang) * (i % 2 ? .12 : -.5); for (let j = 0; j < 4; j++) l.setX(k + j, luz); x = nx; z = nz;
    }
    p.needsUpdate = l.needsUpdate = true; this.visible = t > .001;
  }
}
