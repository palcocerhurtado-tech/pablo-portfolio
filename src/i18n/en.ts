// Diccionario EN. PROVISIONAL: TODO revisar el inglés completo en la Fase 4.
// Glosario fijo del prompt: mantener Archon, Archon Atelier, EQCLYPSE, etc. sin traducir.
import type { Dict } from './es';

export const en: Dict = {
  lang: 'en',
  htmlLang: 'en-GB',
  localeTime: 'en-GB',
  // TODO(fase 4): revisar título y descripción en inglés.
  meta: {
    title: 'Pablo Alcocer Hurtado · Marketing, branding and AI',
    description:
      'Portfolio of Pablo Alcocer Hurtado, founder of Archon Consultancies. Brand strategy, marketing and applied artificial intelligence, from Zaragoza, Spain.',
  },
  brand: {
    name: 'PABLO ALCOCER',
    tag: 'MARKETING, BRANDING & AI',
  },
  a11y: {
    skip: 'Skip to content',
    home: 'Pablo Alcocer Hurtado, home',
    nav: 'Main navigation',
    lang: 'Language',
    menuOpen: 'Menu',
    menuClose: 'Close',
    pause: 'Pause motion',
    resume: 'Resume motion',
  },
  nav: {
    work: 'Work',
    workCount: '07',
    universe: 'Archon Universe',
    about: 'About me',
    certs: 'Certifications',
    contact: "Let's talk ↗",
  },
  intro: {
    label: 'Introduction',
    skip: 'Skip',
  },
  hero: {
    top: 'SELECTED PORTFOLIO — 2026',
    place: 'ZARAGOZA, SPAIN',
    eyebrow: 'CREATIVITY THAT TAKES SHAPE',
    // TODO(fase 4): titular EN provisional, proponer variante si hace falta.
    line1: 'Ideas with',
    line1em: 'character.',
    line2: 'Systems with',
    line2em: 'judgement.',
    lead: "I'm Pablo Alcocer. I connect research, branding, marketing and artificial intelligence to turn ideas into brands, systems and projects that can actually be carried out.",
    cta: 'Explore my work ↘',
    plus: '+ A creative eye. A systems mindset.',
    tags: 'STRATEGY / BRANDING / AUTOMATION / APPLIED AI',
    scroll: 'SCROLL TO DISCOVER ↓',
    figure: 'FIG. 01 / THE AUTHOR',
    portraitAlt: 'Pablo Alcocer Hurtado',
    stamp: 'ARCHON ATELIER',
    name: 'Pablo Alcocer Hurtado',
    role: 'FOUNDER · ARCHON',
  },
  ticker: ['STRATEGY', 'Design', 'ARTIFICIAL INTELLIGENCE', 'Character'],
};
