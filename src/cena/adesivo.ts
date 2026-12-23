import * as THREE from 'three';
import { CAMADA_ADESIVO, type Palco, type Quadro } from '../nucleo/palco';
import { TINTA } from './tinta';

/**
 * Contorno de adesivo recortado, igual ao da capa do jogo, em qualquer ângulo.
 * A arma é desenhada sozinha num alvo transparente; depois o alfa é dilatado: papel claro, fio de tinta e sombra.
 * Custa 25 leituras por pixel só enquanto o arsenal está na tela.
 */
export class Adesivo {
  ligado = false; private rt = new THREE.WebGLRenderTarget(2, 2, { samples: 4, type: THREE.UnsignedByteType });
  private tela: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; private cena = new THREE.Scene(); private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  constructor(private palco: Palco) {
    this.tela = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uA: { value: this.rt.texture }, uPx: { value: new THREE.Vector2() }, uR: { value: 6 } },
      vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `varying vec2 vU; uniform sampler2D uA; uniform vec2 uPx; uniform float uR; ${TINTA}
        void main(){ vec4 c=texture2D(uA,vU); float g=0., s=0., f=0.; 
          for(int i=0;i<12;i++){ float a=float(i)*.5236; vec2 d=vec2(cos(a),sin(a)); g=max(g,texture2D(uA,vU+d*uR*uPx).a); f=max(f,texture2D(uA,vU+d*uR*.34*uPx).a); }
          for(int i=0;i<8;i++){ float a=float(i)*.7854; s+=texture2D(uA,vU+vec2(-1.5,2.2)*uR*uPx+vec2(cos(a),sin(a))*uR*.9*uPx).a; } s*=.125;
          if(g+s+c.a<.01) discard;
          vec3 k=mix(vec3(.05,.04,.12),vec3(.992,.953,.878),smoothstep(.35,.65,g)); float al=max(smoothstep(.3,.7,g),s*.42);
          k=mix(k,vec3(.075,.07,.15),smoothstep(.3,.7,f)*step(.3,g)); k=mix(k,c.rgb/max(c.a,.001),c.a); gl_FragColor=vec4(k,max(al,c.a)); }` }));
    this.tela.frustumCulled = false; this.cena.add(this.tela);
  }
  arruma() { const { vw, vh } = this.palco.q.rol, d = this.palco.resolucao; this.rt.setSize(Math.round(vw * d), Math.round(vh * d)); const u = this.tela.material.uniforms; u.uPx.value.set(1 / (vw * d), 1 / (vh * d)); u.uR.value = Math.max(3, vh * .0085 * d); }
  desenha(_: Quadro) {
    if (!this.ligado) return; const { gl, cena, camera } = this.palco, a = gl.getClearAlpha(), auto = gl.autoClear;
    gl.setRenderTarget(this.rt); gl.setClearAlpha(0); gl.clear(); camera.layers.set(CAMADA_ADESIVO); gl.render(cena, camera); camera.layers.set(0); gl.setRenderTarget(null); gl.setClearAlpha(a);
    gl.autoClear = false; gl.render(this.cena, this.cam); gl.autoClear = auto;
  }
}
