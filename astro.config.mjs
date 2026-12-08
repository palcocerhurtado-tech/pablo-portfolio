// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Sitio estático en GitHub Pages con dominio propio (ver public/CNAME).
export default defineConfig({
  site: 'https://pablo.archonconsultancies.com',
  output: 'static',
  trailingSlash: 'always',
  build: {
    inlineStylesheets: 'auto',
  },
  // Los scripts deben compilarse para iOS 13 / Safari 13: sin esto, el operador ||= (Safari 14+)
  // impide que se ejecute el bundle de interacción (filtros de Trabajo, galería, diálogos) en iPhones antiguos.
  vite: {
    build: {
      target: ['safari13', 'ios13'],
    },
  },
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'es',
        locales: { es: 'es-ES', en: 'en-GB' },
      },
    }),
  ],
});
