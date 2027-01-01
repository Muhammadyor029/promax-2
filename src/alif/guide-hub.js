import { penguinArt, seasonForMonth } from './penguin.js';
import { scenePaths } from './routes.ts';
import { t, st } from './senior-content.js';

const labels = {
  uz: {
    chapters: 'Yöriqnoma bölimlari', previous: 'Oldingi bölim', next: 'Keyingi bölim', help: 'Qanday öynayman?',
    intro: 'Kiriş', heading: 'Qirov bilan örgan', start: 'Bölimni tanla yoki matnni yon tomonga sur.',
    introNote: 'Harflarni örgan, misol yeç yoki öyin tanla.', open: 'Bölimni oçiş'
  },
  kaa: {
    chapters: 'Qollanba bólimleri', previous: 'Aldıńǵı bólim', next: 'Keyingi bólim', help: 'Qalay oynayman?',
    intro: 'Kirisiw', heading: 'Qirov menen úyren', start: 'Bólimdi sayla yamasa tekstti jıljıt.',
    introNote: 'Háriplerdi úyren, mısal shesh yamasa oyın sayla.', open: 'Bólimdi ashıw'
  },
  ru: {
    chapters: 'Разделы инструкции', previous: 'Предыдущий раздел', next: 'Следующий раздел', help: 'Как играть?',
    intro: 'Начало', heading: 'Учись с Кировом', start: 'Выбери раздел или листай текст в сторону.',
    introNote: 'Учи буквы, решай примеры и выбирай игры.', open: 'Открыть раздел'
  },
  en: {
    chapters: 'Guide chapters', previous: 'Previous chapter', next: 'Next chapter', help: 'How to play?',
    intro: 'Start', heading: 'Learn with Qirov', start: 'Choose a chapter or swipe the text sideways.',
    introNote: 'Learn letters, solve a problem or choose a game.', open: 'Open chapter'
  }
};

