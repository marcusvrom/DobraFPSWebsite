import * as THREE from 'three';
import type { Cena, Quadro } from '../nucleo/palco';
import { calmo } from '../nucleo/util';
import { COR, cor } from './tinta';

const N = 6, RASTRO = 13;
/** Recados dobrados em avião, atravessando a seção do Discord. Duas chamadas de desenho. */
export class Avioes implements Cena {
  raiz = new THREE.Group(); secao = 'discord'; private a: THREE.InstancedMesh; private r: THREE.InstancedMesh; private o = new THREE.Object3D(); private w = 10;
  constructor() {
    const g = new THREE.BufferGeometry(), bico = [1, 0, 0], e = [-.8, .16, .62], d = [-.8, .16, -.62], m1 = [-.8, .1, .1], m2 = [-.8, .1, -.1], q = [-.72, -.3, 0]; // asa, asa, quilha dos dois lados
    g.setAttribute('position', new THREE.Float32BufferAttribute([bico, e, m1, bico, m2, d, bico, m1, q, bico, q, m2].flat(), 3)); g.computeVertexNormals();
    const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying vec3 vC; varying float vL; void main(){ vC=instanceColor; vec3 n=normalize(mat3(instanceMatrix)*normal); vL=.66+.42*abs(dot(n,normalize(vec3(-.2,.85,.4)))); gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 vC; varying float vL; void main(){ gl_FragColor=vec4(min(vC*vL,1.),1.); }' });
    this.a = new THREE.InstancedMesh(g, mat, N); this.r = new THREE.InstancedMesh(new THREE.CircleGeometry(.045, 8), mat, N * RASTRO); this.a.frustumCulled = this.r.frustumCulled = false; this.raiz.add(this.a, this.r);
    const c = [COR.papel, COR.marca, COR.papel, COR.petroleo, COR.papel, COR.laranja].map(cor); for (let i = 0; i < N; i++) { this.a.setColorAt(i, c[i]); for (let k = 0; k < RASTRO; k++) this.r.setColorAt(i * RASTRO + k, cor(COR.papel)); }
  }
  arruma(q: Quadro) { const s = q.rol.de('discord'); this.raiz.position.x = s.x * q.u; this.w = s.w * q.u + 4; }
  private onde(i: number, t: number, v: THREE.Vector3) { const f = ((t % 1) + 1) % 1, laco = Math.exp(-Math.pow((f - .3 - i * .07) / .055, 2)); return v.set(-2 + f * this.w - Math.sin((f - .3 - i * .07) * 38) * laco * 1.3, [3.6, -2.7, 2.2, 4.1, -3.4, .4][i] + Math.sin(f * 7 + i * 2) * .55 + laco * 1.5, [-2.6, -1.2, -5, -4.4, -2.2, -6][i]); }
  passo(q: Quadro) {
    const { o } = this; for (let i = 0; i < N; i++) {
      const t = (calmo ? 3 : q.t) * (.034 + i * .004) + i * .37; this.onde(i, t, A); this.onde(i, t + .004, B); o.position.copy(A); o.rotation.set(0, 0, Math.atan2(B.y - A.y, B.x - A.x)); o.rotateX(.75 + Math.sin(q.t * 1.3 + i) * .25); o.scale.setScalar(q.emPe ? .42 : .62); o.updateMatrix(); this.a.setMatrixAt(i, o.matrix);
      for (let k = 0; k < RASTRO; k++) { this.onde(i, t - .012 - k * .0055, A); o.position.copy(A); o.rotation.set(0, 0, 0); o.scale.setScalar(1 - k / RASTRO); o.updateMatrix(); this.r.setMatrixAt(i * RASTRO + k, o.matrix); }
    }
    this.a.instanceMatrix.needsUpdate = this.r.instanceMatrix.needsUpdate = true;
  }
}
const A = new THREE.Vector3(), B = new THREE.Vector3();
