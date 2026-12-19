export type Lang = 'en' | 'pl';

/** A missing translation is a type error. */
export type Text = Record<Lang, string>;

export const ui = {
  title: {
    en: 'Klaudia Błażyczek, Software Engineer',
    pl: 'Klaudia Błażyczek, Software Engineer',
  },
  description: { en: 'The new site is on its way.', pl: 'Nowa strona jest w drodze.' },
  skip: { en: 'Skip to content', pl: 'Przejdź do treści' },
  menu: { en: 'Menu', pl: 'Menu' },
  nav: { en: 'Main', pl: 'Główna' },
  language: { en: 'Language', pl: 'Język' },
  darkTheme: { en: 'Dark theme', pl: 'Ciemny motyw' },
} satisfies Record<string, Text>;
