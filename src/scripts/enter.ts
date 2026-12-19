import { isAtPageEnd } from '../lib/page';
import { scatter } from '../lib/scatter';

const START_LINE = 0.8;

const top = (element: Element) => element.getBoundingClientRect().top;

const waiting = new Set(
  [...document.querySelectorAll('[data-enter]')].filter((element) => top(element) >= innerHeight),
);

const arrive = (element: Element) => {
  element.setAttribute('data-arrival', 'done');
  waiting.delete(element);
};

const arriveAbove = (line: number) => {
  const atEnd = isAtPageEnd();
  for (const element of waiting) {
    if (atEnd || top(element) < line) arrive(element);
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

const showWhatIsOnScreen = () => arriveAbove(innerHeight);

addEventListener('scroll', () => arriveAbove(innerHeight * START_LINE), { passive: true });
addEventListener('resize', showWhatIsOnScreen);
new ResizeObserver(showWhatIsOnScreen).observe(document.body);
document.addEventListener('focusin', ({ target }) => {
  for (const element of waiting) {
    if (target instanceof Node && element.contains(target)) arrive(element);
  }
});
