import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:4322' },
  // Serves the built site, so the build has to run first.
  // --ignore-lock keeps the server in the foreground, also when an AI agent runs the tests.
  webServer: {
    command: 'npx astro preview --port 4322 --ignore-lock',
    url: 'http://localhost:4322',
  },
});
