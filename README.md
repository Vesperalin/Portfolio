# Portfolio

Personal site of Klaudia Błażyczek, in English and Polish. Built with Astro and TypeScript, hosted on Vercel: https://klaudia-blazyczek.vercel.app

## Run it

```bash
npm install
npm run dev
```

## Check it

```bash
npm run format:check
npm run lint
npm run check
npm test
npm run lighthouse
npx playwright install chromium
npm run test:e2e
```

## Conventions

The rules for code are in [CONVENTIONS.md](CONVENTIONS.md).

## Branches

Work goes from a feature branch to `dev`, and from `dev` to `main`, always through a pull request. Both run the checks above. Vercel deploys `main`.
