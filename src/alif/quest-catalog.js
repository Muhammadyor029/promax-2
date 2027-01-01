import { mountReviewDesk } from './review-desk.js';
import { styleGame } from './game-experience.js';
import { forGrade, selectGrade } from './game-grades.js';
import { catalogGlass } from './catalog-glass.js';
import { portalAnimator } from './portal-art.js';
import { emblem } from './quest-emblems.js';
import { createPortalLaunch } from './portal-launch.js';
import { openEduGame, isEduGameOpen } from './edu-engine.js';

const families = {
  letters: [5, 6, 7, 29, 39, 55],
  math: [15, 16, 17, 18, 19, 20, 21, 37, 46, 49, 52, 53, 56, 57, 60, 61, 62],
  numbers: [10, 11, 12, 13, 14, 34],
  memory: [23, 38, 44],
  logic: [25, 26, 27, 31, 42, 45, 48, 51, 58],
  drawing: [2, 43, 50],
  words: [8, 9, 28, 30, 36, 47, 54, 59],
  special: [1, 3, 4, 22, 32, 33, 35],
  duel: [24, 40, 41]
};

const familyById = new Map(Object.entries(families).flatMap(([family, ids]) => ids.map(id => [id, family])));

const insignia = {
  all: '<path d="M24 5 28 19 43 24 28 29 24 43 20 29 5 24 20 19ZM12 12 18 15 15 18ZM36 12 30 15 33 18ZM12 36 18 33 15 30ZM36 36 30 33 33 30Z"/><path fill="#414980" d="M24 16 28 24 24 32 20 24Z"/>',
  alphabet: '<path fill-rule="evenodd" d="M24 6 37 34 42 36V38H26V36L30 34 28 29H17L15 34 19 36V38H6V36L11 34ZM23 16 18 26H27Z"/><path d="M34 6 36 11 41 13 36 15 34 20 32 15 27 13 32 11Z"/>',
  letters: '<path fill-rule="evenodd" d="M24 5 40 38H28L30 35 28 30H18L16 35 19 38H7L11 34ZM23 18 19 27H27Z"/><path d="M24 31 27 36 24 41 21 36Z"/>',
  words: '<path d="M5 14Q14 13 22 19V37Q14 31 5 32ZM43 14Q34 13 26 19V37Q34 31 43 32ZM24 4 26 10 31 12 26 14 24 18 22 14 17 12 22 10Z"/><path stroke="#414980" fill="none" d="M9 20Q15 20 19 23M9 24Q15 24 19 27M39 20Q33 20 29 23M39 24Q33 24 29 27"/>',
  numbers: '<path d="M17 7H22L20 16H29L31 7H36L34 16H41V21H33L31 27H38V32H30L28 41H23L25 32H16L14 41H9L11 32H5V27H12L14 21H7V16H15ZM19 21 17 27H26L28 21Z" fill-rule="evenodd"/>',
  sum: '<path d="M24 5 28 10 27 21 38 20 43 24 38 28 27 27 28 38 24 43 20 38 21 27 10 28 5 24 10 20 21 21 20 10Z"/>',
  difference: '<path d="M5 24 12 19 24 21 36 19 43 24 36 29 24 27 12 29ZM24 8 27 13 24 18 21 13ZM24 30 27 35 24 40 21 35Z"/>',
  math: '<path d="M5 12H11V6H15V12H21V16H15V22H11V16H5ZM27 12H43V16H27ZM8 26 14 31 19 26 22 29 17 34 22 39 19 42 14 37 8 42 5 39 10 34 5 29ZM27 32H43V36H27Z"/><circle cx="35" cy="27" r="2.4"/><circle cx="35" cy="41" r="2.4"/>',
  logic: '<path d="M7 12H18A6 6 0 1 1 30 12H37V21C45 17 45 35 37 31V39H26C32 30 14 30 20 39H7V30C15 34 15 17 7 21Z"/>',
  duel: '<path d="M7 6 15 8 34 29 39 26 41 29 37 33 42 38 38 42 33 37 29 41 26 39 29 34 8 15Z"/><path d="M41 6 33 8 25 18 30 23 40 15ZM18 25 14 29 9 26 7 29 11 33 6 38 10 42 15 37 19 41 22 39 19 34 23 30Z"/>',
  drawing: '<path d="M41 5C35 6 25 12 17 24L24 31C35 22 41 11 41 5ZM14 26C6 29 13 35 4 39Q20 44 22 33Z"/><path d="M12 6 14 11 19 13 14 15 12 20 10 15 5 13 10 11ZM36 27 38 32 43 34 38 36 36 41 34 36 29 34 34 32Z"/>',
  wheel: '<path d="M24 7 28 17 24 21 20 17ZM41 24 31 28 27 24 31 20ZM24 41 28 31 24 27 20 31ZM7 24 17 28 21 24 17 20ZM12 12 19 15 15 19ZM36 12 29 15 33 19ZM12 36 19 33 15 29ZM36 36 29 33 33 29Z"/><circle cx="24" cy="24" r="17" fill="none" stroke="currentColor" stroke-width="2.5"/>'
};

