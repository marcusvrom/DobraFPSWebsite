import { arq, CONFIG } from '../config';
import { $ } from '../nucleo/util';

/** Player do trailer: duas folhas fecham a cena e abrem no vídeo. Nada é baixado antes do clique. */
export function trailer(aoMudar: (aberto: boolean) => void) {
  const bt = $<HTMLButtonElement>('#trailer-toca'), cx = $<HTMLDialogElement>('#cinema'), palco = $('#cinema-tela'); const { arquivo, youtube } = CONFIG.trailer;
  if (!arquivo && !youtube) { bt.remove(); return; }
  $('#t-trailer').innerHTML = 'Um minuto<br>de papel.'; bt.hidden = false;
  const outro = Object.assign(document.createElement('button'), { type: 'button', className: CONFIG.alpha.link ? 'botao claro' : 'botao', textContent: 'Ver o trailer' }); $('#chave-acoes').prepend(outro);
  for (const b of [bt, outro]) b.addEventListener('click', () => {
    if (youtube) { const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtube)}?autoplay=1&rel=0&playsinline=1`; f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = 'Trailer de DOBRA'; f.referrerPolicy = 'strict-origin-when-cross-origin'; palco.replaceChildren(f); }
    else { const v = Object.assign(document.createElement('video'), { src: arq(arquivo), controls: true, playsInline: true, autoplay: true }); v.addEventListener('ended', () => cx.close()); palco.replaceChildren(v); void v.play().catch(() => {}); }
    cx.showModal(); aoMudar(true);
  });
  $('#cinema-fecha').addEventListener('click', () => cx.close()); cx.addEventListener('click', e => { if (e.target === cx) cx.close(); });
  cx.addEventListener('close', () => { palco.replaceChildren(); aoMudar(false); });
}
