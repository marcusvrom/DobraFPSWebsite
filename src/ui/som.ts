import { arq } from '../config';
import { $, trava } from '../nucleo/util';

/** Faixa do menu do jogo: Vinco Fresco, 90 BPM. */
const BPM = 90;
type Efeito = 'abre' | 'fecha' | 'carta' | 'carimbo' | 'furo' | 'tiro' | 'fita' | 'colado' | 'ativa';
const NIVEL: Record<Efeito, number> = { abre: .5, fecha: .45, carta: .35, carimbo: .55, furo: .5, tiro: .38, fita: .4, colado: .6, ativa: .32 };

/** Tudo começa mudo e só baixa depois do primeiro clique no botão. */
export class Som {
  ligado = false; private ctx?: AudioContext; private bufs = new Map<string, AudioBuffer>(); private musica?: HTMLAudioElement; private bt = $('#som');
  constructor() { this.bt.addEventListener('click', () => this.alterna()); document.addEventListener('visibilitychange', () => { if (this.ligado) document.hidden ? this.musica?.pause() : void this.musica?.play().catch(() => {}); }); }
  private async alterna() {
    this.ligado = !this.ligado; this.bt.setAttribute('aria-pressed', String(this.ligado)); $('#som-t').textContent = this.ligado ? 'Desligar o som' : 'Ligar o som';
    if (!this.ligado) { this.musica?.pause(); return; }
    this.musica ??= Object.assign(new Audio(arq('som/vinco-fresco.mp3')), { loop: true, volume: .42 }); void this.musica.play().catch(() => {});
    if (!this.ctx) { this.ctx = new AudioContext(); await Promise.all((Object.keys(NIVEL) as Efeito[]).map(async n => { try { this.bufs.set(n, await this.ctx!.decodeAudioData(await (await fetch(arq(`som/${n}.mp3`))).arrayBuffer())); } catch { /* sem efeito, sem drama */ } })); }
    void this.ctx.resume(); this.toca('abre');
  }
  toca(n: Efeito, tom = 1, ganho = 1) {
    const b = this.bufs.get(n); if (!this.ligado || !this.ctx || !b) return; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.playbackRate.value = tom * (.97 + Math.random() * .06); g.gain.value = NIVEL[n] * ganho; s.connect(g).connect(this.ctx.destination); s.start();
  }
  /** Silencia a trilha enquanto o trailer toca. */
  pausa(p: boolean) { if (!this.ligado) return; if (p) this.musica?.pause(); else void this.musica?.play().catch(() => {}); }
  /** Bipe curto do adesivo armado. */
  bipe(alto = false) { if (!this.ligado || !this.ctx) return; const o = this.ctx.createOscillator(), g = this.ctx.createGain(), t = this.ctx.currentTime; o.type = 'square'; o.frequency.value = alto ? 1180 : 880; g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0001, t + .09); o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + .1); }
  /** Pulso no tempo da música, 0..1. Zero com o som desligado. */
  pulso() { if (!this.ligado || !this.musica || this.musica.paused) return 0; const b = (this.musica.currentTime * BPM / 60) % 1; return Math.pow(trava(1 - b * 1.6), 2); }
}
