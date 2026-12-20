export const noise = (seed: number) => {
  const value = Math.sin(seed) * 43758.5453;
  return value - Math.floor(value);
};
