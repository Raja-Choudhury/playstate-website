const tour = document.querySelector('.tour');
const view = tour.querySelector('.tour-view');
const slides = [...view.querySelectorAll('a')];
const phone = matchMedia(slides[0].querySelector('source').media);
function updatePlatform() {
  tour.querySelector('#preview-platform').textContent = phone.matches ? 'Android' : 'Windows';
  for (const slide of slides) {
    slide.href = phone.matches ? slide.querySelector('source').srcset : slide.querySelector('img').src;
  }
}
phone.addEventListener('change', updatePlatform);
updatePlatform();
const tabs = [...tour.querySelectorAll('.tour-nav button')];
const toggle = tour.querySelector('#rotate');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let index = 0, timer, visible = false, hovering = false, paused = reduced.matches;
function schedule() {
  clearTimeout(timer);
  toggle.textContent = paused ? 'Play' : 'Pause';
  toggle.setAttribute('aria-label', toggle.textContent + ' slideshow');
  if (!paused && visible && !hovering && !document.hidden)
    timer = setTimeout(() => show(index + 1, false), 6500);
}
function show(n, manual = true) {
  if (manual) paused = true;
  index = (n + slides.length) % slides.length;
  slides.forEach((a,i) => {
    a.hidden = i !== index;
    tabs[i].setAttribute('aria-current', String(i === index));
  });
  schedule();
}
tabs.forEach((b,i) => b.onclick = () => show(i));
tour.querySelector('#prev').onclick = () => show(index - 1);
tour.querySelector('#next').onclick = () => show(index + 1);
toggle.onclick = () => { paused = !paused; schedule(); };
tour.onfocusin = e => { if (e.target.matches(':focus-visible')) { paused = true; schedule(); } };
tour.onkeydown = e => {
  if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  show(index + (e.key === 'ArrowRight' ? 1 : -1));
  if (view.contains(e.target)) slides[index].focus({preventScroll:true});
};
tour.onpointerenter = e => { hovering = e.pointerType === 'mouse'; schedule(); };
tour.onpointerleave = () => { hovering = false; schedule(); };
let start;
view.ontouchstart = e => start = e.touches.length === 1 ? e.touches[0] : null;
view.ontouchend = e => {
  if (!start) return;
  const end = e.changedTouches[0], dx = end.clientX - start.clientX;
  if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) {
    if (e.cancelable) e.preventDefault();
    show(index + (dx < 0 ? 1 : -1));
  }
  start = null;
};
document.addEventListener('visibilitychange', schedule);
reduced.onchange = () => { if (reduced.matches) paused = true; schedule(); };
tour.querySelector('.tour-controls').hidden = tour.querySelector('.tour-nav').hidden = false;
schedule();
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(view);
