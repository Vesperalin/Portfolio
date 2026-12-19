interface Period {
  from: string;
  to?: string;
}

const month = (date: string) => {
  const day = new Date(date);
  return day.getUTCFullYear() * 12 + day.getUTCMonth();
};

export const timeline = (jobs: Period[], today: Date) => {
  const start = Math.min(...jobs.map(({ from }) => month(from)));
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
    bar: ({ from, to }: Period) => {
      const end = to ? month(to) : now;
      return {
        style: place(month(from), end),
        firstYear: Math.floor(month(from) / 12),
        lastYear: Math.floor(end / 12),
      };
    },
  };
};
