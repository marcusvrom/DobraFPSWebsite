import './estilo.css';
import { Abertura } from './cena/abertura';
import { Adesivo } from './cena/adesivo';
import { Arsenal } from './cena/arsenal';
import { Avioes } from './cena/avioes';
import { Elenco } from './cena/elenco';
import { Fecho } from './cena/fecho';
import { Fotos } from './cena/fotos';
import { Laminas } from './cena/laminas';
import { Mapas } from './cena/mapas';
import { Parede } from './cena/parede';
import { Beirada, Recortes } from './cena/recortes';
import { Telao } from './cena/telao';
import { Trajes } from './cena/trajes';
import { arq } from './config';
import { ARMAS, CANAIS, INSTALAR, LAMINAS, MAPAS, TRAJES } from './dados';
import { cargas, Palco, textura, type Cena } from './nucleo/palco';
import { Rolagem } from './nucleo/rolagem';
import { $, calmo, toque, trava, trecho } from './nucleo/util';
import { Colagem } from './ui/colagem';
import { Baralho, chave, detalhes, elenco, FichaArma, FichaLamina, FichaMapa, FichaTraje, Mural, Rascunho } from './ui/fichas';
import { Instalar } from './ui/instalar';
import { Notas } from './ui/notas';
import { Regua } from './ui/regua';
import { Som } from './ui/som';
import { trailer } from './ui/trailer';

const raiz = document.documentElement, ancora = location.hash.slice(1); // lida já: a régua reescreve o endereço
raiz.style.setProperty('--icones', `url(${arq('img/icones.webp')})`); raiz.style.setProperty('--emblema', `url(${arq('img/emblema.webp')})`);
const medida = document.createElement('div'); medida.setAttribute('aria-hidden', 'true'); document.body.append(medida);

elenco(); detalhes(); chave();
const rol = new Rolagem($('#trilho'), medida), som = new Som(), regua = new Regua(rol);
let palco: Palco | null = null, parede: Parede, recortes: Recortes, adesivo: Adesivo, arsenal: Arsenal | null = null, mapas: Mapas | null = null, trajes: Trajes | null = null, laminas: Laminas | null = null, abertura: Abertura;
let telao: Telao | null = null; trailer(a => { som.pausa(a); if (telao) telao.ocupado = a; }); const btTrailer = document.querySelector<HTMLElement>('#trailer-toca');
const baralho = new Baralho(rol, som), fArma = new FichaArma(rol, som), fMapa = new FichaMapa(rol, som), rascunho = new Rascunho(rol);
const fTraje = new FichaTraje(rol, som, j => trajes?.troca(j)), fLamina = new FichaLamina(rol, som, () => laminas), mural = new Mural(rol, som), instalar = new Instalar(rol, som);
const notas = new Notas(som, () => { const em = document.body.dataset.em; try { history.replaceState(null, '', em && em !== 'capa' ? `#${em}` : location.pathname + location.search); } catch { /* moldura sem histórico */ } });

/** Tela (px) para o mundo, num plano z. */
const noMundo = (x: number, y: number, z: number) => { const q = palco!.q, k = (18.66 - z) / 18.66; return { x: rol.x * q.u + q.w / 2 + (x - rol.vw / 2) * q.u * k, y: (rol.vh / 2 - y) * q.u * k }; };
const colagem = new Colagem(rol, som, (x, y, n) => { if (palco) { const p = noMundo(x, y, 1); recortes.estoura(p.x, p.y, 1, n, 8); } });

