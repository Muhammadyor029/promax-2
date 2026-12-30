import { forGrade } from './game-grades.js';
import {
  getKidsProgress,
  openEduGame as launchKidsGame,
  EDU_ITEMS as KIDS_GAMES
} from './edu-engine-legacy.js';

export {
  onBgReady,
  UZ_ALPHABET,
  EDU_ITEMS,
  playSound,
  drawEduCardFrame,
  drawCatalogCard,
  getKidsProgress,
  recordKidsStars,
  celebrateKids,
  isEduGameOpen,
  closeEduGame,
  openPvpDuel,
  openEduGame,
  getLetterWords,
  LETTER_GAME_MODES
} from './edu-engine-legacy.js';

function syncKidsTotal() {
  const el = document.getElementById('kids-total');
  if (!el) return;
  const progress = getKidsProgress();
  el.textContent = `★ ${progress.stars}`;
  el.classList.remove('is-bump');
  void el.offsetWidth;
  el.classList.add('is-bump');
}


function showGameHint() {
  const modal = document.getElementById('edu-modal');
  if (!modal || !modal.classList.contains('is-open')) return;

  const bubble = document.getElementById('edu-hint-bubble');
  if (!bubble) return;
  const visible = bubble.classList.toggle('is-visible');
  document.getElementById('edu-hint-btn')?.setAttribute('aria-expanded', String(visible));
  bubble.textContent = modal.dataset.hint;
}

function ensureGameHelpers() {
  const modal = document.getElementById('edu-modal');
  if (!modal || !modal.classList.contains('is-open')) return;
  const topRight = modal.querySelector('.edu-top-right');
  const stage = modal.querySelector('.edu-stage');
  if (!topRight || !stage) return;

  let hintBtn = document.getElementById('edu-hint-btn');
  if (!hintBtn) {
    hintBtn = document.createElement('button');
    hintBtn.type = 'button';
    hintBtn.id = 'edu-hint-btn';
    hintBtn.className = 'pill-btn edu-hint-btn';
    hintBtn.textContent = '💡 Maslahat';
    hintBtn.setAttribute('aria-label', 'O‘yin uchun maslahat');
    hintBtn.setAttribute('aria-controls', 'edu-hint-bubble');
    hintBtn.addEventListener('click', showGameHint);
    topRight.appendChild(hintBtn);
  }

  let bubble = document.getElementById('edu-hint-bubble');
  if (!bubble) {
    bubble = document.createElement('div');
    bubble.id = 'edu-hint-bubble';
    bubble.className = 'edu-hint-bubble';
    bubble.setAttribute('aria-live', 'polite');
    stage.insertBefore(bubble, document.getElementById('edu-body'));
  }

  const bar = document.getElementById('edu-kids-progress');
  let swapBtn = document.getElementById('edu-swap-btn');
  if (bar && !swapBtn) {
    swapBtn = document.createElement('button');
    swapBtn.type = 'button';
    swapBtn.id = 'edu-swap-btn';
    swapBtn.className = 'edu-swap-btn';
    swapBtn.textContent = 'Boshqa o‘yin →';
    swapBtn.addEventListener('click', () => {
      const current = document.getElementById('edu-title')?.textContent || '';
      const pool = KIDS_GAMES.filter((item) => forGrade(item) && item.gameType !== 'final-mix' && item.title !== current);
      const next = pool[Math.floor(Math.random() * pool.length)] || KIDS_GAMES[0];
      launchKidsGame(next);
    });
    bar.appendChild(swapBtn);
  }

  hintBtn.setAttribute('aria-expanded', 'false');
  bubble.classList.remove('is-visible');
}

syncKidsTotal();
window.addEventListener('alif:kids-progress', syncKidsTotal);
window.addEventListener('alif:gamemodal', () => {
  const modal = document.getElementById('edu-modal');
  if (modal && modal.classList.contains('is-open')) {
    ensureGameHelpers();
  } else {
    document.getElementById('edu-hint-bubble')?.classList.remove('is-visible');
  }
});
