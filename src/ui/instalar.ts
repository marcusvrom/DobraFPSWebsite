import { arq } from '../config';
import { INSTALAR } from '../dados';
import type { Rolagem } from '../nucleo/rolagem';
import { $, $$ } from '../nucleo/util';
import type { Som } from './som';

const capa = () => `<img src="${arq('img/capa.webp')}" alt="" width="1600" height="1270" loading="lazy">`;
/** Desenhos, não capturas: mostram onde olhar sem envelhecer a cada versão do site ou do app. O botão passa para o próximo passo; só o de baixar o app é um link de verdade. */
const TELAS: [string, () => string, string][] = [
  ['O link da sua chave', () => `<div class="t-chave">${capa()}<div><b>DOBRA</b><p>Este jogo pode entrar na sua conta.</p><button type="button" class="botao">Vincular à minha conta</button></div></div>`, 'navegador'],
  ['itch.io/app', () => `<div class="t-baixa"><svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 6 114 60 60 114 6 60Z" fill="var(--petroleo)"/><path d="M60 6 114 60H60Z" fill="#fff" opacity=".35"/><path class="desce" d="M50 34h20v26h16L60 88 34 60h16Z" fill="var(--tinta)"/></svg><a class="botao" href="https://itch.io/app" target="_blank" rel="noopener">Baixar o app</a><p>Depois, dois cliques no instalador.</p></div>`, 'navegador'],
  ['App do itch.io', () => `<div class="t-conta"><div class="metade a"><small>Conta da chave</small><b>você</b></div><div class="metade b"><small>Conta do app</small><b>você</b></div><button type="button" class="botao">Entrar</button></div>`, 'app'],
  ['App do itch.io', () => `${menu}<div class="t-lista"><h4>Itens possuídos</h4><div class="t-jogo">${capa()}<b>DOBRA</b><button type="button" class="botao">Instalar</button></div><i></i><i></i></div>`, 'app'],
  ['App do itch.io', () => `${menu}<div class="t-lista"><h4>DOBRA</h4><div class="t-jogo grande"><img src="${arq('img/cena-esquadra.webp')}" alt="" width="1280" height="720" loading="lazy"><div class="t-barra"><span class="b1">Versão nova encontrada</span><span class="b2">Atualizado</span><i></i></div><button type="button" class="botao">Iniciar</button></div></div>`, 'app'],
];
const menu = '<ul class="t-menu"><li>Explorar</li><li class="aqui">Biblioteca</li><li>Coleções</li></ul>';

/** Tutorial de instalação. A lista é o conteúdo; a janela ao lado acompanha a rolagem e também responde a clique. */
export class Instalar {
  private i = -1; private li: HTMLElement[]; private bts: HTMLButtonElement[];
  constructor(private rol: Rolagem, private som: Som) {
    $('#inst-passos').innerHTML = INSTALAR.map((p, i) => `<li><h3><button type="button" aria-controls="passo-${i}"><span>${i + 1}</span>${p.nome}</button></h3><div class="corpo" id="passo-${i}"><div data-nome="${p.nome}"><p>${p.texto}</p><p class="inst-nota">${p.nota}</p>${p.link ? `<a href="${p.link[1]}" target="_blank" rel="noopener">${p.link[0]}</a>` : ''}</div></div></li>`).join('');
    this.li = $$('#inst-passos > li'); this.bts = $$<HTMLButtonElement>('#inst-passos h3 button'); this.bts.forEach((b, i) => b.addEventListener('click', () => this.vai(i)));
    $('#inst-tela').addEventListener('click', e => { if ((e.target as HTMLElement).closest('button')) { som.toca('carimbo'); this.i < INSTALAR.length - 1 ? this.vai(this.i + 1) : rol.vai('chave'); } });
  }
  private vai(i: number) { this.rol.vai('instalar', (i + .5) / INSTALAR.length); }
  passo(i: number) {
    if (i === this.i) return; const indo = i >= this.i; this.i = i; this.som.toca('abre', 1 + i * .06);
    this.li.forEach((l, k) => { l.classList.toggle('feito', k < i); l.classList.toggle('aberto', k === i); this.bts[k].setAttribute('aria-expanded', String(k === i)); if (k === i) this.bts[k].setAttribute('aria-current', 'step'); else this.bts[k].removeAttribute('aria-current'); $('.corpo', l).inert = k !== i; });
    $('#inst-emblema').dataset.k = String(i); const [titulo, corpo, tipo] = TELAS[i];
    $('#inst-tela').innerHTML = `<div class="folha ${tipo} ${indo ? 'vem' : 'volta'}"><header><i></i><i></i><i></i><span>${titulo}</span>${i === 1 ? '' : '<em>desenho</em>'}</header><div class="dentro">${corpo()}</div></div>`;
  }
}
