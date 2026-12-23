import { arq, CONFIG } from '../config';
import { ARMAS, CLASSES, corrida, ELENCO, FUNCOES, FUTURO, MAPAS, PERFIS, type Arma } from '../dados';
import type { Marca } from '../cena/arsenal';
import type { Ponto } from '../cena/mapas';
import type { Rolagem } from '../nucleo/rolagem';
import { $, $$, calmo, elastica, trecho } from '../nucleo/util';
import type { Som } from './som';

const icone = (i: number) => `<span class="icone" aria-hidden="true" style="--cx:${i % 8};--cy:${Math.floor(i / 8)}"></span>`;
const num = (n: number, c = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });

export function elenco() {
  $('#elenco-lista').innerHTML = ELENCO.map(e => `<article class="pessoa" style="--c:${e.lado === 'Defesa' ? 'var(--petroleo)' : 'var(--laranja)'}"><div><span class="lado">${e.lado}</span><h3 class="titulo">${e.nome}</h3><p class="fala"><b>${e.nota}</b>${e.texto}</p></div></article>`).join('');
}

/* ------------------------------------------------------------------ perfis */
export class Baralho {
  private cartas: HTMLButtonElement[]; private i = -1; private dadas = -1;
  constructor(private rol: Rolagem, private som: Som) {
    const b = $('#baralho');
    b.innerHTML = PERFIS.map((p, i) => `<button type="button" role="tab" id="carta-${i}" aria-controls="perfil-ficha" class="carta" style="--c:${FUNCOES[p.funcao].cor};--g:${[-1.6, .9, -.6, 1.4, -1, 1.2, -1.3, .7, -.8, 1.7][i]}deg">${icone(p.icone)}<strong>${p.nome}</strong><span>${p.estilo}</span></button>`).join('');
    this.cartas = $$<HTMLButtonElement>('.carta', b);
    this.cartas.forEach((c, i) => c.addEventListener('click', () => this.escolhe(i)));
    b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 5, ArrowUp: -5 }[e.key]; if (d) { e.preventDefault(); this.escolhe((this.i + d + 10) % 10); this.cartas[this.i].focus(); } });
    this.escolhe(0, true);
  }
  private escolhe(i: number, mudo = false) {
    if (i === this.i) return; this.i = i; const p = PERFIS[i], f = FUNCOES[p.funcao]; this.cartas.forEach((c, k) => { c.setAttribute('aria-selected', String(k === i)); c.tabIndex = k === i ? 0 : -1; }); if (!mudo) this.som.toca('carta');
    $('#perfil-ficha').setAttribute('aria-labelledby', `carta-${i}`);
    $('#perfil-ficha').innerHTML = `<div class="ficha-p troca" style="--c:${f.cor}"><header><h3>${p.nome}</h3><span>${f.nome}</span></header><p>${p.frase} Combina com ${p.armas}.</p>${p.truques.map(t => `<div class="truque">${icone(t.icone)}<h4>${t.nome}</h4><p>${t.texto} <b>Resposta:</b> ${t.resposta.charAt(0).toLowerCase() + t.resposta.slice(1)}</p></div>`).join('')}<p class="combo">${p.combo}</p></div>`;
  }
  passo() {
    const s = this.rol.de('perfis'); if (!s.perto) return; const k = calmo ? 1 : trecho((this.rol.x + this.rol.vw - s.x) / this.rol.vw, .35, .95) * .55 + s.p * .75; if (k === this.dadas) return; this.dadas = k;
    this.cartas.forEach((c, i) => c.style.setProperty('--t', elastica(trecho(k, i * .055, i * .055 + .4), .8).toFixed(4)));
  }
}

