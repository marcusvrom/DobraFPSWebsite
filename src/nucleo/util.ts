export const trava = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0..1 entre a e b, sem suavizar. */
export const trecho = (v: number, a: number, b: number) => trava((v - a) / (b - a));
export const suave = (t: number) => t * t * (3 - 2 * t);
export const saida = (t: number) => 1 - Math.pow(1 - t, 3);
export const entrada = (t: number) => t * t * t;
/** Passa um pouco do ponto e volta, como papel que abre. */
export const elastica = (t: number, k = 1.35) => (t >= 1 ? 1 : t <= 0 ? 0 : 1 + (k + 1) * Math.pow(t - 1, 3) + k * Math.pow(t - 1, 2));
/** Aproximação exponencial que não depende da taxa de quadros. */
export const segue = (atual: number, alvo: number, forca: number, dt: number) => mix(atual, alvo, 1 - Math.exp(-forca * dt));
export const sorteio = (semente: number) => () => ((semente = (semente * 16807) % 2147483647) - 1) / 2147483646;
export const $ = <T extends HTMLElement = HTMLElement>(s: string, em: ParentNode = document) => em.querySelector<T>(s)!;
export const $$ = <T extends HTMLElement = HTMLElement>(s: string, em: ParentNode = document) => [...em.querySelectorAll<T>(s)];
export const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const toque = matchMedia('(pointer: coarse)').matches;
