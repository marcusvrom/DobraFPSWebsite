import * as THREE from 'three';
import type { Cena, Quadro } from '../nucleo/palco';
import { calmo, sorteio } from '../nucleo/util';
import { COR, cor, TINTA } from './tinta';

const AR = 70, POOL = 170;
interface Caco { x: number; y: number; z: number; vx: number; vy: number; vz: number; rx: number; ry: number; wx: number; wy: number; s: number; vida: number }

/** Papel picado: um pouco sempre no ar, muito quando alguém atira ou cola o adesivo. Uma chamada de desenho. */
export class Recortes implements Cena {
  raiz: THREE.InstancedMesh; private c: Caco[] = []; private prox = AR; private o = new THREE.Object3D();
  constructor() {
    const g = new THREE.BufferGeometry(); // losango vincado ao meio: pega luz diferente de cada lado
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, .5, 0, -.38, 0, .12, 0, -.5, 0, 0, .5, 0, 0, -.5, 0, .38, 0, .12], 3)); g.computeVertexNormals();
    this.raiz = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide,
      vertexShader: 'varying vec3 vC; varying float vL; void main(){ vC=instanceColor; vec3 n=normalize(mat3(instanceMatrix)*normal); vL=.72+.34*abs(dot(n,normalize(vec3(.3,.7,.6)))); gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec3 vC; varying float vL; void main(){ gl_FragColor=vec4(vC*vL,1.); }' }), AR + POOL);
    this.raiz.frustumCulled = false; const r = sorteio(41), cores = [COR.papel, COR.papel, COR.petroleo, COR.laranja, COR.marca, COR.rosa, COR.violeta].map(cor);
    for (let i = 0; i < AR + POOL; i++) {
      this.c.push({ x: (r() - .5) * 26, y: (r() - .5) * 11, z: -6 + r() * 10, vx: -.1 - r() * .25, vy: -.12 - r() * .22, vz: 0, rx: r() * 6, ry: r() * 6, wx: r() * 1.4 - .7, wy: r() * 1.4 - .7, s: .1 + r() * .16, vida: i < AR ? 1 : 0 });
      this.raiz.setColorAt(i, cores[(r() * cores.length) | 0]);
    }
  }
  /** Estouro de papel no ponto dado, em coordenadas do mundo. */
  estoura(x: number, y: number, z: number, n = 26, forca = 6) {
    for (let k = 0; k < (calmo ? Math.min(n, 8) : n); k++) {
      const c = this.c[this.prox]; this.prox = this.prox + 1 < AR + POOL ? this.prox + 1 : AR; const a = Math.random() * 6.283, f = forca * (.35 + Math.random() * .75);
      Object.assign(c, { x, y, z, vx: Math.cos(a) * f, vy: Math.sin(a) * f + forca * .35, vz: 2 + Math.random() * forca * .7, wx: Math.random() * 16 - 8, wy: Math.random() * 16 - 8, s: .1 + Math.random() * .2, vida: 1.6 + Math.random() });
    }
  }
  arruma() {}
  passo(q: Quadro) {
    const { o } = this, cx = q.rol.x * q.u + q.w / 2, meia = q.w * .5 + 5, dt = Math.min(q.dt, .05);
    for (let i = 0; i < this.c.length; i++) {
      const c = this.c[i];
      if (i < AR) {
        if (!calmo) { c.x += (c.vx - q.rol.vel * .9) * dt; c.y += (c.vy + Math.sin(q.t * .9 + i) * .16) * dt; c.rx += c.wx * dt; c.ry += c.wy * dt; }
        const d = c.x; if (d < -meia) c.x += meia * 2; else if (d > meia) c.x -= meia * 2; if (c.y < -6.5) c.y += 13;
        o.position.set(cx + c.x, c.y, c.z);
      } else if (c.vida > 0) {
        c.vida -= dt; const a = Math.exp(-2.1 * dt); c.vx *= a; c.vz *= a; c.vy = c.vy * a - 7.5 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.rx += c.wx * dt; c.ry += c.wy * dt;
        o.position.set(c.x, c.y, c.z);
      }
      o.rotation.set(c.rx, c.ry, c.rx * .4); o.scale.setScalar(c.vida > 0 ? c.s * Math.min(1, c.vida * 3) : 0); o.updateMatrix(); this.raiz.setMatrixAt(i, o.matrix);
    }
    this.raiz.instanceMatrix.needsUpdate = true;
  }
}

/** Duas tiras rasgadas na frente de tudo, embaixo. Andam mais depressa que o resto e dão chão para a régua de capítulos. */
export class Beirada implements Cena {
  raiz = new THREE.Group(); private f: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = [];
  constructor() {
    for (const [z, alto, c, semente] of [[1.2, 1.24, '#2a2560', 3], [2.6, 1.09, COR.tinta, 11]] as const) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 3), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { uC: { value: cor(c) }, uS: { value: semente } },
        vertexShader: 'varying vec3 vP; varying float vY; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vY=position.y; gl_Position=projectionMatrix*viewMatrix*w; }',
        fragmentShader: `varying vec3 vP; varying float vY; uniform vec3 uC; uniform float uS; ${TINTA}
          void main(){ float b=1.5-.55-(ruido(vec2(vP.x*.55,uS))*.42+ruido(vec2(vP.x*2.6,uS+4.))*.12+ruido(vec2(vP.x*13.,uS))*.035); float d=b-vY;
            if(d<-.32) discard; float s=lado(d); vec3 c=mix(vec3(1.,.965,.89),uC*(1.+reticula(vP.xy,.2,.12)*.25),lado(d-.05-ruido(vec2(vP.x*7.,uS))*.05)); gl_FragColor=vec4(mix(vec3(.05,.04,.12),c,s),mix(.42*smoothstep(-.32,0.,d),1.,s)); }` }));
      m.userData = { z, alto }; m.renderOrder = 20; this.f.push(m); this.raiz.add(m);
    }
  }
  arruma() {}
  passo(q: Quadro) { for (const m of this.f) { const { z, alto } = m.userData, k = (18.66 - z) / 18.66; m.scale.x = q.w * 1.3; m.position.set(q.rol.x * q.u + q.w / 2, -5 * k + alto * k - 1.5 + .55, z); } }
}
