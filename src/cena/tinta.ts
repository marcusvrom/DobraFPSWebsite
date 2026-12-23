import * as THREE from 'three';

/** Pedaços de GLSL divididos entre os materiais: ruído, retícula e rasgo. */
export const TINTA = /* glsl */ `
float acaso(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(acaso(i),acaso(i+vec2(1,0)),f.x),mix(acaso(i+vec2(0,1)),acaso(i+vec2(1,1)),f.x),f.y); }
float fibra2(vec2 p){ return ruido(p)*.55+ruido(p*2.7+3.1)*.28+ruido(p*7.3+9.)*.17; }
// Pontos de impressão a 45 graus. g: quanto de tinta, 0..1.
float reticula(vec2 p, float passo, float g){
  p=mat2(.7071,-.7071,.7071,.7071)*p/passo; vec2 c=fract(p)-.5; float r=sqrt(clamp(g,0.,1.))*.72, d=length(c), a=fwidth(d)*1.1+.001;
  return 1.-smoothstep(r-a,r+a,d); }
float lado(float d){ float a=fwidth(d)*.9+.0005; return smoothstep(-a,a,d); }
`;

export const cor = (h: string) => new THREE.Color(h);
export const COR = { tinta: '#131226', papel: '#fdf3e0', petroleo: '#33dbcc', laranja: '#ff753d', marca: '#f2ff3d', rosa: '#ff4f8b', violeta: '#5b3fd6' } as const;
