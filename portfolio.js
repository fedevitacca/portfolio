for (const field of document.querySelectorAll('[data-fill]')) {
  const value = contenido[field.dataset.fill]?.trim();
  if (value) {
    field.textContent = value;
  } else if (field.textContent.trim().startsWith('[')) {
    field.classList.add('placeholder');
  }
}

const email = contenido.email.trim();
const linkedin = contenido.linkedin.trim();
const contactLinks = [
  ['email', email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? `mailto:${email}` : ''],
  ['linkedin', 'LinkedIn', /^https:\/\/(?:[\w-]+\.)?linkedin\.com\/.+/i.test(linkedin) ? linkedin : ''],
];

for (const [key, label, href] of contactLinks) {
  const link = document.querySelector(`[data-link="${key}"]`);
  if (href) {
    link.href = href;
    link.textContent = label;
  } else {
    link.classList.add('placeholder');
  }
}

if (contenido.nombre.trim()) {
  document.title = `${contenido.nombre.trim()} · Portfolio`;
}

const revealCards = [...document.querySelectorAll('[data-reveal]')];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -9% 0px', threshold: 0.06 });

  document.documentElement.classList.add('scroll-reveal');
  for (const card of revealCards) revealObserver.observe(card);
}

for (const slot of document.querySelectorAll('[data-school-photo]')) {
  const path = contenido[slot.dataset.schoolPhoto]?.trim();
  if (!path) continue;

  const image = new Image();
  image.alt = slot.dataset.alt;
  image.addEventListener('load', () => {
    slot.prepend(image);
    slot.querySelector('figcaption').hidden = true;
    slot.classList.add('has-photo');
  }, { once: true });
  image.src = path;
}

function openDestination() {
  const target = document.getElementById(location.hash.slice(1));
  if (!target) return;

  for (let node = target; node; node = node.parentElement) {
    if (node.matches('details')) node.open = true;
  }

  target.closest('[data-reveal]')?.classList.add('is-visible');
  const focusTarget = target.matches('details') ? target.querySelector('summary') : target;
  if (focusTarget.matches('summary, [tabindex]')) {
    focusTarget.focus({ preventScroll: true });
  }
  target.scrollIntoView({ block: 'start' });
}

if (location.hash) openDestination();
window.addEventListener('hashchange', openDestination);
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link?.hash === location.hash && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    openDestination();
  }
});

const conceptDeck = document.querySelector('.concept-deck');
conceptDeck.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch' || reduceMotion.matches) return;
  const bounds = conceptDeck.getBoundingClientRect();
  const position = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - .5) * 2));
  conceptDeck.style.setProperty('--drift', `${position * 9}px`);
  conceptDeck.style.setProperty('--fan', `${4 + (1 - Math.abs(position)) * 11}%`);
});
conceptDeck.addEventListener('pointerleave', () => {
  conceptDeck.style.removeProperty('--drift');
  conceptDeck.style.removeProperty('--fan');
});

const lightbox = document.querySelector('.lightbox');
const photoFull = lightbox.querySelector('.photo-full');
const caption = lightbox.querySelector('figcaption');
const count = lightbox.querySelector('.photo-count');
const photoNav = lightbox.querySelector('.lightbox-nav');
let galleryPhotos = [];
let photoIndex = 0;
let openingPhoto;

function showPhoto(index) {
  photoIndex = (index + galleryPhotos.length) % galleryPhotos.length;
  const photo = galleryPhotos[photoIndex];
  photoFull.src = photo.href;
  photoFull.alt = photo.querySelector('img').alt;
  caption.textContent = photo.querySelector('span').textContent;
  count.textContent = `${photoIndex + 1} de ${galleryPhotos.length}`;
  photoNav.hidden = galleryPhotos.length === 1;
}

for (const link of document.querySelectorAll('[data-photo]')) {
  link.addEventListener('click', (event) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (typeof lightbox.showModal !== 'function') return;

    event.preventDefault();
    openingPhoto = link;
    galleryPhotos = [...link.closest('.gallery, .feature-photo').querySelectorAll('[data-photo]')];
    showPhoto(galleryPhotos.indexOf(link));
    lightbox.showModal();
  });
}

lightbox.querySelector('.photo-close').addEventListener('click', () => lightbox.close());
lightbox.querySelector('.photo-prev').addEventListener('click', () => showPhoto(photoIndex - 1));
lightbox.querySelector('.photo-next').addEventListener('click', () => showPhoto(photoIndex + 1));
lightbox.addEventListener('keydown', (event) => {
  if (galleryPhotos.length < 2) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPhoto(photoIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});
lightbox.addEventListener('close', () => openingPhoto?.focus());

