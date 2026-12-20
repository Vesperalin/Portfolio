type Lang = 'en' | 'pl';

export const getLang = (locale: string | undefined): Lang => (locale === 'pl' ? 'pl' : 'en');

export type Text = Record<Lang, string>;

export const ui = {
  title: {
    en: 'Klaudia Błażyczek, Software Engineer | React, TypeScript',
    pl: 'Klaudia Błażyczek, Software Engineer | React, TypeScript, Wrocław',
  },
  description: {
    en: 'Klaudia Błażyczek, Software Engineer based in Wrocław. I build tailor-made fullstack web apps in React, TypeScript and Node.js.',
    pl: 'Klaudia Błażyczek, Software Engineer z Wrocławia. Buduję fullstackowe aplikacje webowe szyte na miarę w React, TypeScript i Node.js.',
  },
  skip: { en: 'Skip to content', pl: 'Przejdź do treści' },
  menu: { en: 'Menu', pl: 'Menu' },
  nav: { en: 'Main', pl: 'Główna' },
  language: { en: 'Language', pl: 'Język' },
  darkTheme: { en: 'Dark theme', pl: 'Ciemny motyw' },
  iCode: { en: 'I code with AI agents', pl: 'Piszę z agentami AI' },
  iVerify: { en: 'I verify it', pl: 'Ja weryfikuję' },
  readyToMerge: { en: 'Ready to merge', pl: 'Gotowe do merge' },
  pause: { en: 'Pause animation', pl: 'Zatrzymaj animację' },
  writeToMe: { en: 'Write to me', pl: 'Napisz do mnie' },
  copy: { en: 'Copy address', pl: 'Kopiuj adres' },
  copied: { en: 'Copied', pl: 'Skopiowano' },
  copyFailed: { en: 'Could not copy', pl: 'Nie udało się skopiować' },
  newTab: { en: 'Opens in a new tab', pl: 'Otwiera się w nowej karcie' },
  notFound: { en: 'Page not found', pl: 'Nie ma takiej strony' },
  goHome: { en: 'Go to the home page', pl: 'Przejdź na stronę główną' },
  rights: { en: 'All rights reserved.', pl: 'Wszelkie prawa zastrzeżone.' },
} satisfies Record<string, Text>;
