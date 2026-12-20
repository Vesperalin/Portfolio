import { readFileSync, readdirSync } from 'node:fs';
const runs = readdirSync('.lighthouseci')
  .filter((f) => /^lhr-.*json$/.test(f))
  .map((f) => JSON.parse(readFileSync(`.lighthouseci/${f}`)))
  .sort((a, b) => a.fetchTime.localeCompare(b.fetchTime));
console.log(
  'RESULT',
  runs
    .map(
      (r) =>
        `${new URL(r.requestedUrl).pathname} ${Math.round(r.audits['total-blocking-time'].numericValue)}`,
    )
    .join(' | '),
);
