const tour = document.querySelector('.tour');
const view = tour.querySelector('.tour-view');
const slides = [...view.querySelectorAll('a')];
const phone = matchMedia(slides[0].querySelector('source').media);
const platforms = tour.querySelector('.tour-platform');
const choices = [...platforms.querySelectorAll('input')];
let selected = null;
function updatePlatform() {
  const platform = selected ?? (phone.matches ? 'android' : 'windows');
  const android = platform === 'android';
  tour.dataset.platform = platform;
  for (const choice of choices) choice.checked = choice.value === platform;
  for (const slide of slides) {
    const source = slide.querySelector('source');
    source.media = android ? 'all' : 'not all';
    slide.href = android ? source.srcset : slide.querySelector('img').src;
  }
}
platforms.addEventListener('change', event => {
  selected = event.target.value;
  updatePlatform();
  schedule(true);
});
phone.addEventListener('change', updatePlatform);
window.addEventListener('pageshow', updatePlatform);
updatePlatform();
platforms.hidden = false;
const tabs = [...tour.querySelectorAll('.tour-nav button')];
const toggle = tour.querySelector('#rotate');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const slideDuration = 6500;
const progress = view.querySelector('.tour-progress span');
const preview = tour.querySelector('.tour-preview');
let previewIndex = 0;
function previewSlide(n) {
  previewIndex = (n + slides.length) % slides.length;
  const slide = slides[previewIndex];
  const image = preview.querySelector('img');
  image.alt = slide.querySelector('img').alt;
  image.src = slide.href;
  preview.querySelector('span').textContent = tabs[previewIndex].textContent + ' · ' + (previewIndex + 1) + ' / ' + slides.length;
}
if (preview?.showModal) {
  slides.forEach((slide, i) => {
    slide.setAttribute('aria-haspopup', 'dialog');
    slide.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      previewSlide(i);
      preview.showModal();
      schedule();
    };
  });
  preview.querySelector('.preview-close').onclick = () => preview.close();
  preview.querySelector('.preview-prev').onclick = () => previewSlide(previewIndex - 1);
  preview.querySelector('.preview-next').onclick = () => previewSlide(previewIndex + 1);
  preview.onclose = () => schedule();
}
let countdown, startedAt, elapsed = 0;
let index = 0, timer, visible = false, hovering = false, focused = false, paused = reduced.matches;
function schedule(reset = false) {
  const now = performance.now();
  if (reset) elapsed = 0;
  else if (startedAt !== undefined)
    elapsed = Math.min(slideDuration, elapsed + now - startedAt);
  startedAt = undefined;
  clearTimeout(timer);
  countdown?.cancel();
  const transform = `scaleX(${elapsed / slideDuration})`;
  if (progress) progress.style.transform = transform;
  toggle.textContent = paused ? 'Play' : 'Pause';
  toggle.setAttribute('aria-label', toggle.textContent + ' slideshow');
  if (!paused && !preview?.open && visible && !hovering && !focused && !document.hidden) {
    const remaining = slideDuration - elapsed;
    startedAt = now;
    timer = setTimeout(() => show(index + 1), remaining);
    if (!reduced.matches)
      countdown = progress?.animate?.([{transform}, {transform:'scaleX(1)'}], remaining);
  }
}
function show(n) {
  index = (n + slides.length) % slides.length;
  slides.forEach((a,i) => {
    a.hidden = i !== index;
    tabs[i].setAttribute('aria-current', String(i === index));
  });
  schedule(true);
}
tabs.forEach((b,i) => b.onclick = () => show(i));
tour.querySelector('#prev').onclick = () => show(index - 1);
tour.querySelector('#next').onclick = () => show(index + 1);
toggle.onclick = () => { paused = !paused; schedule(); };
// Keep the focused screenshot link stable without changing the playback choice.
view.onfocusin = () => { focused = true; schedule(); };
view.onfocusout = () => { focused = false; schedule(); };
tour.onkeydown = e => {
  if (platforms.contains(e.target) || e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  const step = e.key === 'ArrowRight' ? 1 : -1;
  if (preview?.open) return previewSlide(previewIndex + step);
  show(index + step);
  if (view.contains(e.target)) slides[index].focus({preventScroll:true});
};
view.onpointerenter = e => { hovering = e.pointerType === 'mouse'; schedule(); };
view.onpointerleave = () => { hovering = false; schedule(); };
let start;
view.ontouchstart = preview.ontouchstart = e => start = e.touches.length === 1 ? e.touches[0] : null;
view.ontouchend = preview.ontouchend = e => {
  if (!start) return;
  const end = e.changedTouches[0], dx = end.clientX - start.clientX;
  if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) {
    if (e.cancelable) e.preventDefault();
    const step = dx < 0 ? 1 : -1;
    if (preview.open) previewSlide(previewIndex + step);
    else show(index + step);
  }
  start = null;
};
document.addEventListener('visibilitychange', () => schedule());
reduced.onchange = () => { if (reduced.matches) paused = true; schedule(); };
tour.querySelector('.tour-controls').hidden = tour.querySelector('.tour-nav').hidden = false;
schedule();
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(view);
