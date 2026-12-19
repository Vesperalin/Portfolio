const graphics = document.querySelectorAll<HTMLElement>('[data-play]');

const enter = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) (target as HTMLElement).dataset.state = 'play';
    }
  },
  { rootMargin: '0px 0px -30%' },
);

const leave = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) (target as HTMLElement).dataset.state = 'wait';
  }
});

for (const graphic of graphics) {
  graphic.dataset.state = 'wait';
  enter.observe(graphic);
  if (graphic.dataset.play === 'again') leave.observe(graphic);
}
