const photoDeck = document.querySelector('.photo-deck');
const interactiveDeck = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 36.01rem) and (prefers-reduced-motion: no-preference)');

function resetDeck() {
  for (const property of ['--fan', '--drift', '--sway', '--twist']) {
    photoDeck.style.removeProperty(property);
  }
}

photoDeck.addEventListener('pointermove', (event) => {
  if (!interactiveDeck.matches || event.pointerType === 'touch') return;

  const { left, top, width, height } = photoDeck.getBoundingClientRect();
  const x = Math.max(-1, Math.min(1, (event.clientX - left) * 2 / width - 1));
  const y = Math.max(-1, Math.min(1, (event.clientY - top) * 2 / height - 1));
  const spread = Math.min(width * .085, 20 + (1 - Math.abs(x)) * 42);

  photoDeck.style.setProperty('--fan', `${Math.round(spread)}px`);
  photoDeck.style.setProperty('--drift', `${Math.round(x * 33)}px`);
  photoDeck.style.setProperty('--sway', `${Math.round(y * 13)}px`);
  photoDeck.style.setProperty('--twist', `${8 + y * 7}deg`);
});

photoDeck.addEventListener('pointerleave', resetDeck);
interactiveDeck.addEventListener('change', resetDeck);
