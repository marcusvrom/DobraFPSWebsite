import { defineConfig } from 'vite';

// base relativa: o mesmo pacote serve na raiz de um domínio, numa subpasta do GitHub Pages ou num bucket S3.
// Endereço público, usado só na prévia das redes sociais. Com domínio próprio: SITE=https://dobra.gg/ npm run build
const SITE = process.env.SITE ?? 'https://marcusvrom.github.io/DobraFPSWebsite/';

export default defineConfig({
  plugins: [{ name: 'site', transformIndexHtml: { order: 'pre', handler: (h: string) => h.replaceAll('%SITE%', SITE) } }],
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
});