const crests = new Map([
  ['Alifbo','letters'], ['Öqiş','words'], ['Raqamlar','numbers'],
  ['Qöşiş','sum'], ['Ayiriş','difference'], ['Matematika','math'], ['Mantiq','logic'],
  ['Sinov','duel'], ['Ijod','drawing'], ['Tanlov','wheel']
]);

function categoryEmblem(name) {
  return `<svg class="quest-insignia" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" focusable="false">${insignia[crests.get(name)] || insignia.all}</svg>`;
}

const labels = {
  uz: ['Öyinlar', 'Sinfingni tanla va öyna!', 'Öyin qidiriş', 'Hammasi', 'Barça darajalar', 'Toifa', 'Daraja', 'Mos öyin topilmadi.'],
  kaa: ['Oyınlar', 'Klasıńdı sayla hám oyna!', 'Oyın izlew', 'Hámmesi', 'Barlıq dárejeler', 'Kategoriya', 'Dáreje', 'Sáykes oyın tabılmadı.'],
  ru: ['Игры', 'Выбери класс и играй!', 'Поиск игр', 'Все', 'Все уровни', 'Категория', 'Уровень', 'Игры не найдены.'],
  en: ['Games', 'Choose your grade and play!', 'Search games', 'All', 'All levels', 'Category', 'Level', 'No matching games.']
};
const normalize = value => value.toLocaleLowerCase('uz').replace(/[ʻ‘’`ʼ]/g, "'").replace(/ş/g,'sh').replace(/ç/g,'ch').replace(/ö/g,"o'").replace(/ğ/g,"g'");

export function createQuestCatalog(section, items) {
  section.classList.add('quest-catalog');
  section.innerHTML = `
    <main class="quest-catalog-shell">
      <header class="quest-page-title">
        <h1></h1><p></p>
      </header>
      <div class="quest-catalog-tools">
        <label class="quest-search">${emblem('search')}<input type="search" autocomplete="off" id="proj-search-input"></label>
        <label class="quest-level"><span></span><select id="quest-level"></select></label>
      </div>
      <div class="grade-picker" role="group"></div>
      <button type="button" class="filter-toggle" aria-controls="quest-filter-box" aria-expanded="false">
        <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.7" fill="none"><path d="M3 7H9M15 7H21M3 17H12M18 17H21"/><circle cx="12" cy="7" r="3"/><circle cx="15" cy="17" r="3"/></svg>
        <span></span>
      </button>
      <div id="quest-filter-box" hidden><div class="quest-filters" role="group"></div></div>
      <div class="quest-count-row">
        <output class="quest-count" aria-live="polite"></output>
        <button type="button" class="quest-review-button" aria-haspopup="dialog" aria-controls="review-desk">${emblem('letters')}<span></span></button>
      </div>
      <p class="quest-empty" hidden></p>
      <div class="quest-portals"></div>
    </main>`;

  const input = section.querySelector('input');
  const level = section.querySelector('select');
  const filters = section.querySelector('.quest-filters');
  const toggle = section.querySelector('.filter-toggle');
  const panel = section.querySelector('#quest-filter-box');
  panel.prepend(section.querySelector('.quest-level'));
  function showFilters(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded',String(open));
  }
  toggle.addEventListener('click',()=>showFilters(panel.hidden));
  panel.addEventListener('keydown',event=>{
    if(event.key==='Escape') {showFilters(false);toggle.focus();}
  });
  const count = section.querySelector('output');
  const empty = section.querySelector('.quest-empty');
  const grid = section.querySelector('.quest-portals');
  function addLevel(value) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    level.append(option);
    return option;
  }
  const allOption = addLevel('');
  for (const year of new Set(items.map(item => item.year))) addLevel(year);

  let category = '';
  const picker = section.querySelector('.grade-picker');
  const requested = Number(new URLSearchParams(window.location?.search).get('sinf'));
  let grade = [1,2,3,4].includes(requested) ? requested : 0;
  selectGrade(grade);
  const gradeButtons = [0,1,2,3,4].map(value => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.grade = String(value);
    button.addEventListener('click', () => {
      grade = value;
      selectGrade(grade);
      category = '';
      input.value = '';
      level.selectedIndex = 0;
      showFilters(false);
      if (window.history?.replaceState && window.location?.href) {
        const url = new URL(window.location.href);
        if (grade) url.searchParams.set('sinf',String(grade));
        else url.searchParams.delete('sinf');
        window.history.replaceState(window.history.state,'',url);
      }
      arrange();
      update();
    });
    picker.append(button);
    return button;
  });
  const categoryButtons = new Map();
  for (const name of ['', ...new Set(items.map(item => item.category))]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'quest-selector';
    button.innerHTML = categoryEmblem(name) + '<span></span>';
    button.lastElementChild.textContent = name;
    button.addEventListener('click', () => {
      category = name;
      showFilters(false);
      toggle.focus({preventScroll:true});
      update();
    });
    filters.append(button);
    categoryButtons.set(name, button);
  }

  let selectedCard = null;
  const launch = createPortalLaunch();
  const review = mountReviewDesk(section, section.querySelector('.quest-review-button'), () => launch.cancel());
  const glass = catalogGlass(section);
  const animation = portalAnimator(section);
  const fragment = document.createDocumentFragment();
  const cards = items.map((item, index) => {
    const family = familyById.get(item.id) || 'special';
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'quest-portal';
    card.dataset.family = family;
    styleGame(card,item);
    card.dataset.gameId = String(item.id);
    card.setAttribute('aria-haspopup', 'dialog');
    card.style.setProperty('--portal-delay', Math.min(index, 9) * 42 + 'ms');
    card.innerHTML = `
      <span class="quest-portal-window">
        <span class="quest-portal-pane" aria-hidden="true"></span>
        <small></small>
        <canvas class="quest-portal-art" width="1" height="1" aria-hidden="true"></canvas>
      </span>
      <span class="quest-portal-caption"><strong></strong><span></span></span>`;
    card.querySelector('strong').textContent = item.title;
    card.querySelector('small').textContent = item.category + (item.grade ? ' · ' + item.grade + '-sinf' : '');
    card.querySelector('.quest-portal-caption > span').textContent = item.subGlyph;
    animation.add(card,item);
    card.addEventListener('click', () => {
      if (launch.light || isEduGameOpen()) return;
      if (selectedCard !== card) {
        selectedCard?.classList.remove('is-selected');
        selectedCard?.removeAttribute('aria-current');
        selectedCard = card;
        card.classList.add('is-selected');
        card.setAttribute('aria-current', 'true');
      }
      launch.start(card, () => {
        if (!card.hidden && !isEduGameOpen()) openEduGame(item);
      });
    });
    fragment.append(card);
    const haystack = normalize([item.title, item.subGlyph, item.desc, item.category, item.year, item.glyph].join(' '));
    return { card, item, haystack };
  });
  grid.append(fragment);
  function arrange() {
    const order = grade ? [...cards].sort((a,b) => Number(b.item.grade===grade)-Number(a.item.grade===grade)) : cards;
    for (const {card} of order) grid.append(card);
  }
  if (grade) arrange();

  function update() {
    launch.cancel();
    const query = normalize(input.value.trim());
    let visible = 0;
    const available = items.filter(item => forGrade(item,grade));
    gradeButtons.forEach((button,i) => button.setAttribute('aria-pressed',String(grade===i)));
    for (const [name, button] of categoryButtons) {
      button.hidden = Boolean(name) && !available.some(item => item.category === name);
      button.setAttribute('aria-pressed',String(name === category));
    }
    for (const option of level.querySelectorAll('option')) {
      if (option !== allOption) option.hidden = !available.some(item => item.year === option.value);
    }
    for (const { card, item, haystack } of cards) {
      const show = forGrade(item,grade) && (!category || category === item.category) && (!level.value || level.value === item.year) && haystack.includes(query);
      card.hidden = !show;
      if (show) visible++;
    }
    describeFilter();
    count.textContent = visible + ' / ' + available.length;
    empty.hidden = visible > 0;
    animation.refresh();
  }
  function describeFilter() {
    const label = ({en:'Filters',ru:'Фильтры',kaa:'Súzgi'})[window.__alifLang] || 'Saralaş';
    toggle.querySelector('span').textContent = [category,level.value].filter(Boolean).join(' · ') || label;
    toggle.classList.toggle('has-filter',Boolean(category || level.value));
  }
  function localize() {
    describeFilter();
    review.sync();
    const copy = labels[window.__alifLang] || labels.uz;
    section.querySelector('h1').textContent = copy[0];
    section.querySelector('.quest-page-title p').textContent = copy[1];
    const lang = window.__alifLang;
    picker.setAttribute('aria-label',({en:'Grade',ru:'Класс',kaa:'Klass'})[lang] || 'Sinf');
    gradeButtons.forEach((button,i)=>{
      button.textContent = !i ? copy[3] : lang==='en' ? 'Grade '+i : lang==='ru' ? i+' кл.' : i+(lang==='kaa'?'-klass':'-sinf');
    });
    input.placeholder = copy[2];
    input.setAttribute('aria-label', copy[2]);
    categoryButtons.get('').lastElementChild.textContent = copy[3];
    allOption.textContent = copy[4];
    filters.setAttribute('aria-label', copy[5]);
    section.querySelector('.quest-level span').textContent = copy[6];
    empty.textContent = copy[7];
  }

  input.addEventListener('input', update);
  level.addEventListener('change', update);
  localize();
  update();
  return {
    el: section,
    enter() { review.enter(); glass.enter(); animation.enter(); window.addEventListener('alif:lang', localize); },
    leave() { review.leave(); launch.cancel(); glass.leave(); animation.leave(); window.removeEventListener('alif:lang', localize); }
  };
}
