import { expect, test } from 'vitest';
import { timeline } from '../../src/lib/timeline';

const first = { from: '2022-06', to: '2025-02' };
const current = { from: '2026-01' };

test('places jobs and years from the first job to the end of this year', () => {
  const { months, years, bar } = timeline([current, first], new Date(2026, 11, 19));

  expect(months).toBe(55);
  expect(years.map(({ year }) => year)).toEqual([2022, 2023, 2024, 2025, 2026]);
  expect(years[0]?.style).toBe('--from: 1; --len: 7');
  expect(bar(first)).toEqual({ style: '--from: 1; --len: 33', firstYear: 2022, lastYear: 2025 });
  expect(bar(current)).toEqual({ style: '--from: 44; --len: 12', firstYear: 2026, lastYear: 2026 });
});

test('a current job ends in the month of the build', () => {
  const { months, bar } = timeline([first, current], new Date(2027, 0, 5));

  expect(months).toBe(67);
  expect(bar(current).style).toBe('--from: 44; --len: 13');
});
