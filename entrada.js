const introDialog = document.querySelector('.site-intro');
const entryButton = introDialog.querySelector('.entry-button');
const soundToggles = document.querySelectorAll('[data-sound-toggle]');
const AudioEngine = window.AudioContext || window.webkitAudioContext;
let audioEngine;

function readSession(key) {
  try { return sessionStorage.getItem(key); } catch { return null; }
}

function writeSession(key, value) {
  try { sessionStorage.setItem(key, value); } catch { /* The page still works without storage. */ }
}

let soundEnabled = Boolean(AudioEngine) && readSession('portfolio-sound') !== 'off';

const buttonSounds = {
  entry: [440, 659, 880],
  select: [620],
  open: [510, 680],
  close: [405],
};

async function playButtonSound(kind) {
  if (!soundEnabled) return;

  try {
    audioEngine ??= new AudioEngine();
    if (audioEngine.state !== 'running') await audioEngine.resume();
    if (!soundEnabled) return;

    const start = audioEngine.currentTime;
    buttonSounds[kind].forEach((frequency, index) => {
      const note = audioEngine.createOscillator();
      const volume = audioEngine.createGain();
      const time = start + index * .04;
      note.frequency.value = frequency;
      volume.gain.setValueAtTime(.0001, time);
      volume.gain.exponentialRampToValueAtTime(.038, time + .008);
      volume.gain.exponentialRampToValueAtTime(.0001, time + .105);
      note.connect(volume).connect(audioEngine.destination);
      note.start(time);
      note.stop(time + .11);
    });
  } catch { /* Navigation can continue if audio is unavailable. */ }
}

function updateSoundToggles() {
  for (const toggle of soundToggles) {
    const label = toggle.querySelector('[data-sound-label]');
    toggle.hidden = !AudioEngine;
    toggle.setAttribute('aria-pressed', String(soundEnabled));
    toggle.title = soundEnabled ? 'Silenciar sonido' : 'Activar sonido';
    if (label) label.textContent = soundEnabled ? 'Sonido activado' : 'Sonido silenciado';
  }
}

for (const toggle of soundToggles) {
  toggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    writeSession('portfolio-sound', soundEnabled ? 'on' : 'off');
    updateSoundToggles();
    if (soundEnabled) playButtonSound('select');
    else audioEngine?.suspend().catch(() => {});
  });
}

document.addEventListener('click', (event) => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const control = event.target.closest('button, summary, a[href]');
  if (!control || control.matches('.entry-button, [data-sound-toggle], .wave-point')) return;

  const closing = control.matches('.leadership-preview-close, dialog form button, .leadership-tile[aria-expanded="false"]') ||
    (control.matches('summary') && control.parentElement.open);
  playButtonSound(closing ? 'close' : 'open');
});

document.addEventListener('change', (event) => {
  if (event.target.matches('.section-switch input, .leadership-discs input, .music-stations input')) playButtonSound('select');
});

entryButton.addEventListener('click', () => {
  if (introDialog.classList.contains('is-exiting')) return;
  playButtonSound('entry');

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    introDialog.close();
  } else {
    introDialog.classList.add('is-exiting');
    window.setTimeout(() => { if (introDialog.open) introDialog.close(); }, 320);
  }
});

introDialog.addEventListener('close', () => {
  writeSession('portfolio-entered', 'yes');
  document.querySelector('.site-header').focus({ preventScroll: true });
});

updateSoundToggles();
if (typeof introDialog.showModal === 'function' && !location.hash && readSession('portfolio-entered') !== 'yes') {
  introDialog.showModal();
}
