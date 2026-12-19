const graphics = document.querySelectorAll('[data-play]');

const enter = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) target.setAttribute('data-state', 'play');
    }
  },
  { rootMargin: '0px 0px -30%' },
);

const leave = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) target.setAttribute('data-state', 'wait');
  }
});

for (const graphic of graphics) {
  graphic.setAttribute('data-state', 'wait');
  enter.observe(graphic);
  if (graphic.getAttribute('data-play') === 'again') leave.observe(graphic);
}
