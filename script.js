(() => {
  'use strict';
  document.getElementById('year').textContent = new Date().getFullYear();
  const illustrations = [...document.querySelectorAll('.motion-illustration')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle('is-visible', entry.isIntersecting));
    }, { threshold: 0.1 });
    illustrations.forEach(illustration => observer.observe(illustration));
  } else {
    illustrations.forEach(illustration => illustration.classList.add('is-visible'));
  }
  document.addEventListener('visibilitychange', () => {
    document.documentElement.classList.toggle('page-inactive', document.hidden);
  });
})();
