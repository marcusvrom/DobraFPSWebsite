/** Único lugar para mudar links e versão. Botão sem endereço não aparece. */
export const CONFIG = {
  /**
   * Discord e pedido de chave. link: convite que não expira e sem limite de usos.
   * Vazio: a seção do Discord diz que o servidor está em montagem, e somem o botão do topo e o passo a passo do final.
   * aviso: frase curta acima dos passos, para quando a leva encher. Ex.: 'Leva cheia. Os próximos pedidos entram na espera.'
   */
  alpha: { link: '', aviso: '' },
  /**
   * Trailer. Preencha um dos dois; o do YouTube tem preferência.
   *   youtube: só o código, o que vem depois de watch?v=
   *   arquivo: caminho em public/, por exemplo 'video/trailer.mp4'
   * Vazio: a seção continua no ar com as capturas em silêncio, sem botão de tocar.
   */
  trailer: { youtube: '', arquivo: 'video/trailer.mp4' },
} as { alpha: { link: string; aviso: string }; trailer: { youtube: string; arquivo: string } };

/** Caminho de um arquivo de public/, válido também quando o site mora numa subpasta. */
export const arq = (p: string) => new URL(`${import.meta.env.BASE_URL}${p}`, document.baseURI).href;
