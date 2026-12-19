import type { Text } from '../i18n/ui';

export const links = {
  email: 'blazyczek.klaudia@gmail.com',
  github: 'https://github.com/Vesperalin',
  linkedin: 'https://www.linkedin.com/in/klaudia-blazyczek/',
};

export const intro: Text = {
  en: 'I build web apps in React and TypeScript, and I work with AI agents every day. 4.5 years of commercial experience, based in Wrocław.',
  pl: 'Buduję aplikacje webowe w\u00a0React i\u00a0TypeScript, na co dzień z\u00a0agentami AI. 4,5 roku komercyjnego doświadczenia, Wrocław.',
};

export const about: Text[] = [
  {
    en: 'My main field is frontend. Lately my work reaches further into the backend, and I build features in Node.js end to end, from the database to the UI.',
    pl: 'Moja główna specjalizacja to frontend. Ostatnio coraz częściej wchodzę też w backend i buduję funkcje w Node.js od początku do końca, od bazy danych po interfejs.',
  },
  {
    en: 'I aim for software that feels obvious to the people using it and stays easy to change for the people maintaining it.',
    pl: 'Zależy mi na oprogramowaniu, które jest oczywiste dla osób, które go używają, i łatwe do zmiany dla osób, które je utrzymują.',
  },
];

export const papers = {
  title: {
    en: 'Papers on language models in SEO',
    pl: 'Publikacje o modelach językowych w SEO',
  },
  items: [
    {
      title:
        'Application of Large Language Models for Search Engine Optimisation: Methodology for Assessing the Efficiency of Content Creation.',
      venue: 'IACC 2024',
    },
    {
      title: 'Large Language Models for Search Engine Optimization in E-commerce.',
      venue: 'IACC 2023',
    },
  ],
};

export const university: Text = {
  en: 'Wrocław University of Science and Technology',
  pl: 'Politechnika Wrocławska',
};

export const facts: { title: Text; by?: Text; items: { name: Text; note: Text }[] }[] = [
  {
    title: { en: 'Education', pl: 'Wykształcenie' },
    by: university,
    items: [
      {
        name: { en: 'Management Engineering, MEng', pl: 'Inżynieria Zarządzania, mgr inż.' },
        note: { en: '2023–2024', pl: '2023–2024' },
      },
      {
        name: { en: 'Applied Computer Science, BEng', pl: 'Informatyka Stosowana, inż.' },
        note: { en: '2019–2023', pl: '2019–2023' },
      },
    ],
  },
  {
    title: { en: 'Certificates', pl: 'Certyfikaty' },
    items: [
      {
        name: { en: '10xDevs 2.0', pl: '10xDevs 2.0' },
        note: { en: 'AI-assisted programming', pl: 'programowanie z AI' },
      },
      {
        name: { en: 'Certificate in Advanced English', pl: 'Certificate in Advanced English' },
        note: { en: 'CAE, Cambridge', pl: 'CAE, Cambridge' },
      },
    ],
  },
  {
    title: { en: 'Languages', pl: 'Języki' },
    items: [
      { name: { en: 'Polish', pl: 'Polski' }, note: { en: 'native', pl: 'ojczysty' } },
      { name: { en: 'English', pl: 'Angielski' }, note: { en: 'C1', pl: 'C1' } },
      {
        name: { en: 'German and Italian', pl: 'Niemiecki i włoski' },
        note: { en: 'basic', pl: 'podstawy' },
      },
    ],
  },
];
