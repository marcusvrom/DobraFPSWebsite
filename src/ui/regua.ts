import type { Rolagem } from '../nucleo/rolagem';
import { $ } from '../nucleo/util';

/** Régua de capítulos: a tesoura corta a linha tracejada conforme a tira anda. */
export class Regua {
  private bts: HTMLButtonElement[] = []; private atual = ''; private largura = 1; private t = $('#tesoura'); private f = $('#regua-feito'); private antes = -1;
  constructor(private rol: Rolagem) {
    const ul = $('#regua-lista');
    for (const s of rol.secoes) { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = s.el.dataset.nome!; b.dataset.vai = s.id; li.append(b); ul.append(li); this.bts.push(b); }
    document.addEventListener('click', e => { const a = (e.target as HTMLElement).closest<HTMLElement>('[data-vai]'); if (a) { e.preventDefault(); rol.vai(a.dataset.vai!); } });
  }
  /** Cada nome fica onde o capítulo começa. Quando dois se encostam, os vizinhos cedem espaço, primeiro para a direita, depois de volta. */
  arruma() {
    this.largura = $('.regua-corte').clientWidth; this.antes = -1; const li = this.bts.map(b => b.parentElement as HTMLElement), w = this.bts.map(b => b.offsetWidth + 8), x = this.rol.secoes.map(s => Math.min(s.pinoEm, this.rol.total) / this.rol.total * this.largura), n = x.length;
    if (w[0] > 8) { x[n - 1] = this.largura - w[n - 1]; for (let i = 1; i < n; i++) x[i] = Math.max(x[i], x[i - 1] + w[i - 1]); x[n - 1] = Math.min(x[n - 1], this.largura - w[n - 1]); for (let i = n - 2; i >= 0; i--) x[i] = Math.max(0, Math.min(x[i], x[i + 1] - w[i])); }
    li.forEach((l, i) => l.style.setProperty('--em', `${x[i].toFixed(1)}px`));
  }
  passo() {
    const k = this.rol.pos / this.rol.total; if (k === this.antes) return; this.antes = k;
    this.t.style.transform = `translate3d(${(k * this.largura).toFixed(1)}px,0,0)`; this.t.style.setProperty('--abre', `${(Math.abs(Math.sin(k * 160)) * 14).toFixed(1)}deg`); this.f.style.transform = `scaleX(${k.toFixed(4)})`;
    let s = this.rol.secoes[0]; for (const c of this.rol.secoes) if (this.rol.x + this.rol.vw * .5 >= c.x) s = c;
    if (s.id !== this.atual) { this.atual = s.id; document.body.dataset.em = s.id; this.bts.forEach(b => b.dataset.vai === s.id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); try { history.replaceState(null, '', s.id === 'capa' ? location.pathname + location.search : `#${s.id}`); } catch { /* moldura sem histórico */ } }
  }
}
