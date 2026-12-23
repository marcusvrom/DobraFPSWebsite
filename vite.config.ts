import { defineConfig } from 'vite';

// base relativa: o mesmo pacote serve na raiz de um domínio, numa subpasta do GitHub Pages ou num bucket S3.
export default defineConfig({
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
});
