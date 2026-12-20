import { readFileSync, readdirSync } from 'node:fs';
const path = process.argv[2];
const r = JSON.parse(readFileSync(path));
const a = r.audits;
const round = Math.round;
console.log('RESULT', path, 'score', r.categories.performance.score, 'tbt', round(a['total-blocking-time'].numericValue), 'fcp', round(a['first-contentful-paint'].numericValue), 'bench', r.environment.benchmarkIndex);
console.log('LONG', JSON.stringify(a['long-tasks'].details.items.map((t) => [t.url.split('/').pop().slice(0, 24), round(t.startTime), round(t.duration)])));
const base = path.split('/').pop().replace('.json', '');
const file = readdirSync('/tmp').find((f) => f.startsWith(base) && f.includes('trace'));
if (file) {
  const ev = JSON.parse(readFileSync(`/tmp/${file}`)).traceEvents;
  const fcp = ev.filter((e) => e.name === 'firstContentfulPaint').at(-1);
  const main = ev.filter((e) => e.pid === fcp.pid && e.tid === fcp.tid && e.ph === 'X' && e.dur);
  const nav = ev.filter((e) => e.name === 'navigationStart' && e.pid === fcp.pid).at(-1);
  console.log('FCP at', round((fcp.ts - nav.ts) / 1000));
  const tasks = main.filter((e) => /RunTask$/.test(e.name)).sort((x, y) => y.dur - x.dur).slice(0, 5);
  for (const t of tasks) {
    const kids = main.filter((e) => e !== t && e.ts >= t.ts && e.ts + e.dur <= t.ts + t.dur && e.dur > t.dur * 0.1 && !/RunTask/.test(e.name));
    console.log('TASK at', round((t.ts - nav.ts) / 1000), 'ms', round(t.dur / 1000), 'cpu', round((t.tdur ?? 0) / 1000), '|', kids.map((k) => `${k.name} ${round(k.dur / 1000)} ${k.args?.data?.url?.split('/').pop().slice(0, 12) ?? ''}`).join('; ').slice(0, 500));
  }
}
