import { defineConfig } from 'vite';

export default defineConfig({
  base:'./', // caminhos relativos: funciona em subpasta, como no GitHub Pages
  build:{ chunkSizeWarningLimit:900 }
});
