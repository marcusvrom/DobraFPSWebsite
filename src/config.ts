/** Único lugar para mudar links e versão. Botão sem endereço não aparece. */
export const CONFIG = {
  /** Página onde a pessoa pede ou ativa a chave. Vazio: o final mostra só o aviso do alpha. */
  linkAlpha: '',
  linkComunidade: '',
  linkTrailer: '',
} as const;

/** Caminho de um arquivo de public/, válido também quando o site mora numa subpasta. */
export const arq = (p: string) => new URL(`${import.meta.env.BASE_URL}${p}`, document.baseURI).href;
