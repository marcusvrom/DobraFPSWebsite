import type { Rolagem } from '../nucleo/rolagem';
import { $, elastica, mix, trava } from '../nucleo/util';
import type { Som } from './som';

type Fase = 'livre' | 'colando' | 'armado' | 'tirando' | 'ataque' | 'defesa';
/** Tempos do jogo: 1,5 s para colar, 2 s para arrancar, 30 s de contagem. */
const COLAR = 1.5, TIRAR = 2, TEMPO = 30;

/** A regra principal do jogo em miniatura: segurar para colar, segurar para arrancar. */
export class Colagem {
  private fase: Fase = 'livre'; private k = 0; private resta = TEMPO; private bipe = 0; private segura = false; private fim = 0; private el = $('#colagem');
  private anel!: SVGCircleElement; private ades!: SVGGElement; private rel!: SVGTextElement; private fala!: HTMLElement; private bt!: HTMLButtonElement; private aba!: SVGPathElement; private texto = '';
  constructor(private rol: Rolagem, private som: Som, private estoura: (x: number, y: number, n: number) => void) {
    const estrela = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2, r = i % 2 ? 128 : 160 + ((i * 37) % 22); return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; }).join(' ');
    this.el.innerHTML = `<button type="button" class="placa" data-pega aria-describedby="cola-fala" aria-label="Segure para colar o adesivo no painel A">
      <svg viewBox="-220 -220 440 440" aria-hidden="true"><g><path d="M-196-188 190-198 199 182-190 197Z" fill="#fdf3e0"/><path d="M-178-172 174-180 182 166-174 178Z" fill="#131226"/><path d="M-178-172 0-176-4 172-174 178Z" fill="#1f1c42"/>
        <text x="0" y="62" text-anchor="middle" font-family="Dobra Recorte" font-size="190" fill="none" stroke="#fdf3e0" stroke-width="3" stroke-dasharray="9 8" opacity=".55">A</text></g>
        <circle r="205" fill="none" stroke="#131226" stroke-width="20"/><circle id="cola-anel" r="205" fill="none" stroke="#f2ff3d" stroke-width="13" stroke-dasharray="1288" stroke-dashoffset="1288" transform="rotate(-90)"/>
        <g class="adesivo" id="cola-ades"><polygon points="${estrela}" fill="#fdf3e0" transform="scale(1.09)"/><polygon points="${estrela}" fill="#ff4f8b"/><circle r="108" fill="#131226"/><g id="cola-logo"><path d="M0-82 58-4 0 82-58-4Z M0-38-26-4 0 36 26-4Z" fill="#fdf3e0" fill-rule="evenodd"/><path d="M-58-4 0 82 0 36-26-4Z" fill="#33dbcc"/><path d="M58-4 0 82 0 36 26-4Z" fill="#ff753d"/></g><path id="cola-aba" d="" fill="#ecdcb9" stroke="#131226" stroke-width="3"/></g>
        <text class="relogio" y="32" id="cola-rel"></text></svg></button><p class="cola-fala" id="cola-fala" aria-live="polite"></p>`;
    this.bt = $('.placa', this.el) as HTMLButtonElement; this.anel = this.el.querySelector('#cola-anel')!; this.ades = this.el.querySelector('#cola-ades')!; this.rel = this.el.querySelector('#cola-rel')!; this.aba = this.el.querySelector('#cola-aba')!; this.fala = $('#cola-fala', this.el);
    const pega = (e: Event) => { e.preventDefault(); if (this.fase === 'ataque' || this.fase === 'defesa') { if (this.fim > .7) this.zera(); return; } this.segura = true; this.som.toca('fita'); }, larga = () => { this.segura = false; };
    this.bt.addEventListener('pointerdown', e => { this.bt.setPointerCapture(e.pointerId); this.bt.focus({ preventScroll: true }); pega(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) this.bt.addEventListener(n, larga);
    this.bt.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e') && !e.repeat) pega(e); else if (e.key === ' ') e.preventDefault(); }); this.bt.addEventListener('keyup', larga); this.bt.addEventListener('contextmenu', e => e.preventDefault()); this.pinta();
  }
  private zera() { this.fase = 'livre'; this.k = 0; this.resta = TEMPO; this.segura = false; this.fim = 0; this.pinta(); }
  private diz(t: string) { if (t !== this.texto) { this.texto = t; this.fala.textContent = t; } }
  private papel(n: number) { const r = this.bt.getBoundingClientRect(); this.estoura(r.left + r.width / 2, r.top + r.height / 2, n); }
  passo(dt: number) {
    if (!this.rol.de('modos').perto) return;
    const f = this.fase;
    if (f === 'livre' && this.segura) this.fase = 'colando'; else if (f === 'armado' && this.segura) { this.fase = 'tirando'; this.k = 0; }
    if (this.fase === 'colando') { if (!this.segura) { this.fase = 'livre'; this.k = 0; } else if ((this.k += dt / COLAR) >= 1) { this.fase = 'armado'; this.k = 0; this.segura = false; this.som.toca('carimbo'); this.som.toca('ativa'); this.papel(34); } }
    if (this.fase === 'armado' || this.fase === 'tirando') {
      this.resta -= dt; if ((this.bipe -= dt) <= 0) { this.bipe = mix(.19, .88, trava(this.resta / TEMPO)); this.som.bipe(this.resta < 8); }
      if (this.fase === 'tirando') { if (!this.segura) { this.fase = 'armado'; this.k = 0; } else if ((this.k += dt / TIRAR) >= 1) { this.fase = 'defesa'; this.som.toca('fecha'); this.papel(26); } }
      if (this.resta <= 0 && this.fase !== 'defesa') { this.fase = 'ataque'; this.resta = 0; this.som.toca('colado'); this.som.toca('tiro', .5); this.papel(90); }
    }
    if (this.fase === 'ataque' || this.fase === 'defesa') this.fim += dt; if (f !== 'livre' || this.fase !== 'livre') this.pinta();
  }
  private pinta() {
    const { fase, k } = this; this.anel.style.strokeDashoffset = `${1288 * (1 - (fase === 'colando' || fase === 'tirando' ? k : fase === 'armado' ? this.resta / TEMPO : 0))}`; this.anel.style.stroke = fase === 'tirando' ? '#33dbcc' : fase === 'armado' ? '#ff753d' : '#f2ff3d';
    // Colando, o adesivo desce torto e assenta. Arrancando, a ponta levanta e ele roda.
    const s = fase === 'livre' ? .5 : fase === 'colando' ? mix(1.5, 1, elastica(k, 1)) : fase === 'tirando' ? 1 + k * .12 : fase === 'defesa' ? Math.max(0, 1.12 - this.fim * 2.5) : fase === 'ataque' ? 1 + Math.sin(this.fim * 9) * .06 : 1 + (this.bipe > .1 ? 0 : .035);
    const g = fase === 'livre' ? -24 : fase === 'colando' ? mix(-24, -5, k) : fase === 'tirando' ? -5 + k * 26 : fase === 'defesa' ? 21 + this.fim * 200 : -5; this.ades.style.transform = `translate(${fase === 'livre' ? 128 : 0}px,${fase === 'livre' ? 128 : fase === 'tirando' ? -k * 26 : fase === 'defesa' ? this.fim * 300 : 0}px) rotate(${g}deg) scale(${s})`; this.ades.style.opacity = fase === 'defesa' && this.fim > .45 ? '0' : '1';
    const a = fase === 'tirando' ? k * 150 : fase === 'colando' ? (1 - k) * 90 : 0; this.aba.setAttribute('d', a > 4 ? `M${170 - a} 178 L178 ${170 - a} L${150 - a * .75} ${150 - a * .75}Z` : ''); this.rel.textContent = fase === 'armado' || fase === 'tirando' ? this.resta.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : ''; (this.el.querySelector('#cola-logo') as SVGGElement).style.opacity = this.rel.textContent ? '0' : '1';
    this.diz({ livre: 'Segure o painel para colar.', colando: 'Colando. Não solte.', armado: 'Colado. Agora defenda: segure para arrancar.', tirando: 'Arrancando.', ataque: 'O tempo acabou. Rodada do ataque.', defesa: 'Arrancado. Rodada da defesa.' }[fase] + (fase === 'ataque' || fase === 'defesa' ? ' Toque para repetir.' : ''));
    this.bt.setAttribute('aria-label', fase === 'armado' || fase === 'tirando' ? 'Segure para arrancar o adesivo' : fase === 'ataque' || fase === 'defesa' ? 'Repetir' : 'Segure para colar o adesivo no painel A');
  }
}
