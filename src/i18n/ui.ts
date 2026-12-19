type Lang = 'en' | 'pl';

export const getLang = (locale: string | undefined): Lang => (locale === 'pl' ? 'pl' : 'en');

export type Text = Record<Lang, string>;

export const ui = {
  title: {
    en: 'Klaudia Błażyczek, Software Engineer | React, TypeScript',
    pl: 'Klaudia Błażyczek, Software Engineer | React, TypeScript, Wrocław',
  },
  description: {
    en: 'Klaudia Błażyczek, Software Engineer based in Wrocław. I build web apps in React and TypeScript, and I work with AI agents every day.',
    pl: 'Klaudia Błażyczek, Software Engineer z Wrocławia. Buduję aplikacje webowe w React i TypeScript, na co dzień z agentami AI.',
  },
  skip: { en: 'Skip to content', pl: 'Przejdź do treści' },
  menu: { en: 'Menu', pl: 'Menu' },
  nav: { en: 'Main', pl: 'Główna' },
  language: { en: 'Language', pl: 'Język' },
  darkTheme: { en: 'Dark theme', pl: 'Ciemny motyw' },
  agentsWrite: { en: 'Agents write code', pl: 'Agenci piszą kod' },
  iCheck: { en: 'I check every change', pl: 'Sprawdzam każdą zmianę' },
  readyToMerge: { en: 'Ready to merge', pl: 'Gotowe do merge' },
  pause: { en: 'Pause animation', pl: 'Zatrzymaj animację' },
  writeEmail: { en: 'Write an email', pl: 'Napisz maila' },
  copy: { en: 'Copy address', pl: 'Kopiuj adres' },
  copied: { en: 'Copied', pl: 'Skopiowano' },
  copyFailed: { en: 'Could not copy', pl: 'Nie udało się skopiować' },
  notFound: { en: 'Page not found', pl: 'Nie ma takiej strony' },
  goHome: { en: 'Go to the home page', pl: 'Przejdź na stronę główną' },
  rights: { en: 'All rights reserved.', pl: 'Wszelkie prawa zastrzeżone.' },
} satisfies Record<string, Text>;