export function createGuideHub(section) {
  const track = section.querySelector('.guide-track');
  const portrait = section.querySelector('.guide-qirov-stage');
  const controls = section.querySelector('.guide-chapter-controls');
  const labelsBar = controls.querySelector('.guide-chapter-labels');
  const previous = controls.querySelector('[data-step="-1"]');
  const next = controls.querySelector('[data-step="1"]');
  const help = section.querySelector('.guide-open-label');
  const noMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let chapters = [];
  let active = 0;
  let frame = 0;
  let wheelTime = -Infinity;
  let wheelTravel = 0;
  let drag = null;
  let suppressClick = false;

  function setActive(index) {
    if (active === index && controls.dataset.chapter === String(index)) return;
    active = index;
    controls.dataset.chapter = String(index);
    section.dataset.guideChapter = String(index);
    previous.disabled = index === 0;
    next.disabled = index === chapters.length - 1;
    for (const [key, chapter] of chapters.entries()) {
      if (key === index) chapter.button.setAttribute('aria-current', 'step');
      else chapter.button.removeAttribute('aria-current');
      if (chapter.link) chapter.link.tabIndex = key === index ? 0 : -1;
    }
  }

  function nearest() {
    const position = track.scrollLeft;
    let index = 0;
    for (let i = 1; i < chapters.length; i++) {
      if (Math.abs(chapters[i].article.offsetLeft - position) < Math.abs(chapters[index].article.offsetLeft - position)) index = i;
    }
    return index;
  }

  function jump(index, smooth = true) {
    const selected = Math.min(chapters.length - 1, Math.max(0, index));
    const target = chapters[selected];
    if (!target) return;
    track.scrollTo({left: target.article.offsetLeft, behavior: smooth && !noMotion.matches ? 'smooth' : 'auto'});
    setActive(selected);
  }

  function render() {
    const copy = labels[window.__alifLang] || labels.uz;
    const pages = [
      {label: copy.intro, title: copy.heading, note: copy.start, detail: copy.introNote, supporting: st('short')},
      {label: t('nav_letters'), title: t('nav_letters'), note: st('about'), detail: 'Ğoz · Ördak · Şar · Çana', link: scenePaths.alphabet},
      {label: t('math'), title: t('math'), note: st('mathBody'), detail: t('counting') + ' · ' + t('geometry'), link: scenePaths.math},
      {label: t('nav_games'), title: t('nav_games'), note: st('chapter2Body'), detail: st('stats'), link: scenePaths.projects}
    ];
    help.textContent = copy.help;
    controls.setAttribute('aria-label',copy.chapters);
    track.setAttribute('aria-label',copy.chapters);
    previous.setAttribute('aria-label',copy.previous);
    next.setAttribute('aria-label',copy.next);
    track.replaceChildren();
    labelsBar.replaceChildren();

    chapters = pages.map((page,index) => {
      const article = document.createElement('article');
      article.className = 'guide-chapter';
      article.id = 'guide-chapter-' + index;
      article.innerHTML = '<div class="guide-chapter-heading"><p></p></div><div class="guide-chapter-detail"><strong></strong></div>';
      const title = document.createElement(index === 0 ? 'h1' : 'h2');
      title.textContent = page.title;
      article.querySelector('.guide-chapter-heading').prepend(title);
      article.querySelector('p').textContent = page.note;
      const detail = article.querySelector('.guide-chapter-detail');
      detail.querySelector('strong').textContent = page.detail;
      let link;
      if (page.link) {
        link = document.createElement('a');
        link.className = 'guide-chapter-link';
        link.href = page.link;
        link.textContent = copy.open + '  →';
        detail.append(link);
      } else {
        const foot = document.createElement('span');
        foot.textContent = page.supporting;
        detail.append(foot);
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = page.label;
      button.setAttribute('aria-controls',article.id);
      button.addEventListener('click', () => jump(index));
      track.append(article);
      labelsBar.append(button);
      return {article, button, link};
    });
    delete controls.dataset.chapter;
    jump(active,false);
  }

  function slide(key) {
    jump(nearest() + key);
  }

  function onWheel(event) {
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    event.preventDefault();
    wheelTravel += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? track.clientWidth : 1);
    const now = performance.now();
    if (Math.abs(wheelTravel) < 24 || now - wheelTime < 350) return;
    slide(Math.sign(wheelTravel));
    wheelTravel = 0;
    wheelTime = now;
  }

  function onScroll() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      setActive(nearest());
    });
  }

  track.addEventListener('scroll',onScroll,{passive:true});
  track.addEventListener('wheel',onWheel,{passive:false});
  track.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home') jump(0);
    else if (event.key === 'End') jump(chapters.length - 1);
    else slide(event.key === 'ArrowLeft' ? -1 : 1);
  });
  previous.addEventListener('click',() => slide(-1));
  next.addEventListener('click',() => slide(1));

  track.addEventListener('pointerdown',event => {
    suppressClick = false;
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('a')) return;
    drag = {id:event.pointerId, start:event.clientX, scroll:track.scrollLeft, moving:false};
  });
  track.addEventListener('pointermove',event => {
    if (!drag || event.pointerId !== drag.id) return;
    const delta = drag.start - event.clientX;
    if (!drag.moving && Math.abs(delta) < 8) return;
    if (!drag.moving) {
      drag.moving = true;
      track.classList.add('is-panning');
      track.setPointerCapture(event.pointerId);
    }
    track.scrollLeft = drag.scroll + delta;
  });
  function finishDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    if (drag.moving) {
      suppressClick = true;
      const index = nearest();
      track.classList.remove('is-panning');
      jump(index);
    }
    drag = null;
  }
  track.addEventListener('pointerup',finishDrag);
  track.addEventListener('pointercancel',finishDrag);
  track.addEventListener('pointerleave',event => { if (drag && !drag.moving) finishDrag(event); });
  track.addEventListener('click',event => {
    if (!suppressClick) return;
    suppressClick = false;
    event.preventDefault();
  },true);

  const season = () => {
    const current = seasonForMonth(new Date().getMonth());
    if (portrait.dataset.season !== current) {
      portrait.innerHTML = penguinArt(current);
      portrait.dataset.season = current;
    }
  };
  function resize() { jump(active,false); }

  return {
    el: section,
    enter() {
      season();
      render();
      window.addEventListener('resize',resize);
      window.addEventListener('alif:lang',render);
      document.addEventListener('visibilitychange',season);
    },
    leave() {
      cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener('resize',resize);
      window.removeEventListener('alif:lang',render);
      document.removeEventListener('visibilitychange',season);
    }
  };
}
