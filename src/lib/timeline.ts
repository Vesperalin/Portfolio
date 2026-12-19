const month = (date: string) => {
  const [year, number] = date.split('-').map(Number);
  return year * 12 + number - 1;
};

export const timeline = (jobs: { from: string; to?: string }[], today: Date) => {
  const start = Math.min(...jobs.map((job) => month(job.from)));
  const firstYear = Math.floor(start / 12);
  const lastYear = today.getFullYear();
  const now = lastYear * 12 + today.getMonth();

  const place = (from: number, to: number) =>
    `--from: ${from - start + 1}; --len: ${to - from + 1}`;

  return {
    months: month(`${lastYear}-12`) - start + 1,
    years: Array.from({ length: lastYear - firstYear + 1 }, (_, index) => {
      const year = firstYear + index;
      return { year, style: place(Math.max(start, year * 12), year * 12 + 11) };
    }),
    bar: ({ from, to }: { from: string; to?: string }) => {
      const end = to ? month(to) : now;
      return {
        style: place(month(from), end),
        years: [Math.floor(month(from) / 12), Math.floor(end / 12)],
      };
    },
  };
};
