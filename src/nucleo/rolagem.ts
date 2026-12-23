import { $$, calmo, segue, trava } from './util';

/**
 * Rolagem horizontal sobre a rolagem nativa.
 *
 * O corpo da página tem altura real, então roda do mouse, trackpad, teclado e leitores de tela funcionam sem
 * interceptar evento. A posição vertical vira posição na tira. Cada seção pode ter um "pino": um trecho em que a
 * tira para e o progresso continua, usado para desmontar a arma ou abrir a maquete.
 */
export interface Secao {
  id: string; el: HTMLElement;
  /** início e largura na tira, em px */ x: number; w: number;
  /** início e duração do pino, em px de rolagem */ pinoEm: number; pino: number;
  /** 0..1 dentro do pino */ p: number;
  /** 0 quando encosta na borda direita da tela, 1 quando sai pela esquerda */ passa: number;
  perto: boolean;
}

export class Rolagem {
  secoes: Secao[] = [];
  vw = 1; vh = 1; x = 0; total = 1; pos = 0; vel = 0;
  private alvo = 0;
  private arrasto: { id: number; x: number; y: number; de: number; andou: boolean; horizontal: boolean; v: number; t: number } | null = null;
  private inercia = 0;
  /** Toque curto num lugar vazio (sem arrastar). */
  aoTocar: (x: number, y: number) => void = () => {};

  constructor(private trilho: HTMLElement, private medida: HTMLElement) {
    this.secoes = $$('[data-secao]', trilho).map(el => ({ id: el.id, el, x: 0, w: 0, pinoEm: 0, pino: 0, p: 0, passa: 0, perto: false }));
    history.scrollRestoration = 'manual';
    addEventListener('scroll', () => { if (!this.arrasto?.horizontal) this.alvo = scrollY; }, { passive: true });
    // Trackpad e roda inclinada: o eixo horizontal também anda para a frente.
    addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); scrollBy(0, e.deltaX); } }, { passive: false });
    addEventListener('keydown', e => this.tecla(e));
    this.ouveArrasto();
    // Foco por Tab num elemento fora da tela: a tira anda até ele em vez de o navegador deslocar o contêiner.
    trilho.addEventListener('focusin', e => {
      const alvo = e.target as HTMLElement; if (!alvo.matches(':focus-visible')) return;
      const r = alvo.getBoundingClientRect(), sec = this.secoes.find(s => s.el.contains(alvo));
      if (sec && (r.left < 0 || r.right > this.vw)) this.vai(sec.id);
    });
    document.addEventListener('scroll', () => { trilho.parentElement!.scrollLeft = 0; }, { capture: true, passive: true });
    this.mede();
  }

  mede() {
    this.vw = innerWidth; this.vh = innerHeight;
    const frac = this.total > 1 ? this.pos / this.total : 0;
    let x = 0, s = 0;
    for (const c of this.secoes) {
      const e = getComputedStyle(c.el);
      c.w = Math.round(parseFloat(e.getPropertyValue('--largura') || '1') * this.vw);
      c.el.style.width = `${c.w}px`;
      c.pino = parseFloat(e.getPropertyValue('--pino') || '0') * this.vh;
      c.x = x; c.pinoEm = s; x += c.w; s += c.pino + c.w;
    }
    this.total = Math.max(1, s - this.vw);
    this.medida.style.height = `${this.total + this.vh}px`;
    if (frac) { this.alvo = this.pos = frac * this.total; scrollTo(0, this.alvo); }
    this.aplica();
  }

  /** Posição de rolagem em que a seção encosta na esquerda, com deslocamento opcional dentro do pino. */
  posDe(id: string, p = 0) { const c = this.secoes.find(s => s.id === id); return c ? Math.min(this.total, c.pinoEm + c.pino * p) : 0; }
  vai(id: string, p = id === 'chave' ? 1 : 0, seco = false) { this.inercia = 0; scrollTo({ top: this.posDe(id, p), behavior: seco || calmo ? 'instant' : 'smooth' }); }
  /** Link direto: aparece no capítulo, sem atravessar a tira. */
  salta(id: string) { this.alvo = this.pos = this.posDe(id, id === 'chave' ? 1 : 0); scrollTo(0, this.alvo); this.aplica(); }
  de(id: string) { return this.secoes.find(s => s.id === id)!; }

  passo(dt: number) {
    if (this.arrasto) this.inercia = 0;
    else if (Math.abs(this.inercia) > 4) { this.alvo = trava(this.alvo + this.inercia * dt, 0, this.total); this.inercia *= Math.exp(-3.2 * dt); scrollTo(0, this.alvo); }
    const antes = this.pos;
    this.pos = calmo ? this.alvo : segue(this.pos, this.alvo, 7.5, dt);
    if (Math.abs(this.pos - this.alvo) < .05) this.pos = this.alvo;
    this.vel = segue(this.vel, dt > 0 ? (this.pos - antes) / dt / this.vw : 0, 10, dt);
    this.aplica();
  }

  private aplica() {
    this.x = 0;
    for (const c of this.secoes) {
      const r = this.pos - c.pinoEm; c.p = c.pino ? trava(r / c.pino) : 0;
      if (r >= 0) this.x = c.x + trava(r - c.pino, 0, c.w);
    }
    this.x = Math.min(this.x, this.secoes.at(-1)!.x);
    for (const c of this.secoes) {
      c.passa = trava((this.x + this.vw - c.x) / (c.w + this.vw));
      const perto = c.x < this.x + this.vw * 1.6 && c.x + c.w > this.x - this.vw * .6;
      if (perto !== c.perto) { c.perto = perto; c.el.classList.toggle('perto', perto); }
    }
    this.trilho.style.transform = `translate3d(${-this.x.toFixed(2)}px,0,0)`;
  }

  private tecla(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target as HTMLElement; if (t.closest("[data-setas], dialog")) return;
    const passo = { ArrowRight: .5, ArrowLeft: -.5 }[e.key];
    if (passo) { e.preventDefault(); scrollBy({ top: passo * this.vw, behavior: calmo ? 'instant' : 'smooth' }); }
  }

  private ouveArrasto() {
    addEventListener('pointerdown', e => {
      if (e.button || (e.target as HTMLElement).closest('button,a,input,dialog,[data-pega]')) return;
      this.inercia = 0; this.arrasto = { id: e.pointerId, x: e.clientX, y: e.clientY, de: this.alvo, andou: false, horizontal: false, v: 0, t: e.timeStamp };
    });
    addEventListener('pointermove', e => {
      const a = this.arrasto; if (!a || a.id !== e.pointerId) return;
      const dx = e.clientX - a.x, dy = e.clientY - a.y;
      if (!a.andou && Math.hypot(dx, dy) > 7) { a.andou = true; a.horizontal = e.pointerType === 'mouse' || Math.abs(dx) > Math.abs(dy); document.body.classList.toggle('arrastando', a.horizontal); }
      if (!a.horizontal) return;
      const novo = trava(a.de - dx * 1.5, 0, this.total), dt = Math.max(1, e.timeStamp - a.t);
      a.v = a.v * .6 + ((novo - this.alvo) / dt) * 1000 * .4; a.t = e.timeStamp; this.alvo = novo; scrollTo(0, novo);
    });
    const solta = (e: PointerEvent) => {
      const a = this.arrasto; if (!a || a.id !== e.pointerId) return; this.arrasto = null; document.body.classList.remove('arrastando');
      if (a.horizontal && !calmo) this.inercia = a.v; else if (!a.andou && e.type === 'pointerup') this.aoTocar(e.clientX, e.clientY);
    };
    addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  }
}
