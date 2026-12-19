import type { Text } from '../i18n/ui';

interface Offer {
  title: Text;
  text: Text;
  button: Text;
  subject: Text;
}

export const offers: Offer[] = [
  {
    title: {
      en: 'Have an idea for a website or an app?',
      pl: 'Masz pomysł na stronę lub aplikację?',
    },
    text: {
      en: 'I will build it, from the interface to the database. Tell me what you need.',
      pl: 'Zbuduję ją od interfejsu po bazę danych. Napisz, czego potrzebujesz.',
    },
    button: { en: 'Tell me about the project', pl: 'Opowiedz o projekcie' },
    subject: { en: 'Project', pl: 'Projekt' },
  },
  {
    title: { en: 'Looking for someone for your team?', pl: 'Szukasz kogoś do zespołu?' },
    text: {
      en: 'I can join as a frontend or fullstack developer, on a B2B contract.',
      pl: 'Dołączę jako frontend lub fullstack developerka, na B2B.',
    },
    button: { en: 'Tell me about the role', pl: 'Napisz o współpracy' },
    subject: { en: 'Working together', pl: 'Współpraca' },
  },
];
