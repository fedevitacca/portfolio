for (const selector of document.querySelectorAll('.section-switch, .leadership-discs, .music-stations')) {
  const options = Array.from(selector.querySelectorAll('input[aria-controls]'), (input) => {
    const target = document.getElementById(input.getAttribute('aria-controls'));
    const isWavePoint = target.matches('.wave-point');
    if (isWavePoint) target.addEventListener('click', () => input.click());
    return { input, target, isWavePoint };
  });

  function showSelection() {
    for (const { input, target, isWavePoint } of options) {
      if (isWavePoint) {
        target.setAttribute('aria-pressed', String(input.checked));
      } else {
        target.hidden = !input.checked;
      }
    }
  }

  if (selector.matches('.section-switch')) {
    function followSectionLink() {
      const anchor = document.getElementById(location.hash.slice(1));
      const option = options.find(({ target }) => anchor && target.contains(anchor));
      if (!option) return;

      const wasHidden = option.target.hidden;
      option.input.checked = true;
      showSelection();
      if (wasHidden) requestAnimationFrame(() => anchor.scrollIntoView());
    }

    selector.addEventListener('change', (event) => {
      const option = options.find(({ input }) => input === event.target);
      if (!option) return;
      showSelection();
      location.hash = option.target.id;
      option.target.scrollIntoView();
    });
    window.addEventListener('hashchange', followSectionLink);
    followSectionLink();
  } else {
    selector.addEventListener('change', showSelection);
  }
  window.addEventListener('pageshow', showSelection);
  showSelection();
}

for (const link of document.querySelectorAll('[data-open-chapter]')) {
  link.addEventListener('click', (event) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    document.getElementById(link.hash.slice(1)).open = true;
  });
}

const leadership = document.querySelector('.journey-leadership');
const previewTiles = leadership.querySelectorAll('.leadership-tile');
const previewArea = leadership.querySelector('.leadership-previews');
let selectedTile = null;

function showLeadershipPreview(tile) {
  selectedTile = tile;
  previewArea.hidden = !tile;
  for (const option of previewTiles) {
    const expanded = option === tile;
    option.setAttribute('aria-expanded', String(expanded));
    document.getElementById(option.getAttribute('aria-controls')).hidden = !expanded;
  }
}

function closeLeadershipPreview() {
  const tile = selectedTile;
  showLeadershipPreview(null);
  tile?.focus();
}

for (const tile of previewTiles) {
  tile.addEventListener('click', () => {
    showLeadershipPreview(tile === selectedTile ? null : tile);
    if (selectedTile && previewArea.getBoundingClientRect().top > window.innerHeight - 80) {
      previewArea.scrollIntoView({ block: 'nearest' });
    }
  });
}

leadership.querySelector('.leadership-preview-close').addEventListener('click', closeLeadershipPreview);
leadership.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !selectedTile) return;
  event.preventDefault();
  closeLeadershipPreview();
});

const chapterShapes = document.querySelector('.chapter-shapes');
const chapterButtons = [...chapterShapes.querySelectorAll('.chapter-shape')];
const chapterOpeners = new WeakMap();
const chapterMoves = new WeakMap();
const chapterLayouts = [[0, 1, 2], [1, 0, 2], [2, 1, 0], [0, 2, 1], [2, 0, 1], [1, 2, 0]];
const chapterMotion = matchMedia('(prefers-reduced-motion: no-preference)');
let chapterLayoutIndex = 0;

function rearrangeChapterShapes() {
  const start = chapterMotion.matches ? chapterButtons.map(button => button.getBoundingClientRect()) : null;
  for (const button of chapterButtons) chapterMoves.get(button)?.cancel();

  chapterLayoutIndex = (chapterLayoutIndex + 1) % chapterLayouts.length;
  chapterShapes.append(...chapterLayouts[chapterLayoutIndex].map(index => chapterButtons[index]));
  chapterShapes.dataset.shape = String(chapterLayoutIndex % 3);

  if (!start) return;
  chapterButtons.forEach((button, index) => {
    const end = button.getBoundingClientRect();
    const x = start[index].left - end.left;
    const y = start[index].top - end.top;
    if (x === 0 && y === 0) return;
    const movement = button.animate([
      { transform: `translate(${x}px, ${y}px)` },
      { transform: 'none' },
    ], { duration: 500, easing: 'cubic-bezier(.22,.73,.24,1)' });
    chapterMoves.set(button, movement);
  });
}

for (const trigger of document.querySelectorAll('[data-chapter-dialog]')) {
  const dialog = document.getElementById(trigger.dataset.chapterDialog);

  trigger.addEventListener('click', (event) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    chapterOpeners.set(dialog, trigger);
    dialog.showModal();
  });
}

for (const dialog of document.querySelectorAll('.chapter-dialog')) {
  dialog.addEventListener('close', () => {
    rearrangeChapterShapes();
    chapterOpeners.get(dialog)?.focus({ preventScroll: true });
    chapterOpeners.delete(dialog);
  });
}

const linkedChapter = document.getElementById(location.hash.slice(1));
if (linkedChapter?.matches('.chapter-dialog') && !linkedChapter.closest('[hidden]')) {
  chapterShapes.querySelector(`[data-chapter-dialog="${linkedChapter.id}"]`)?.click();
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const journeyObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('journey-awaiting');
      journeyObserver.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });

  for (const section of document.querySelectorAll('[data-journey-reveal]')) {
    if (!section.closest('[hidden]') && section.getBoundingClientRect().top <= window.innerHeight) continue;
    section.classList.add('journey-awaiting');
    journeyObserver.observe(section);
  }
}
