import { defineConfig, fontProviders } from 'astro/config';

export default defineConfig({
  site: 'https://klaudia-blazyczek.vercel.app',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'pl'],
  },
  // Downloaded at build time and served from our own domain.
  fonts: [
    {
      name: 'Google Sans Flex',
      cssVariable: '--font',
      provider: fontProviders.google(),
      weights: ['400 800'],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['system-ui', 'sans-serif'],
      options: { experimental: { variableAxis: { ROND: ['100'] } } },
    },
  ],
});
