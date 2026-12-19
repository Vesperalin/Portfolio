import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://klaudia-blazyczek.vercel.app',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'pl'],
  },
});