rol.aoTocar = (x, y) => {
  if (!palco || document.body.classList.contains('carregando') || rol.de('capa').p < .7 || document.querySelector('dialog[open]')) return; const p = noMundo(x, y, -9); parede.atira(p.x, p.y); const c = noMundo(x, y, -6); recortes.estoura(c.x, c.y, -6, 14, 5); som.toca('tiro'); som.toca('furo'); $('#dica-tiro').textContent = 'Viu? É papel.';
};
for (const [id, alvo] of [['#arsenal-pega', () => arsenal], ['#mapas-pega', () => mapas], ['#laminas-pega', () => laminas]] as const) {
  const el = $(id); let x0: number | null = null; el.addEventListener('pointerdown', e => { x0 = e.clientX; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', e => { if (x0 === null) return; alvo()?.gira((e.clientX - x0) * .009); x0 = e.clientX; }); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { x0 = null; });
}
if (toque) $('#capa-como').textContent = 'Deslize para cima ou para o lado';

function arruma() { rol.mede(); regua.arruma(); rascunho.arruma(); palco?.arruma(); adesivo?.arruma(); }

let antes = 0;
function quadro(agora: number) {
  requestAnimationFrame(quadro); const dt = Math.min((agora - antes) / 1000, .25); antes = agora; if (document.hidden) return; passo(dt);
}
function passo(dt: number) {
  rol.passo(dt); regua.passo(); baralho.passo(); rascunho.passo(); colagem.passo(dt);
  const c = rol.de('capa').p, f = $('#capa-frase'), k = calmo ? trecho(c, .4, .6) : trecho(c, .6, .82); f.style.opacity = String(k); f.style.transform = `perspective(900px) translateZ(${(k - 1) * 700}px)`; f.style.visibility = k ? '' : 'hidden'; const d = $('#capa-dica'); d.style.opacity = String(1 - trecho(c, .01, .07)); d.style.visibility = c < .07 ? '' : 'hidden';
  const ch = rol.de('chave').p, t = $('#chave-texto'), a = trecho(ch, .55, .82); t.style.opacity = String(a); t.style.transform = `translateY(${(1 - a) * 60}px)`; t.style.visibility = a ? '' : 'hidden';
  const tr = rol.de('trailer'); if (btTrailer?.isConnected && tr.perto) { const v = calmo ? 1 : trecho(tr.p, .3, .55); btTrailer.style.setProperty('--t', String(v)); btTrailer.style.visibility = v ? '' : 'hidden'; }
  const s = rol.de('arsenal'); if (adesivo) adesivo.ligado = s.perto || rol.de('laminas').perto;
  palco?.quadro(dt);
  fArma.passo(arsenal ? arsenal.indice : trava(Math.floor(s.p * ARMAS.length), 0, ARMAS.length - 1), arsenal?.raiz.visible ? arsenal.marcas : []);
  const passoDe = (id: string, n: number) => trava(Math.floor(rol.de(id).p * n), 0, n - 1);
  fTraje.passo(trajes ? trajes.indice : passoDe('trajes', TRAJES.length), trajes?.raiz.visible ? trajes : null); fLamina.passo(passoDe('laminas', LAMINAS.length)); mural.passo(passoDe('discord', CANAIS.length)); instalar.passo(passoDe('instalar', INSTALAR.length));
  const m = rol.de('mapas'); fMapa.passo(mapas ? mapas.indice : trava(Math.floor(m.p * MAPAS.length), 0, MAPAS.length - 1), mapas?.raiz.visible ? mapas.pontos : []);
}

function temGL() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } }

async function comeca() {
  await Promise.race([document.fonts.load('40px "Dobra Recorte"'), new Promise(r => setTimeout(r, 2500))]);
  if (temGL()) {
    const n = $('#carga-n'); let primeira = true; cargas.onProgress = (_, a, b) => { if (primeira) n.textContent = String(Math.round((a / Math.max(b, 6)) * 100)); };
    palco = new Palco($<HTMLCanvasElement>('#tela'), rol); palco.batida = () => som.pulso();
    parede = new Parede(await textura('fibra', { repete: true })); recortes = new Recortes(); abertura = new Abertura(); adesivo = new Adesivo(palco); palco.depois.push(q => adesivo.desenha(q));
    palco.poe(parede as Cena, abertura, recortes, new Beirada()); await abertura.carrega(); primeira = false; arruma();
    // Compila antes de abrir a cortina, para o primeiro movimento não engasgar.
    palco.gl.compile(palco.cena, palco.camera); passo(0); abertura.comeca(palco.q.t + .25);
    // O resto chega em segundo plano, na ordem da tira.
    void (async () => {
      const p = palco!; for (const cria of [() => (telao = new Telao()), () => new Fotos(), () => new Elenco(), () => (arsenal = new Arsenal(parede)), () => (mapas = new Mapas(parede, p.gl)), () => (trajes = new Trajes(parede)), () => (laminas = new Laminas()), () => new Avioes(), () => new Fecho()]) {
        const c: Cena = cria(); c.raiz.visible = false; p.poe(c); c.arruma(p.q); try { await c.carrega?.(); } catch (e) { console.warn('Cena não carregou', c.secao, e); } c.arruma(p.q); const v = c.raiz.visible; c.raiz.visible = true; await p.gl.compileAsync(c.raiz, p.camera, p.cena); c.raiz.visible = v;
      }
      document.body.dataset.pronto = '1';
    })();
  } else { document.body.classList.add('sem-gl'); arruma(); }
  document.body.classList.remove('carregando');
  if (rol.secoes.some(s => s.id === ancora)) rol.salta(ancora); else notas.doEndereco(ancora);
  let espera = 0; addEventListener('resize', () => { clearTimeout(espera); espera = window.setTimeout(arruma, 120); });
  if (new URLSearchParams(location.search).has('teste')) Object.assign(window, { __dobra: { rol, passo, vai: (id: string, p = 0) => { rol.vai(id, p, true); }, get palco() { return palco; } } });
  else requestAnimationFrame(t => { antes = t; quadro(t); });
}
void comeca();
