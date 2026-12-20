import type { Text } from '../i18n/ui';

interface Project {
  id: string;
  name: string;
  tone: 'navy' | 'tint' | 'outline';
  status?: Text;
  text: Text;
  decision?: Text;
  tech?: string[];
  stages?: Text[];
  links: { label: Text; href: string }[];
}

const repository: Text = { en: 'Repository', pl: 'Repozytorium' };

export const projects: Project[] = [
  {
    id: 'openora',
    name: 'Openora',
    tone: 'navy',
    text: {
      en: 'An open-source framework for iGaming platforms. I am one of its core contributors. I built the authentication module, the support chat with a swappable provider adapter, account tiers and the shared email module.',
      pl: 'Framework open source do budowy platform iGaming. Jestem jedną z głównych osób, które go rozwijają. Zbudowałam moduł uwierzytelniania, czat obsługi klienta z wymiennym adapterem dostawcy, poziomy konta i wspólny moduł maili.',
    },
    decision: {
      en: 'Emails left the platform in three different ways, and none of them guaranteed delivery. I moved them into one module with a queue. I kept it out of the notifications module, because that would create a dependency loop.',
      pl: 'Maile wychodziły z platformy trzema drogami i żadna nie gwarantowała dostarczenia. Połączyłam je w jeden moduł z kolejką. Nie dopisałam tego do modułu powiadomień, bo powstałaby pętla zależności między modułami.',
    },
    tech: [
      'TypeScript',
      'Node.js',
      'Hono',
      'oRPC',
      'Zod',
      'Drizzle',
      'PostgreSQL',
      'Redis',
      'BullMQ',
    ],
    links: [
      { label: repository, href: 'https://github.com/blurifycom/openora' },
      {
        label: { en: 'My commits', pl: 'Moje commity' },
        href: 'https://github.com/blurifycom/openora/commits?author=klaudia-blazyczek-blurify',
      },
    ],
  },
  {
    id: 'pathly',
    name: 'Pathly',
    tone: 'tint',
    text: {
      en: 'An app for hikers collecting the PTTK Mountain Tourist Badge. It imports GPX files, tracks points and keeps your own route catalogues. This is where I started building with AI. Still in progress.',
      pl: 'Aplikacja dla osób zdobywających Górską Odznakę Turystyczną PTTK. Importuje pliki GPX, śledzi punkty i przechowuje własne katalogi tras. Tu zaczęłam budować z AI. Projekt w toku.',
    },
    tech: ['Next.js', 'Supabase', 'Zod', 'next-intl', 'Vitest', 'Playwright'],
    links: [{ label: repository, href: 'https://github.com/Vesperalin/Pathly' }],
  },
  {
    id: 'nestumi',
    name: 'Nestumi',
    tone: 'outline',
    status: { en: 'Work in progress', pl: 'W toku' },
    text: {
      en: 'A booking platform for one-to-one wellbeing sessions. The glossary, use cases, business rules and decisions are written down. Code starts after the database design.',
      pl: 'Platforma do rezerwacji indywidualnych sesji wellbeing. Mam słownik pojęć, przypadki użycia, reguły biznesowe i spisane decyzje. Kod zacznę po projekcie bazy.',
    },
    stages: [
      { en: 'Domain model', pl: 'Model domeny' },
      { en: 'Database', pl: 'Baza danych' },
      { en: 'Application', pl: 'Aplikacja' },
    ],
    links: [{ label: repository, href: 'https://github.com/Vesperalin/Nestumi' }],
  },
];
