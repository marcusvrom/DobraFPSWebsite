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
  arruma() { this.largura = $('.regua-corte').clientWidth; this.rol.secoes.forEach((s, i) => (this.bts[i].parentElement as HTMLElement).style.setProperty('--em', `${(Math.min(s.pinoEm, this.rol.total) / this.rol.total) * (i === this.rol.secoes.length - 1 ? 0 : 100)}%`)); const u = this.bts.at(-1)!.parentElement as HTMLElement; u.style.left = 'auto'; u.style.right = '0'; this.antes = -1; }
  passo() {
    const k = this.rol.pos / this.rol.total; if (k === this.antes) return; this.antes = k;
    this.t.style.transform = `translate3d(${(k * this.largura).toFixed(1)}px,0,0)`; this.t.style.setProperty('--abre', `${(Math.abs(Math.sin(k * 160)) * 14).toFixed(1)}deg`); this.f.style.transform = `scaleX(${k.toFixed(4)})`;
    let s = this.rol.secoes[0]; for (const c of this.rol.secoes) if (this.rol.x + this.rol.vw * .5 >= c.x) s = c;
    if (s.id !== this.atual) { this.atual = s.id; document.body.dataset.em = s.id; this.bts.forEach(b => b.dataset.vai === s.id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); try { history.replaceState(null, '', s.id === 'capa' ? location.pathname + location.search : `#${s.id}`); } catch { /* moldura sem histórico */ } }
  }
}
