import { noise } from './noise';

const spread = (index: number, salt: number) => noise((index + 1) * salt) - 0.5;

export const scatter = (index: number) => ({
  '--x': `${Math.round(spread(index, 12.9) * 170)}px`,
  '--y': `${Math.round(spread(index, 78.2) * 110)}px`,
  '--turn': `${Math.round(spread(index, 37.7) * 70)}deg`,
  '--late': `${(0.12 + Math.min(index, 14) * 0.035).toFixed(2)}s`,
});
