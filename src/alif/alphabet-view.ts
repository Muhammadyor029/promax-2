import { emblem } from './quest-emblems.js';
// VESNA — Interactive 28-Letter + ʼ Reformed Uzbek Latin Alphabet Section
// Supports 3 switchable layout concepts so the user can preview and keep one.

import { UZ_ALPHABET, EDU_ITEMS, openEduGame, getLetterWords, LETTER_GAME_MODES } from './edu-engine.js';
import { getContentLang, t as ct } from './senior-content.js';
import { drawWord } from './game-guides.js';
import { orderCatalog } from './catalog-order.ts';
import { isDayMode, onThemeChange } from './theme.ts';

type IdeaId = 'matrix' | 'strip' | 'cards';
type FilterId = 'all' | 'yangi' | 'unli' | 'undosh' | 'belgi';

interface AlphabetEntry {
  num: number;
  upper: string;
  lower: string;
  example: string;
  words?: string[];
  art: string;
  hint: string;
  type: FilterId;
  old?: string;
}

const LETTER_DATA = UZ_ALPHABET as AlphabetEntry[];

function inGroup(entry: AlphabetEntry, group: FilterId) {
  if (group === 'all' || entry.type === group) return true;
  if (entry.type !== 'yangi') return false;
  return group === 'unli' ? entry.upper === 'Ö' : group === 'undosh' && entry.upper !== 'Ö';
}

const IDEA_KEY = 'vesna.alphabet.idea';
const SAVED_IDEA = (() => {
  try {
    const v = localStorage.getItem(IDEA_KEY);
    return v === 'matrix' || v === 'strip' || v === 'cards' ? v : 'matrix';
  } catch {
    return 'matrix';
  }
})();

// Model-like form descriptor for the inline self-check (Django ModelForm-inspired schema)
interface AlphabetCheckSchema {
  title: string;
  prompt: string;
  options: string[];
  answer: string;
  explain: string;
}

function shuffleArr<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildCheckForLetter(entry: AlphabetEntry): AlphabetCheckSchema {
  if (entry.upper === 'Ç') {
    return {
      title: '22-harf tekşiruvi',
      prompt: '22-örindagi harf qaysi?',
      options: shuffleArr(['Ç ç', 'Ş ş', 'T t', 'Ö ö']),
      answer: 'Ç ç',
      explain: 'Töğri! 22-örinda «Ç ç» turadi (Ch o‘rnida; masalan: Çoynak).'
    };
  }
  if (entry.upper === 'Ğ') {
    return {
      title: '7-harf tekşiruvi',
      prompt: '«Ğ ğ» harfi alifboda neçinçi örinda turadi?',
      options: shuffleArr(['7 · Ğ ğ', '6 · G g', '21 · Ş ş', '16 · Ö ö']),
      answer: '7 · Ğ ğ',
      explain: 'Töğri! «Ğ ğ» alifboda 7-örinda turadi (masalan: Ğoz, Toğ).'
    };
  }
  if (entry.upper === 'Ö') {
    return {
      title: '16-harf tekşiruvi',
      prompt: '16-örinda qaysi harf turadi?',
      options: shuffleArr(['Ö ö', 'O o', 'U u', 'Ğ ğ']),
      answer: 'Ö ö',
      explain: 'Töğri! «Ö ö» 16-örinda turadi (Ördak).'
    };
  }
  if (entry.upper === 'Ş') {
    return {
      title: '21-harf tekşiruvi',
      prompt: '«Quyoş» sözidagi 21-harf qaysi?',
      options: shuffleArr(['Ş ş', 'S s', 'Ç ç', 'J j']),
      answer: 'Ş ş',
      explain: 'Töğri! 21-örinda «Ş ş» turadi (Quyoş, Şar, Şer).'
    };
  }
  if (entry.type === 'belgi') {
    return {
      title: 'Tutuq belgisi tekşiruvi',
      prompt: '«ʼ» tutuq belgisi qaysi sözda töğri işlatilgan?',
      options: shuffleArr(['Maʼno', 'Anor', 'Şar', 'Çoynak']),
      answer: 'Maʼno',
      explain: 'Töğri! «ʼ» — tutuq belgisi bölib, Maʼno, Aʼlo, Sanʼat kabi sözlarda qöllanadi.'
    };
  }
  const distractors = shuffleArr(LETTER_DATA.filter((l) => l.upper !== entry.upper && l.type !== 'belgi'))
    .slice(0, 3)
    .map((l) => l.example);
  const wordChoices = entry.words && entry.words.length ? entry.words : [entry.example];
  const answer = wordChoices[Math.floor(Math.random() * wordChoices.length)];
  const opts = shuffleArr([answer, ...distractors]);
  return {
    title: `${entry.num}-harf tekşiruvi`,
    prompt: `«${entry.upper} ${entry.lower}» harfi bilan boşlanadigan sözni tanlang:`,
    options: opts,
    answer,
    explain: `Barakalla! «${answer}» sözi ${entry.num}-harf «${entry.upper}» bilan boşlanadi.`
  };
}

