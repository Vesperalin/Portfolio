import { expect, test } from 'vitest';
import { scatter } from '../../src/lib/scatter';

const pieces = Array.from({ length: 40 }, (_, index) => scatter(index));
const sizes = (name: keyof ReturnType<typeof scatter>) =>
  pieces.map((piece) => Math.abs(Number.parseFloat(piece[name])));

test('pieces start close to their place and settle within a second', () => {
  expect(Math.max(...sizes('--x'))).toBeLessThanOrEqual(85);
  expect(Math.max(...sizes('--y'))).toBeLessThanOrEqual(55);
  expect(Math.max(...sizes('--turn'))).toBeLessThanOrEqual(35);
  expect(Math.max(...sizes('--late'))).toBeLessThan(1);
});

test('neighbours come from different places, the same on every visit', () => {
  expect(new Set(pieces.map((piece) => piece['--x'] + piece['--y'])).size).toBe(pieces.length);
  expect(scatter(3)).toEqual(scatter(3));
});
