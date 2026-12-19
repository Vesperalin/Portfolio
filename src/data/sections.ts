import type { Text } from '../i18n/ui';

/** Page sections in order. `nav` is the short label in the menu, `title` the heading. */
export const sections: { id: string; nav: Text; title: Text }[] = [
  {
    id: 'projects',
    nav: { en: 'Projects', pl: 'Projekty' },
    title: { en: 'Projects', pl: 'Projekty' },
  },
  {
    id: 'tech',
    nav: { en: 'Tech', pl: 'Technologie' },
    title: { en: 'Tech I work with', pl: 'Z czym pracuję' },
  },
  {
    id: 'how',
    nav: { en: 'How I work', pl: 'Jak pracuję' },
    title: { en: 'How I work with AI', pl: 'Jak pracuję z AI' },
  },
  {
    id: 'experience',
    nav: { en: 'Experience', pl: 'Doświadczenie' },
    title: { en: 'Experience', pl: 'Doświadczenie' },
  },
  { id: 'about', nav: { en: 'About', pl: 'O mnie' }, title: { en: 'About', pl: 'O mnie' } },
  {
    id: 'contact',
    nav: { en: 'Contact', pl: 'Kontakt' },
    title: { en: 'Write to me', pl: 'Napisz do mnie' },
  },
];
