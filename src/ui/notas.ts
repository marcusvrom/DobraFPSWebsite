import { NOTAS } from '../notas';
import { $ } from '../nucleo/util';
import type { Som } from './som';

const lista = NOTAS.filter(n => !n.rascunho), ULTIMA = lista[0].versao, VISTA = 'dobra-notas';
const dia = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
const COR = { Novo: '--petroleo', Regras: '--laranja', 'Armas e mãos': '--rosa', Corrigido: '--marca' } as const;
const lida = (v?: string) => { try { if (v) localStorage.setItem(VISTA, v); return localStorage.getItem(VISTA); } catch { return ULTIMA; } };

/** Notas da versão numa folha de jornal. Endereços: #notas abre no alto, #notas-0.15.0 abre na versão. */
export class Notas {
  private cx = $<HTMLDialogElement>('#notas'); private bt = $<HTMLButtonElement>('#abre-notas');
  constructor(private som: Som, aoFechar: () => void) {
    $('#notas-lista').innerHTML = lista.map((n, i) => `<article id="v-${n.versao}" class="edicao" aria-labelledby="tv-${i}"><header><p class="edicao-n">${n.versao}</p><div><h3 id="tv-${i}">${n.titulo}</h3><p><time datetime="${n.data}">${dia(n.data)}</time> <button type="button" data-link="${n.versao}">Copiar link</button></p></div></header><p class="edicao-abre">${n.abre}</p>${n.aviso ? `<p class="edicao-aviso">${n.aviso}</p>` : ''}<div class="edicao-corpo">${n.grupos.map(g => `<section style="--c:var(${COR[g.nome]})"><h4>${g.nome}</h4><dl>${g.itens.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></section>`).join('')}</div></article>`).join('');
    $('#notas-v').textContent = ULTIMA; this.bt.setAttribute('aria-label', `Notas da versão ${ULTIMA}`); this.bt.classList.toggle('nova', lida() !== ULTIMA);
    for (const b of [this.bt, $('#notas-fim')]) b.addEventListener('click', () => this.abre());
    $('#notas-fecha').addEventListener('click', () => this.cx.close()); this.cx.addEventListener('click', e => { if (e.target === this.cx) this.cx.close(); }); this.cx.addEventListener('close', () => { som.toca('fecha'); aoFechar(); });
    this.cx.addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-link]'); if (!b) return; const fim = (t: string) => { b.textContent = t; setTimeout(() => { b.textContent = 'Copiar link'; }, 1800); }; const url = `${location.origin}${location.pathname}#notas-${b.dataset.link}`; (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => fim('Copiado'), () => fim(url)); });
    addEventListener('hashchange', () => this.doEndereco(location.hash.slice(1)));
  }
  /** Abre se o endereço for das notas. */
  doEndereco(h: string) { if (h === 'notas' || h.startsWith('notas-')) this.abre(h.slice(6)); }
  private abre(versao = '') {
    if (!this.cx.open) { this.cx.showModal(); this.som.toca('abre'); } this.bt.classList.remove('nova'); lida(ULTIMA);
    const alvo = versao ? document.getElementById(`v-${versao}`) : null; $('#notas-lista').scrollTop = alvo ? alvo.offsetTop : 0;
    try { history.replaceState(null, '', `#notas${alvo ? `-${versao}` : ''}`); } catch { /* moldura sem histórico */ }
  }
}
