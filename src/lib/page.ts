const NEAR_END = 60;

export const isAtPageEnd = () =>
  scrollY + innerHeight >= document.documentElement.scrollHeight - NEAR_END;