/* ------------------------------------------------------------------ arsenal */
const cad = (a: Arma) => a.id === 'Rascunho' ? ['Rajada', '3 <small>tiros</small>'] : ['Cadência', `${num(1 / a.cadencia, 1)} <small>por s</small>`];
const dano = (a: Arma, v: number) => a.chumbos ? `${a.chumbos} × ${v}` : num(v);
export class FichaArma {
  private i = -1; private bts: HTMLButtonElement[]; private marcas: HTMLElement[] = [];
  constructor(rol: Rolagem, private som: Som) {
    $('#arma-lista').innerHTML = ARMAS.map(a => `<button type="button" aria-pressed="false">${a.nome}</button>`).join(''); this.bts = $$<HTMLButtonElement>('#arma-lista button');
    this.bts.forEach((b, i) => b.addEventListener('click', () => rol.vai('arsenal', (i + .56) / ARMAS.length, Math.abs(i - this.i) > 2)));
  }
  passo(i: number, m: Marca[]) {
    if (i !== this.i) {
      this.i = i; const a = ARMAS[i], [cr, cv] = cad(a); this.bts.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); const lista = this.bts[i].parentElement!; if (lista.scrollWidth > lista.clientWidth) lista.scrollTo({ left: this.bts[i].offsetLeft - lista.clientWidth / 2 + 40, behavior: 'smooth' }); this.som.toca('carta', .9);
      $('#arma-ficha').innerHTML = `<div class="troca"><span class="tipo">${a.tipo}</span></div><div class="troca troca-2"><h3 class="titulo">${a.nome}</h3></div><p class="fala troca troca-2">${a.nota}</p><dl class="numeros troca troca-3"><div><dt>No corpo</dt><dd>${dano(a, a.corpo)}</dd></div><div><dt>Na cabeça</dt><dd>${dano(a, a.cabeca)}</dd></div><div><dt>Carregador</dt><dd>${a.pente}</dd></div><div><dt>${cr}</dt><dd>${cv}</dd></div><div><dt>Corrida</dt><dd>${num(corrida(a), 1)} <small>m/s</small></dd></div><div><dt>Preço</dt><dd>${a.preco ? `$ ${num(a.preco)}` : 'Grátis'}</dd></div></dl>`;
      $('#arma-ficha').style.setProperty('--c', CLASSES[a.classe].cor);
    }
    const el = $('#arma-marcas'); while (this.marcas.length < m.length) { const d = document.createElement('div'); d.innerHTML = '<span></span>'; el.append(d); this.marcas.push(d); }
    this.marcas.forEach((d, k) => { const x = m[k]; d.style.opacity = x ? String(x.k) : '0'; if (!x) return; d.className = `marca ${x.baixo ? 'baixo' : 'cima'}${m.some((o, j) => j < k && o.baixo === x.baixo && Math.abs(o.x - x.x) < 110) ? ' longe' : ''}`; if (d.firstElementChild!.textContent !== x.texto) d.firstElementChild!.textContent = x.texto; d.style.transform = `translate3d(${x.x.toFixed(1)}px,${x.y.toFixed(1)}px,0) scaleY(${(.3 + x.k * .7).toFixed(3)})`; });
  }
}

/* ------------------------------------------------------------------ mapas */
export class FichaMapa {
  private i = -1; private bts: HTMLButtonElement[]; private p: HTMLElement[] = [];
  constructor(rol: Rolagem, private som: Som) {
    $('#mapa-lista').innerHTML = MAPAS.map(m => `<button type="button" aria-pressed="false">${m.nome}</button>`).join(''); this.bts = $$<HTMLButtonElement>('#mapa-lista button'); this.bts.forEach((b, i) => b.addEventListener('click', () => rol.vai('mapas', (i + .6) / MAPAS.length, Math.abs(i - this.i) > 1)));
  }
  passo(i: number, pts: Ponto[]) {
    if (i !== this.i) { this.i = i; const m = MAPAS[i]; this.bts.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); this.som.toca('abre');
      $('#mapa-ficha').innerHTML = `<div class="troca"><span class="tipo">Colagem ${m.formato}</span></div><div class="troca troca-2"><h3 class="titulo">${m.nome}</h3></div><p class="fala troca troca-2">${m.texto}</p><figure class="retrato troca troca-3"><img src="${arq(`img/mapa-${m.id}.webp`)}" alt="Captura do mapa ${m.nome} dentro do jogo" width="1160" height="720"><figcaption>${m.jogada}</figcaption></figure>`; }
    const el = $('#mapa-pontos'); while (this.p.length < pts.length) { const d = document.createElement('div'); d.innerHTML = '<span></span>'; el.append(d); this.p.push(d); }
    this.p.forEach((d, k) => { const x = pts[k]; d.style.opacity = x ? String(x.k) : '0'; if (!x) return; d.className = `ponto ${x.tipo}`; if (d.firstElementChild!.textContent !== x.texto) d.firstElementChild!.textContent = x.texto; d.style.transform = `translate3d(${x.x.toFixed(1)}px,${(x.y - (1 - x.k) * 40).toFixed(1)}px,0)`; });
  }
}

