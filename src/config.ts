/** Único lugar para mudar links e versão. Botão sem endereço não aparece. */
export const CONFIG = {
  /** Página onde a pessoa pede ou ativa a chave. Vazio: o final mostra só o aviso do alpha. */
  linkAlpha: '',
  linkComunidade: '',
  /**
   * Trailer. Preencha um dos dois; o do YouTube tem preferência.
   *   youtube: só o código, o que vem depois de watch?v=
   *   arquivo: caminho em public/, por exemplo 'video/trailer.mp4'
   * Vazio: a seção continua no ar com as capturas em silêncio, sem botão de tocar.
   */
  trailer: { youtube: '', arquivo: 'video/trailer.mp4' },
} as { linkAlpha: string; linkComunidade: string; trailer: { youtube: string; arquivo: string } };

/** Caminho de um arquivo de public/, válido também quando o site mora numa subpasta. */
export const arq = (p: string) => new URL(`${import.meta.env.BASE_URL}${p}`, document.baseURI).href;
