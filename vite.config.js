import { defineConfig } from 'vite';
import { resolve } from 'path';
import articles from './content/blog/articles.json';

export default defineConfig({
  root: '.',
  server: {
    port: 5173,
    open: false,
    host: true
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        sobre: resolve(import.meta.dirname, 'sobre/index.html'),
        padarias: resolve(import.meta.dirname, 'padarias/index.html'),
        padariasModelo: resolve(import.meta.dirname, 'padarias/modelo/index.html'),
        roteiros: resolve(import.meta.dirname, 'roteiros/index.html'),
        roteirosPadariasPorBairro: resolve(import.meta.dirname, 'roteiros/padarias-em-curitiba-por-bairro/index.html'),
        roteirosCroissant: resolve(import.meta.dirname, 'roteiros/onde-comer-croissant-em-curitiba/index.html'),
        roteirosStollen: resolve(import.meta.dirname, 'roteiros/onde-comprar-stollen-em-curitiba/index.html'),
        roteirosSonho: resolve(import.meta.dirname, 'roteiros/onde-comer-sonho-em-curitiba/index.html'),
        roteirosGuiaPadarias: resolve(import.meta.dirname, 'roteiros/guia-padarias-curitiba-por-bairro/index.html'),
        roteirosModelo: resolve(import.meta.dirname, 'roteiros/modelo/index.html'),
        blog: resolve(import.meta.dirname, 'blog/index.html'),
        blogArtigo: resolve(import.meta.dirname, 'blog/o-curitipao-continua/index.html'),
        ...Object.fromEntries(
          articles
            .filter(a => !a.publish_at || new Date(a.publish_at).getTime() <= (process.env.BUILD_TIME ? new Date(process.env.BUILD_TIME) : new Date()).getTime())
            .map(({ slug_suggested }) => [
              slug_suggested.split('/')[2],
              resolve(import.meta.dirname, '.' + slug_suggested, 'index.html')
            ])
        ),
        festival: resolve(import.meta.dirname, 'festival/index.html'),
        festival2026: resolve(import.meta.dirname, 'festival/2026/index.html'),
        imprensa: resolve(import.meta.dirname, 'imprensa/index.html'),
        contato: resolve(import.meta.dirname, 'contato/index.html'),
        solucoesDigitais: resolve(import.meta.dirname, 'solucoes-digitais/index.html'),
        privacidade: resolve(import.meta.dirname, 'privacidade/index.html'),
        notFound: resolve(import.meta.dirname, '404.html')
      }
    }
  }
});