/* ------------------------------------------------------------------ futuro */
export class Rascunho {
  private li: HTMLElement[]; private tr: SVGPathElement[] = []; private comp: number[] = [];
  constructor(private rol: Rolagem) {
    const P = [[.5, .14, -2], [.84, .47, 1.6], [1.14, .13, -1.2], [1.47, .46, 2], [1.79, .14, -1.8], [2.1, .45, 1.3]], pe = [1.02, 1.6, 2.2, 2.78, 3.36, 3.9];
    $('#futuro-lista').innerHTML = FUTURO.map((f, i) => `<li style="--x:${P[i][0]};--y:${P[i][1]};--g:${P[i][2]}deg;--xp:${pe[i]}"><span class="estado${f.estado === 'Em construção' ? ' obra' : ''}">${f.estado}</span><h3>${f.nome}</h3><p>${f.texto}</p></li>`).join(''); this.li = $$('#futuro-lista li');
  }
  /** Um risco de lápis só, que passa por todos os cartões. */
  arruma() {
    const s = this.rol.de('futuro'), h = this.rol.vh, svg = $('#futuro-traco'); svg.setAttribute('viewBox', `0 0 ${s.w} ${h}`);
    const pts = this.li.map(l => [l.offsetLeft + l.offsetWidth / 2, l.offsetTop + l.offsetHeight / 2]); let d = `M ${-this.rol.vw * .02} ${h * .72} C ${s.w * .08} ${h * .9}, ${pts[0][0] - this.rol.vw * .2} ${h * .75}, ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], m = (b[0] - a[0]) * .6, r = h * .07, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; d += i % 2 ? ` S ${b[0] - m} ${b[1]}, ${b[0]} ${b[1]}` : ` C ${a[0] + m} ${a[1] + r}, ${mx + r} ${my + r}, ${mx} ${my} S ${b[0] - m} ${b[1] - r}, ${b[0]} ${b[1]}`; }
    d += ` S ${s.w * .98} ${h * .3}, ${s.w * 1.02} ${h * .5}`; svg.innerHTML = `<path d="${d}"/><path class="sombra-l" transform="translate(3 4)" d="${d}"/>`; this.tr = [...svg.querySelectorAll('path')]; this.comp = this.tr.map(p => { const c = p.getTotalLength(); p.style.strokeDasharray = `${c}`; return c; });
  }
  passo() {
    const s = this.rol.de('futuro'); if (!s.perto) return; const frente = this.rol.x + this.rol.vw * .82 - s.x, k = calmo ? 1 : trecho(frente, 0, s.w); this.tr.forEach((p, i) => { p.style.strokeDashoffset = `${(this.comp[i] * (1 - k)).toFixed(1)}`; });
    for (const l of this.li) l.style.setProperty('--t', (calmo ? 1 : elastica(trecho(frente - l.offsetLeft, 0, this.rol.vw * .22), 1.2)).toFixed(3));
  }
}

export function chave() {
  const { link, aviso } = CONFIG.alpha; if (!link) return;
  const passos = [['Entre no Discord', 'O servidor é aberto. Dá para conversar e achar time antes de ter a chave.'], ['Faça o pedido', 'Cinco perguntas rápidas: seu PC, seus horários e com quem você joga.'], ['Receba a chave', 'Ela chega por lá e libera o jogo no itch.io.']];
  const ol = document.createElement('ol'); ol.id = 'chave-passos'; ol.innerHTML = passos.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join(''); $('#chave-acoes').before(ol);
  if (aviso) ol.before(Object.assign(document.createElement('p'), { className: 'dica', textContent: aviso }));
  $('#chave-acoes').append(Object.assign(document.createElement('a'), { href: link, textContent: 'Pedir uma chave', className: 'botao', target: '_blank', rel: 'noopener' }));
  $('#som').before(Object.assign(document.createElement('a'), { href: '#chave', id: 'topo-chave', textContent: 'Pedir uma chave' })); $('#topo-chave').dataset.vai = 'chave'; document.body.classList.add('com-chave');
}
