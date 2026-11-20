const readingProgress = document.querySelector('.reading-progress');
const header = document.querySelector('.site-header');
const page = document.documentElement;
let progressFrame = 0;

function updateReadingProgress() {
  progressFrame = 0;
  const distance = page.scrollHeight - page.clientHeight;
  const progress = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
  readingProgress.style.setProperty('--scroll-progress', progress);
  readingProgress.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
}

function scheduleReadingProgress() {
  if (!progressFrame) progressFrame = requestAnimationFrame(updateReadingProgress);
}

function updateHeaderOffset() {
  page.style.setProperty('--header-offset', `${header.offsetHeight + 8}px`);
  scheduleReadingProgress();
}

window.addEventListener('scroll', scheduleReadingProgress, { passive: true });
window.addEventListener('resize', updateHeaderOffset);
window.addEventListener('pageshow', updateHeaderOffset);

if ('ResizeObserver' in window) {
  const layoutObserver = new ResizeObserver(updateHeaderOffset);
  layoutObserver.observe(header);
  layoutObserver.observe(document.querySelector('main'));
}

updateHeaderOffset();
