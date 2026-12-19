import type { Text } from '../i18n/ui';

interface Job {
  name: string;
  role: Text;
  from: string;
  to?: string;
  when: Text;
  text?: Text;
  work?: { name: Text; text: Text }[];
  tech?: { area?: string; items: string }[];
}

export const jobs: Job[] = [
  {
    name: 'Blurify',
    role: { en: 'Frontend Developer', pl: 'Frontend Developer' },
    from: '2026-01',
    when: { en: 'January 2026 to now', pl: 'styczeń 2026 do teraz' },
    text: {
      en: 'Frontend and fullstack work on three client products, plus code review for the team.',
      pl: 'Frontend i fullstack dla trzech produktów klientów oraz code review w zespole.',
    },
    work: [
      {
        name: {
          en: 'Licensed real-money iGaming platform.',
          pl: 'Licencjonowana platforma iGaming na prawdziwe pieniądze.',
        },
        text: {
          en: 'Frontend architecture of the player app and backoffice, support chat end to end, login and account security (one-time codes, account lockout), account tiers and email templates in React Email.',
          pl: "Architektura frontendu aplikacji gracza i backoffice'u, czat obsługi klienta od początku do końca, logowanie i bezpieczeństwo konta (kody jednorazowe, blokada konta), poziomy konta i szablony maili w React Email.",
        },
      },
      {
        name: {
          en: 'Platform for the chemical industry.',
          pl: 'Platforma dla branży chemicznej.',
        },
        text: {
          en: 'I moved the application core from an Angular/React hybrid to React and Vite on my own, several dozen views. I also built a designer for printing chemical mixture labels.',
          pl: 'Samodzielnie przeniosłam rdzeń aplikacji z hybrydy Angular/React na React i Vite, kilkadziesiąt widoków. Zbudowałam też kreator etykiet mieszanin chemicznych do druku.',
        },
      },
      {
        name: {
          en: 'Travel and lifestyle platform.',
          pl: "Platforma podróżnicza i lifestyle'owa.",
        },
        text: {
          en: 'The customer app and the admin panel for its content.',
          pl: 'Aplikacja dla użytkowników i panel do zarządzania treściami.',
        },
      },
      {
        name: {
          en: 'Openora, an open-source framework.',
          pl: 'Openora, framework open source.',
        },
        text: {
          en: 'Backend modules in Node.js: authentication, support chat, account tiers and email.',
          pl: 'Moduły backendu w Node.js: uwierzytelnianie, czat obsługi klienta, poziomy konta i maile.',
        },
      },
    ],
    tech: [
      {
        area: 'Frontend',
        items: 'React, Next.js, TypeScript, Vite, TanStack, Tailwind CSS, React Email, Vitest',
      },
      {
        area: 'Backend',
        items: 'Node.js, Hono, oRPC, Zod, Drizzle, PostgreSQL, Redis, BullMQ',
      },
    ],
  },
  {
    name: 'Openora',
    role: { en: 'Open source, core contributor', pl: 'Open source, jedna z głównych osób' },
    from: '2026-07',
    when: { en: 'July 2026 to now', pl: 'lipiec 2026 do teraz' },
  },
  {
    name: 'Avenga',
    role: { en: 'Software Engineer', pl: 'Software Engineer' },
    from: '2025-03',
    to: '2025-12',
    when: { en: 'March to December 2025', pl: 'marzec do grudnia 2025' },
    text: {
      en: 'Features of an AdTech/MarTech platform, with a focus on performance. Unit and integration tests, code review. I also refined tasks and worked closely with QA, UI/UX designers and product managers.',
      pl: 'Funkcje platformy AdTech/MarTech z naciskiem na wydajność. Testy jednostkowe i integracyjne, code review. Doprecyzowywałam też zadania i pracowałam blisko z QA, projektantami UX/UI i product managerami.',
    },
    tech: [
      {
        items:
          'React, TypeScript, Redux Toolkit, RTK Query, styled-components, Ant Design, dnd kit, Jest, Vitest, MSW',
      },
    ],
  },
  {
    name: 'Clearcode',
    role: { en: 'Frontend Developer', pl: 'Frontend Developer' },
    from: '2022-06',
    to: '2025-02',
    when: { en: 'June 2022 to February 2025', pl: 'czerwiec 2022 do lutego 2025' },
    text: {
      en: 'Features of a large AdTech/MarTech app for international clients. Unit and integration tests, code review, work in Scrum and Kanban. I joined as an intern and became a junior developer in September 2022.',
      pl: 'Funkcje dużej aplikacji AdTech/MarTech dla klientów międzynarodowych. Testy jednostkowe i integracyjne, code review, praca w Scrumie i Kanbanie. Zaczęłam od stażu, od września 2022 jako junior developerka.',
    },
    tech: [{ items: 'React, TypeScript, Jest, Vitest, MSW' }],
  },
];

export const earlier: { title: Text; items: { name: string; text: Text }[] } = {
  title: { en: 'Earlier', pl: 'Wcześniej' },
  items: [
    {
      name: 'TKH Technology, Junior IT Specialist.',
      text: {
        en: 'July to September 2021, Leszno.',
        pl: 'Lipiec do września 2021, Leszno.',
      },
    },
    {
      name: 'Kopernik Code Team.',
      text: {
        en: 'A team at my high school, November 2017 to January 2019. We designed and built an iOS app, working in Scrum.',
        pl: 'Zespół w moim liceum, listopad 2017 do stycznia 2019. Zaprojektowaliśmy i zbudowaliśmy aplikację na iOS, pracując w Scrumie.',
      },
    },
  ],
};