function writeUzbekLetters(input: string): string {
  return input
    .replace(/[Oo]['‘’ʻʼ`]/g, pair => pair[0] === 'O' ? 'Ö' : 'ö')
    .replace(/[Gg]['‘’ʻʼ`]/g, pair => pair[0] === 'G' ? 'Ğ' : 'ğ')
    .replace(/sh/gi, pair => pair[0] === 'S' ? 'Ş' : 'ş')
    .replace(/ch/gi, pair => pair[0] === 'C' ? 'Ç' : 'ç');
}

function accentForEntry(entry: AlphabetEntry): string {
  if (entry.type === 'yangi') return '#5eead4';
  if (entry.type === 'belgi') return '#ffd166';
  if (entry.type === 'unli') return '#68b5ff';
  return '#a78bfa';
}

function findKidsItem(gameType: string, letter?: string) {
  return EDU_ITEMS.find((it) => it.gameType === gameType && (!letter || (it.config as { letter?: string }).letter === letter))
    || EDU_ITEMS.find((it) => it.gameType === gameType)
    || EDU_ITEMS[0];
}

function launchRelatedGame(entry: AlphabetEntry): void {
  if (entry.type === 'belgi') openEduGame(findKidsItem('punctuation'));
  else if (entry.type === 'yangi') openEduGame(findKidsItem(
    ({ 'Ç': 'snow-sled', 'Ö': 'forest-lamp', 'Ğ': 'flashlight-hunt' } as Record<string,string>)[entry.upper] || 'picture-hunt', entry.upper
  ));
  else if (entry.type === 'unli') openEduGame(findKidsItem('xylophone-notes'));
  else openEduGame(findKidsItem('letter-trace'));
}

export function createAlphabetView() {
  const section = document.getElementById('view-alphabet') as HTMLElement | null;
  const host = document.getElementById('alpha-host') as HTMLElement | null;

  if (!section || !host) {
    return {
      el: section || document.createElement('div'),
      enter() {},
      leave() {}
    };
  }
  const hostEl: HTMLElement = host;
  const LETTERS = orderCatalog(LETTER_DATA, 'letters', (letter) => letter.num);

  let activeIdea: IdeaId = SAVED_IDEA;
  let activeFilter: FilterId = 'all';
  let selectedIdx = 0;
  let matrixSubTab: 'trace' | 'check' = 'trace';
  let converterText = 'Choynak, shar, o‘rdak, g‘oz va maʼno';
  let expandedCardIdx: number | null = 0;
  let quizIdx = 0;
  let quizStreak = 0;
  let quizFeedback: { text: string; ok: boolean } | null = null;
  let isVisible = false;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let rafId = 0;
  let activeArtCanvases: Array<{ canvas: HTMLCanvasElement; art: string; accent: string; size: number }> = [];

  let quizTimer = 0;

  // Mini tracing state
  let traceStrokes: Array<Array<{ x: number; y: number }>> = [];
  let traceCanvasCleanup: (() => void) | null = null;

  const CARD_QUIZ_BANK = [
    { q: '22-örinda turgan harf qaysi?', opts: ['Ç ç', 'Ş ş', 'Ö ö', 'Ğ ğ'], a: 'Ç ç' },
    { q: '28 harfdan keyin alifboga nima qöşilgan?', opts: ['ʼ (tutuq belgisi)', 'Ng ng', 'Ş ş', 'Ç ç'], a: 'ʼ (tutuq belgisi)' },
    { q: '16-örinda qaysi harf turadi?', opts: ['16 · Ö ö', '15 · O o', '7 · Ğ ğ', '21 · Ş ş'], a: '16 · Ö ö' },
    { q: '21-örindagi harf qaysi?', opts: ['Ş ş (21)', 'Ç ç (22)', 'S s (20)', 'Ğ ğ (7)'], a: 'Ş ş (21)' },
    { q: '7-örindagi harf qaysi?', opts: ['Ğ ğ (7)', 'G g (6)', 'Q q (18)', 'Ö ö (16)'], a: 'Ğ ğ (7)' },
    { q: '«Quyosh» sözining töğri yozilişi:', opts: ['Quyoş', 'Quyos', 'Quyoch', 'Qöyoş'], a: 'Quyoş' },
    { q: '«Maʼno» sözida tutuq belgisi qanday qöyiladi?', opts: ['Maʼno', 'Mano', 'Mağno', 'Maçno'], a: 'Maʼno' },
    { q: '«Choynak» sözi qaysi harf bilan boşlanadi?', opts: ['Ç', 'Ş', 'T', 'Ğ'], a: 'Ç' },
    { q: '«Toğ» sözi oxirida qaysi harf yoziladi?', opts: ['ğ', 'g', 'q', 'ç'], a: 'ğ' },
    { q: 'Alifboda 1-örindagi unli harf qaysi?', opts: ['A a', 'O o', 'E e', 'I i'], a: 'A a' }
  ];
  let quizOrder = shuffleArr(CARD_QUIZ_BANK.map((_, i) => i));
  let shuffledQuizOpts = shuffleArr(CARD_QUIZ_BANK[quizOrder[0]].opts);

  function stopArtLoop() {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function startArtLoop() {
    stopArtLoop();
    if (!isVisible) return;
    let lastTick = 0;
    const tick = (now: number) => {
      rafId = 0;
      if (!isVisible) return;
      if (!document.hidden && !document.body.classList.contains('is-game-open') && (!lastTick || now - lastTick >= 42)) {
        lastTick = now;
        const t = now * 0.001;
        for (const item of activeArtCanvases) {
          if (!item.canvas.isConnected) continue;
          const ctx = item.canvas.getContext('2d');
          if (!ctx) continue;
          const w = item.canvas.width;
          const h = item.canvas.height;
          ctx.clearRect(0, 0, w, h);
          drawWord(ctx, LETTERS[selectedIdx].example, item.art, w / 2, h / 2, item.size, t, item.accent);
        }
      }
      if (isVisible && !reducedMotion.matches) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function attachMiniTracePad(canvas: HTMLCanvasElement, entry: AlphabetEntry) {
    if (traceCanvasCleanup) {
      traceCanvasCleanup();
      traceCanvasCleanup = null;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(240, rect.width || 320);
    const cssH = 164;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.height = cssH + 'px';

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Pre-render static ruled lines + ghost glyph into offscreen guide canvas
    const bgBuf = document.createElement('canvas');
    bgBuf.width = canvas.width;
    bgBuf.height = canvas.height;
    const bgCtx = bgBuf.getContext('2d');
    const day = isDayMode();
    if (bgCtx) {
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bgCtx.strokeStyle = day ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.12)';
      bgCtx.setLineDash([5, 5]);
      bgCtx.lineWidth = 1;
      [cssH * 0.24, cssH * 0.5, cssH * 0.78].forEach((y) => {
        bgCtx.beginPath();
        bgCtx.moveTo(16, y);
        bgCtx.lineTo(cssW - 16, y);
        bgCtx.stroke();
      });
      bgCtx.setLineDash([]);

      const label = entry.type === 'belgi' ? 'ʼ' : `${entry.upper} ${entry.lower}`;
      bgCtx.font = `800 ${entry.type === 'belgi' ? 110 : 78}px "Nunito", sans-serif`;
      bgCtx.textAlign = 'center';
      bgCtx.textBaseline = 'middle';
      bgCtx.fillStyle = day ? 'rgba(70, 51, 130, 0.13)' : 'rgba(182, 173, 249, 0.16)';
      bgCtx.fillText(label, cssW / 2, cssH / 2 + 4);
      bgCtx.strokeStyle = day ? 'rgba(76, 58, 157, 0.60)' : 'rgba(186, 176, 247, 0.68)';
      bgCtx.lineWidth = 1.5;
      bgCtx.setLineDash([4, 4]);
      bgCtx.strokeText(label, cssW / 2, cssH / 2 + 4);
      bgCtx.setLineDash([]);
    }

    let drawing = false;
    let currentStroke: Array<{ x: number; y: number }> = [];

    const drawPad = () => {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.drawImage(bgBuf, 0, 0, cssW, cssH);

      // User strokes
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 8;
      ctx.strokeStyle = day ? '#16665b' : '#87f7de';
      for (const s of traceStrokes) {
        if (s.length < 2) continue;
        ctx.beginPath();
        ctx.moveTo(s[0].x, s[0].y);
        for (let i = 1; i < s.length; i++) ctx.lineTo(s[i].x, s[i].y);
        ctx.stroke();
      }
      ctx.restore();
    };

    const getPt = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const onDown = (e: PointerEvent) => {
      e.preventDefault();
      drawing = true;
      currentStroke = [getPt(e)];
      traceStrokes.push(currentStroke);
      drawPad();
    };
    const onMove = (e: PointerEvent) => {
      if (!drawing) return;
      e.preventDefault();
      currentStroke.push(getPt(e));
      drawPad();
    };
    const onUp = () => {
      drawing = false;
    };

    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    drawPad();

    traceCanvasCleanup = () => {
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }

  function render() {
    clearTimeout(quizTimer);
    quizTimer = 0;
    if (traceCanvasCleanup) {
      traceCanvasCleanup();
      traceCanvasCleanup = null;
    }
    activeArtCanvases = [];

    const entry = LETTERS[selectedIdx] || LETTERS[0];
    const accent = accentForEntry(entry);

    const ideaTabs: Array<{ id: IdeaId; label: string; desc: string }> = [
      { id: 'matrix', label: 'Harflar', desc: 'Tanla va yoz' },
      { id: 'strip', label: 'Lenta', desc: 'Soliştir' },
      { id: 'cards', label: 'Kartalar', desc: 'Özingni sina' }
    ];

    hostEl.innerHTML = '';

    const shell = document.createElement('div');
    shell.className = 'alpha-studio-shell';

    // Top Studio Header + 3-Concept Switcher
    const header = document.createElement('header');
    header.className = 'alpha-studio-head';
    header.innerHTML = `
      <div class="alpha-studio-heading">${emblem('letters')}<div class="alpha-head-title-wrap">
        <h1 class="alpha-head-title">${ct('alphabet_title')} <span class="alpha-count-tag">${ct('alphabet_count')}</span></h1>
        <p class="alpha-head-sub">Harfni tanla, rasmni ayt va yozib kör.</p>
      </div>
      </div>
      <div class="alpha-idea-switcher" role="tablist" aria-label="Alifbo maşqlari">
        ${ideaTabs
          .map(
            (tab) => `
          <button type="button" class="alpha-idea-btn quest-selector ${activeIdea === tab.id ? 'is-active' : ''}" data-idea="${tab.id}" role="tab" aria-selected="${activeIdea === tab.id}">
            ${emblem(tab.id === 'matrix' ? 'letters' : tab.id === 'strip' ? 'special' : 'memory')}<strong>${tab.label}</strong>
            <span>${tab.desc}</span>
          </button>`
          )
          .join('')}
      </div>
    `;
    shell.appendChild(header);

    header.querySelectorAll('.alpha-idea-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = (btn as HTMLElement).dataset.idea as IdeaId;
        if (!next || next === activeIdea) return;
        activeIdea = next;
        if (!inGroup(LETTERS[selectedIdx], activeFilter)) activeFilter = 'all';
        traceStrokes = [];
        try {
          localStorage.setItem(IDEA_KEY, next);
        } catch {}
        render();
      });
    });

    // Render active design idea
    if (activeIdea === 'matrix') {
      renderMatrixIdea(shell, entry, accent);
    } else if (activeIdea === 'strip') {
      renderStripIdea(shell, entry, accent);
    } else {
      renderCardsIdea(shell);
    }

    // Integrated Language & Alphabet Mini-Games + 2-Player PvP Duel Dock
    renderIntegratedLanguageGames(shell, entry);

    hostEl.appendChild(shell);
    startArtLoop();
  }

  function renderIntegratedLanguageGames(shell: HTMLElement, entry: AlphabetEntry) {
    const letter = entry.type === 'belgi' ? 'ʼ' : entry.upper;
    const words = getLetterWords(letter);
    const samples = words.slice(0, 6).map((w: { word: string }) => w.word).join(' · ');
    const baseItem = {
      id: 900 + entry.num,
      category: 'Alifbo',
      year: 'Harf asasi',
      accent: accentForEntry(entry),
      art: entry.art,
      bg: 'prism'
    };

    const duelItem = () => ({
      ...baseItem,
      glyph: '1v1',
      subGlyph: 'Ikki o‘yinchi, bir ekran',
      title: `«${letter}» Tez Duel`,
      desc: `${letter} harfiga mos sözlar bilan jonli duel.`,
      gameType: 'pvp-duel',
      config: { track: 'lang', letter, words, directPvp: true }
    });

    const modeItem = (mode: (typeof LETTER_GAME_MODES)[number], directPvp: boolean) => {
      const isDuel = mode.id === 'pvp';
      return {
        ...baseItem,
        glyph: mode.glyph,
        subGlyph: mode.sub,
        title: `${letter} · ${mode.title}`,
        desc: `${letter} harfiga mos ${mode.title.toLocaleLowerCase('uz')} maşqi. Namunalar: ${samples}`,
        gameType: isDuel ? 'pvp-duel' : 'letter-lab',
        config: isDuel
          ? { track: 'lang', letter, words, directPvp: true }
          : { letter, mode: mode.id, words, directPvp }
      };
    };

    const dock = document.createElement('section');
    dock.className = 'alpha-games-dock';
    dock.setAttribute('aria-label', `«${letter}» harfiga mos o‘yinlar`);

    dock.innerHTML = `
      <div class="alpha-games-head">
        <div>
          <h2 class="alpha-games-title">«${letter}» harfiga ${LETTER_GAME_MODES.length} ta o‘yin</h2>
          <p class="alpha-games-sub">Namunalar: ${samples}</p>
        </div>
        <button type="button" class="edu-btn-primary alpha-pvp-cta" id="alpha-pvp-duel-btn">1v1 ${ct('pvp')}</button>
      </div>
      <div class="alpha-games-grid"></div>
    `;

    dock.querySelector('#alpha-pvp-duel-btn')?.addEventListener('click', () => openEduGame(duelItem()));

    const grid = dock.querySelector('.alpha-games-grid') as HTMLElement;
    LETTER_GAME_MODES.forEach((mode) => {
      const card = document.createElement('div');
      card.className = 'alpha-game-card';
      card.innerHTML = `
        <button type="button" class="alpha-game-btn" data-role="play">
          ${emblem(mode.id === 'pvp' ? 'duel' : 'letters')}
          <span class="alpha-game-info">
            <strong>${mode.title}</strong>
            <small>${mode.sub}</small>
          </span>
          <span class="alpha-game-go" aria-hidden="true">→</span>
        </button>
        <button type="button" class="alpha-game-pvp-btn" data-role="pvp" title="${ct('pvp')}" aria-label="${mode.title} uchun ${ct('pvp')}">1v1</button>
      `;
      card.querySelector('[data-role="play"]')?.addEventListener('click', () => openEduGame(modeItem(mode, false)));
      card.querySelector('[data-role="pvp"]')?.addEventListener('click', () => openEduGame(modeItem(mode, true)));
      grid.appendChild(card);
    });

    shell.appendChild(dock);
  }

  // ── IDEA 1: Glass Matrix (29 cells) + Interactive Practice Stage ──────────
  function renderMatrixIdea(shell: HTMLElement, entry: AlphabetEntry, accent: string) {
    const filters: Array<{ id: FilterId; label: string }> = [
      { id: 'all', label: 'Hammasi' },
      { id: 'yangi', label: 'Ö · Ğ · Ş · Ç' },
      { id: 'unli', label: 'Unlilar' },
      { id: 'undosh', label: 'Undoşlar' },
      { id: 'belgi', label: 'Tutuq belgisi' }
    ];

    const filterRow = document.createElement('div');
    filterRow.className = 'alpha-filter-row';
    filters.forEach((f) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `alpha-filter-btn ${activeFilter === f.id ? 'is-active' : ''}`;
      b.textContent = f.label + ' (' + LETTERS.filter(l => inGroup(l, f.id)).length + ')';
      b.setAttribute('aria-pressed', String(activeFilter === f.id));
      b.addEventListener('click', () => {
        activeFilter = f.id;
        if (f.id !== 'all' && !inGroup(LETTERS[selectedIdx], f.id)) {
          const firstMatch = LETTERS.findIndex((letter) => inGroup(letter, f.id));
          if (firstMatch >= 0) {
            selectedIdx = firstMatch;
            traceStrokes = [];
          }
        }
        render();
      });
      filterRow.appendChild(b);
    });
    shell.appendChild(filterRow);

    const gridLayout = document.createElement('div');
    gridLayout.className = 'alpha-matrix-layout';

    // Left: 29-letter numbered matrix
    const board = document.createElement('div');
    board.className = 'alpha-matrix-board';
    const filtered = activeFilter === 'all' ? LETTERS : LETTERS.filter((l) => inGroup(l, activeFilter));

    filtered.forEach((l) => {
      const idx = LETTERS.indexOf(l);
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.setAttribute('aria-pressed', String(idx === selectedIdx));
      cell.className = [
        'alpha-matrix-cell',
        idx === selectedIdx ? 'is-selected' : '',
        l.type === 'yangi' ? 'is-reformed' : '',
        l.type === 'belgi' ? 'is-mark' : ''
      ]
        .filter(Boolean)
        .join(' ');
      cell.innerHTML = `
        <canvas width="96" height="96" class="letter-picture" aria-hidden="true"></canvas>
        <span class="alpha-cell-num">${String(l.num).padStart(2, '0')}</span>
        <span class="alpha-cell-glyph">${l.type === 'belgi' ? 'ʼ' : `${l.upper} <small>${l.lower}</small>`}</span>
        <span class="alpha-cell-word">${l.example}</span>
      `;
      const picture = cell.querySelector('canvas')!.getContext('2d');
      if (picture) drawWord(picture, l.example, l.art, 48, 48, 82, .35, accentForEntry(l));
      cell.addEventListener('click', () => {
        selectedIdx = idx;
        traceStrokes = [];
        render();
        const next = hostEl.querySelector<HTMLElement>('.alpha-stage-card');
        if (matchMedia('(max-width: 960px)').matches) {
          next?.focus({ preventScroll: true });
          next?.scrollIntoView({ block: 'start' });
        } else hostEl.querySelector<HTMLButtonElement>('.alpha-matrix-cell.is-selected')?.focus({ preventScroll: true });
      });
      board.appendChild(cell);
    });

    // Right: Selected letter spotlight + mini write & form check
    const stage = document.createElement('aside');
    stage.className = 'alpha-stage-card';
    stage.tabIndex = -1;
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'letters-back';
    back.textContent = '↑ Harflarga qaytish';
    back.addEventListener('click', () => {
      const chosen = board.querySelector<HTMLButtonElement>('.is-selected');
      chosen?.focus({ preventScroll: true });
      chosen?.scrollIntoView({ block: 'center' });
    });
    stage.appendChild(back);

    const artWrap = document.createElement('div');
    artWrap.className = 'alpha-stage-top';

    const glyphBox = document.createElement('div');
    glyphBox.className = 'alpha-stage-hero';
    const displayPair = entry.type === 'belgi' ? 'ʼ' : `${entry.upper} ${entry.lower}`;
    glyphBox.innerHTML = `
      <div class="alpha-stage-meta">
        <span>${String(entry.num).padStart(2, '0')} / 29</span>
        <span>·</span>
        <span>${entry.type === 'belgi' ? 'Tutuq belgisi' : inGroup(entry, 'unli') ? 'Unli' : 'Undoş'}</span>
        ${entry.old ? `<span>· Avvalgi: <strong>${entry.old}</strong></span>` : ''}
      </div>
      <div class="alpha-stage-pair" style="--entry-accent:${accent}">${displayPair}</div>
      <div class="alpha-stage-words">
        ${(entry.words || [entry.example]).map((w) => `<span class="alpha-word-chip">${w}</span>`).join('')}
      </div>
    `;

    const artCanvas = document.createElement('canvas');
    artCanvas.width = 124;
    artCanvas.height = 124;
    artCanvas.className = 'alpha-stage-art';
    activeArtCanvases.push({ canvas: artCanvas, art: entry.art, accent, size: 96 });

    artWrap.append(glyphBox, artCanvas);
    stage.appendChild(artWrap);

    // Practice tabs: Yozib kör | Tekşiruv
    const subTabs = document.createElement('div');
    subTabs.className = 'alpha-subtabs';
    subTabs.innerHTML = `
      <button type="button" class="alpha-subtab ${matrixSubTab === 'trace' ? 'is-active' : ''}" data-sub="trace">Yozib ko‘r</button>
      <button type="button" class="alpha-subtab ${matrixSubTab === 'check' ? 'is-active' : ''}" data-sub="check">Tekshir</button>
      <button type="button" class="pill-btn alpha-open-game-btn">O‘ynash →</button>
    `;
    subTabs.querySelectorAll('[data-sub]').forEach((b) => {
      b.addEventListener('click', () => {
        matrixSubTab = (b as HTMLElement).dataset.sub as 'trace' | 'check';
        render();
      });
    });
    subTabs.querySelector('.alpha-open-game-btn')?.addEventListener('click', () => launchRelatedGame(entry));
    stage.appendChild(subTabs);

    const labBody = document.createElement('div');
    labBody.className = 'alpha-lab-body';

    if (matrixSubTab === 'trace') {
      const padCanvas = document.createElement('canvas');
      padCanvas.className = 'alpha-mini-pad';
      const padActions = document.createElement('div');
      padActions.className = 'alpha-pad-actions';
      padActions.innerHTML = `
        <span class="alpha-pad-hint">${entry.hint}</span>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="pill-btn" id="alpha-trace-prev" aria-label="Oldingi harf">←</button>
          <button type="button" class="pill-btn" id="alpha-trace-next" aria-label="Keyingi harf">→</button>
          <button type="button" class="pill-btn" id="alpha-clear-pad">Tozalash</button>
        </div>
      `;
      labBody.append(padCanvas, padActions);
      stage.appendChild(labBody);
      requestAnimationFrame(() => attachMiniTracePad(padCanvas, entry));
      for (const step of [-1, 1]) {
        const id = step < 0 ? '#alpha-trace-prev' : '#alpha-trace-next';
        const control = padActions.querySelector<HTMLButtonElement>(id)!;
        control.disabled = filtered.length < 2;
        control.addEventListener('click', () => {
          const position = (Math.max(0, filtered.indexOf(entry)) + step + filtered.length) % filtered.length;
          selectedIdx = LETTERS.indexOf(filtered[position]);
          traceStrokes = [];
          render();
          hostEl.querySelector<HTMLButtonElement>(id)?.focus({ preventScroll: true });
        });
      }
      padActions.querySelector('#alpha-clear-pad')?.addEventListener('click', () => {
        traceStrokes = [];
        attachMiniTracePad(padCanvas, entry);
      });
    } else {
      const schema = buildCheckForLetter(entry);
      const formBox = document.createElement('div');
      formBox.className = 'alpha-check-form';
      formBox.innerHTML = `
        <div class="alpha-check-prompt">${schema.prompt}</div>
        <div class="alpha-check-opts">
          ${schema.options.map((o) => `<button type="button" class="alpha-check-opt" data-val="${o}">${o}</button>`).join('')}
        </div>
        <div class="alpha-check-msg" id="alpha-check-msg" role="status"></div>
      `;
      formBox.querySelectorAll('.alpha-check-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = (btn as HTMLElement).dataset.val || '';
          const msgEl = formBox.querySelector('#alpha-check-msg') as HTMLElement;
          formBox.querySelectorAll('.alpha-check-opt').forEach((x) => x.classList.remove('is-correct', 'is-wrong'));
          if (val === schema.answer) {
            btn.classList.add('is-correct');
            msgEl.textContent = schema.explain;
            msgEl.dataset.feedback = 'correct';
          } else {
            btn.classList.add('is-wrong');
            msgEl.textContent = 'Yana bir marta urinib köring.';
            msgEl.dataset.feedback = 'wrong';
          }
        });
      });
      labBody.appendChild(formBox);
      stage.appendChild(labBody);
    }

    gridLayout.append(board, stage);
    shell.appendChild(gridLayout);
  }

  function renderUzbekConverter(shell: HTMLElement) {
    const conv = document.createElement('div');
    conv.className = 'alpha-converter-card';
    conv.innerHTML = `
      <div class="alpha-conv-head">
        <strong>Tört harfning yozilişi</strong>
        <div class="alpha-conv-presets">
          <button type="button" class="alpha-preset-btn" data-txt="Choynak, shahar, o'rdak, g'oz, ma'no">Namuna 1</button>
          <button type="button" class="alpha-preset-btn" data-txt="Quyosh chiqdi, bog'da a'lo dars">Namuna 2</button>
        </div>
      </div>
      <div class="alpha-conv-grid">
        <label class="alpha-conv-col">
          <span>Özbekça matn (Ch, Sh, O‘, G‘)</span>
          <input type="text" class="alpha-conv-input" maxlength="80" />
        </label>
        <div class="alpha-conv-col">
          <span>Natija (Ç, Ş, Ö, Ğ)</span>
          <div class="alpha-conv-output"></div>
        </div>
      </div>
    `;

    const inputEl = conv.querySelector('.alpha-conv-input') as HTMLInputElement;
    const outputEl = conv.querySelector('.alpha-conv-output') as HTMLElement;
    inputEl.value = converterText;
    outputEl.textContent = writeUzbekLetters(converterText);

    inputEl.addEventListener('input', () => {
      converterText = inputEl.value;
      outputEl.textContent = writeUzbekLetters(converterText) || '—';
    });

    conv.querySelectorAll('.alpha-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = (btn as HTMLElement).dataset.txt || '';
        converterText = val;
        inputEl.value = val;
        outputEl.textContent = writeUzbekLetters(val);
      });
    });
    shell.appendChild(conv);
  }

  // ── IDEA 2: Editorial Spotlight Strip + Old-to-New Live Converter ─────────
  function renderStripIdea(shell: HTMLElement, entry: AlphabetEntry, accent: string) {
    const spotlight = document.createElement('div');
    spotlight.className = 'alpha-spotlight';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'alpha-nav-arrow';
    prevBtn.textContent = '←';
    prevBtn.setAttribute('aria-label', 'Oldingi harf');
    prevBtn.addEventListener('click', () => {
      selectedIdx = (selectedIdx - 1 + LETTERS.length) % LETTERS.length;
      render();
    });

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'alpha-nav-arrow';
    nextBtn.textContent = '→';
    nextBtn.setAttribute('aria-label', 'Keyingi harf');
    nextBtn.addEventListener('click', () => {
      selectedIdx = (selectedIdx + 1) % LETTERS.length;
      render();
    });

    const center = document.createElement('div');
    center.className = 'alpha-spot-center';

    const artCanvas = document.createElement('canvas');
    artCanvas.width = 148;
    artCanvas.height = 148;
    artCanvas.className = 'alpha-spot-art';
    activeArtCanvases.push({ canvas: artCanvas, art: entry.art, accent, size: 112 });

    const info = document.createElement('div');
    info.className = 'alpha-spot-info';
    info.innerHTML = `
      <div class="alpha-spot-pos">Tartib raqami: <strong>${String(entry.num).padStart(2, '0')} / 29</strong></div>
      <div class="alpha-spot-diff">
        ${entry.old ? `<span class="alpha-diff-old">${entry.old}</span><span class="alpha-diff-arrow">→</span>` : ''}
        <span class="alpha-diff-new">${entry.type === 'belgi' ? 'ʼ' : `${entry.upper} ${entry.lower}`}</span>
      </div>
      <p class="alpha-spot-hint">${entry.hint}</p>
      <div class="alpha-stage-words">
        ${(entry.words || [entry.example]).map((w) => `<span class="alpha-word-chip">${w}</span>`).join('')}
      </div>
    `;

    const actionCol = document.createElement('div');
    actionCol.className = 'alpha-spot-actions';
    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'edu-btn-primary';
    playBtn.textContent = 'Bu harf bilan öyin →';
    playBtn.addEventListener('click', () => launchRelatedGame(entry));
    actionCol.appendChild(playBtn);

    center.append(artCanvas, info, actionCol);
    spotlight.append(prevBtn, center, nextBtn);
    shell.appendChild(spotlight);

    if (getContentLang() === 'uz') renderUzbekConverter(shell);

    // Horizontal tactile dock strip (1..29)
    const stripWrap = document.createElement('div');
    stripWrap.className = 'alpha-strip-dock';
    LETTERS.forEach((l, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `alpha-strip-item ${i === selectedIdx ? 'is-active' : ''} ${l.old ? 'is-special' : ''}`;
      btn.innerHTML = `<small>${String(l.num).padStart(2, '0')}</small><strong>${l.upper}</strong>`;
      btn.addEventListener('click', () => {
        selectedIdx = i;
        render();
      });
      stripWrap.appendChild(btn);
    });
    shell.appendChild(stripWrap);

    requestAnimationFrame(() => {
      const act = stripWrap.querySelector('.is-active') as HTMLElement | null;
      act?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });
  }

  // ── IDEA 3: Quick Test & Full 28-Letter + ʼ Interactive Shelf ───────────
  function renderCardsIdea(shell: HTMLElement) {
    // Quick 1-click Quiz Challenge + Complete 29-item Interactive List
    const lowerGrid = document.createElement('div');
    lowerGrid.className = 'alpha-cards-lower';

    // Mini Quiz Box
    const realQIdx = quizOrder[quizIdx % quizOrder.length];
    const qData = CARD_QUIZ_BANK[realQIdx];
    const quizCard = document.createElement('div');
    quizCard.className = 'alpha-quiz-card';
    quizCard.innerHTML = `
      <div class="alpha-quiz-head">
        <strong>Tez savol (${(quizIdx % quizOrder.length) + 1} / ${quizOrder.length})</strong>
        <span class="alpha-streak">★ ${quizStreak}</span>
      </div>
      <p class="alpha-quiz-q">${qData.q}</p>
      <div class="alpha-check-opts">
        ${shuffledQuizOpts.map((o) => `<button type="button" class="alpha-check-opt" data-val="${o}">${o}</button>`).join('')}
      </div>
      <div class="alpha-check-msg" data-feedback="${quizFeedback ? (quizFeedback.ok ? 'correct' : 'wrong') : ''}">${quizFeedback ? quizFeedback.text : ''}</div>
    `;
    quizCard.querySelectorAll('.alpha-check-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = (btn as HTMLElement).dataset.val || '';
        if (val === qData.a) {
          quizStreak++;
          quizFeedback = { text: 'Töğri javob! Keyingi savolga ötamiz.', ok: true };
          render();
          clearTimeout(quizTimer);
          quizTimer = window.setTimeout(() => {
            quizTimer = 0;
            quizIdx++;
            if (quizIdx % quizOrder.length === 0) {
              const last = quizOrder[quizOrder.length - 1];
              quizOrder = shuffleArr(CARD_QUIZ_BANK.map((_, i) => i));
              if (quizOrder[0] === last && quizOrder.length > 1) {
                [quizOrder[0], quizOrder[1]] = [quizOrder[1], quizOrder[0]];
              }
            }
            const nextQ = CARD_QUIZ_BANK[quizOrder[quizIdx % quizOrder.length]];
            shuffledQuizOpts = shuffleArr(nextQ.opts);
            quizFeedback = null;
            if (isVisible && activeIdea === 'cards') render();
          }, 950);
        } else {
          quizStreak = 0;
          quizFeedback = { text: 'Töğri javobni qayta tanlab köring.', ok: false };
          render();
        }
      });
    });

    // Full 29-item Compact Reference Shelf (clickable to trace directly)
    const refCard = document.createElement('div');
    refCard.className = 'alpha-ref-card';
    const refTitle = document.createElement('div');
    refTitle.className = 'alpha-ref-head';
    refTitle.innerHTML = '<strong>Töliq 28 harf + ʼ tartibi</strong><span>Bosing → yozib köring</span>';
    refCard.appendChild(refTitle);

    const refList = document.createElement('div');
    refList.className = 'alpha-ref-grid';
    LETTERS.forEach((l, i) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = `alpha-ref-row ${expandedCardIdx === i ? 'is-active' : ''} ${l.old ? 'is-special' : ''}`;
      row.innerHTML = `
        <span class="alpha-ref-num">${l.num}.</span>
        <strong class="alpha-ref-glyph">${l.type === 'belgi' ? 'ʼ' : `${l.upper} ${l.lower}`}</strong>
        <span class="alpha-ref-ex">${l.example}</span>
      `;
      row.addEventListener('click', () => {
        expandedCardIdx = i;
        selectedIdx = i;
        openEduGame({ ...EDU_ITEMS[1], config: { ...(EDU_ITEMS[1].config || {}), startLetter: l.upper } });
      });
      refList.appendChild(row);
    });
    refCard.appendChild(refList);

    lowerGrid.append(quizCard, refCard);
    shell.appendChild(lowerGrid);
  }

  // Re-render pad stroke colors cleanly on Day/Night toggle
  onThemeChange(() => {
    if (isVisible) render();
  });

  // Keyboard ← / → support in Strip mode
  window.addEventListener('keydown', (e) => {
    if (!isVisible || activeIdea !== 'strip' || document.body.classList.contains('is-game-open')) return;
    if ((document.activeElement as HTMLElement)?.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') {
      selectedIdx = (selectedIdx + 1) % LETTERS.length;
      render();
    } else if (e.key === 'ArrowLeft') {
      selectedIdx = (selectedIdx - 1 + LETTERS.length) % LETTERS.length;
      render();
    }
  });

  return {
    el: section,
    enter() {
      isVisible = true;
      window.addEventListener('alif:lang', render);
      render();
    },
    leave() {
      isVisible = false;
      window.removeEventListener('alif:lang', render);
      clearTimeout(quizTimer);
      quizTimer = 0;
      stopArtLoop();
      if (traceCanvasCleanup) {
        traceCanvasCleanup();
        traceCanvasCleanup = null;
      }
    }
  };
}
