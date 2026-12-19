import type { Text } from '../i18n/ui';

export const sections = {
  projects: {
    nav: { en: 'Projects', pl: 'Projekty' },
    title: { en: 'Projects', pl: 'Projekty' },
  },
  tech: {
    nav: { en: 'Tech', pl: 'Technologie' },
    title: { en: 'Tech I work with', pl: 'Z czym pracuję' },
  },
  how: {
    nav: { en: 'How I work', pl: 'Jak pracuję' },
    title: { en: 'How I work with AI', pl: 'Jak pracuję z AI' },
  },
  experience: {
    nav: { en: 'Experience', pl: 'Doświadczenie' },
    title: { en: 'Experience', pl: 'Doświadczenie' },
  },
  about: {
    nav: { en: 'About', pl: 'O mnie' },
    title: { en: 'About', pl: 'O mnie' },
  },
  contact: {
    nav: { en: 'Contact', pl: 'Kontakt' },
    title: { en: "Let's work together", pl: 'Zróbmy coś razem' },
  },
} satisfies Record<string, { nav: Text; title: Text }>;
