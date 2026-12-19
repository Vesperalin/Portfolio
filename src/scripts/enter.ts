import { scatter } from '../lib/scatter';

const START_LINE = 0.8;
const NEAR_END = 60;

const top = (element: Element) => element.getBoundingClientRect().top;

const waiting = new Set(
  [...document.querySelectorAll('[data-enter]')].filter((element) => top(element) >= innerHeight),
);

const arrive = (element: Element) => {
  element.setAttribute('data-arrival', 'done');
  waiting.delete(element);
};

const check = () => {
  const pageEnd = document.documentElement.scrollHeight - NEAR_END;
  const atEnd = scrollY + innerHeight >= pageEnd;
  for (const element of waiting) {
    if (atEnd || top(element) < innerHeight * START_LINE) arrive(element);
  }
};

for (const list of document.querySelectorAll('[data-pieces]')) {
  for (const [index, piece] of [...list.children].entries()) {
    if (!(piece instanceof HTMLElement)) continue;
    for (const [name, value] of Object.entries(scatter(index))) {
      piece.style.setProperty(name, value);
    }
  }
}

for (const element of waiting) element.setAttribute('data-arrival', 'wait');

addEventListener('scroll', check, { passive: true });
addEventListener('resize', check);
document.addEventListener('focusin', ({ target }) => {
  for (const element of waiting) {
    if (target instanceof Node && element.contains(target)) arrive(element);
  }
});
