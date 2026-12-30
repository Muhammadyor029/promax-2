import { emblem } from './quest-emblems.js';
import { EDU_ITEMS, isEduGameOpen, openEduGame } from './edu-engine.js';
import { isLowEndDevice } from './perf.ts';
import { orderCatalog } from './catalog-order.ts';
import { drawIllustration } from './edu-art.js';
import { onThemeChange } from './theme.ts';
import { countingBoard, multiplicationPrompt } from './counting-board.ts';

type Lang = 'uz' | 'kaa' | 'ru' | 'en';
function getLang(): Lang { const l = (window as any).__alifLang; return l === 'kaa' || l === 'ru' || l === 'en' ? l : 'uz'; }

type MathTopicId = 'raqam' | 'qoshish' | 'ayirish' | 'mantiq' | 'karra' | 'tez';

interface MathTopic {
  id: MathTopicId;
  title: string;
  sub: string;
  desc: string;
  art: string;
  accent: string;
  itemIds: number[];
  prompts: { q: string; options: string[]; answer: string; explain: string }[];
}

const TOPIC_I18N: Record<Lang, { head: string; sub: string; tag: string; section: string; games: string; gamesSub: string; next: string; retry: string; topics: Array<{title:string;sub:string;desc:string;prompts:Array<{q:string;options:string[];answer:string;explain:string}>}> }> = {
  uz: { head: 'Matematika studiyasi', sub: "Sanash, qo'shish, ayirish va mantiqni o'yin orqali o'rganing.", tag: "bo'lim", section: "Matematika bo'limi", games: "Matematika o'yinlari", gamesSub: "bo'limiga mos mashqlar", next: 'Keyingisi...', retry: 'Yana urinib ko‘ring.',
    topics: [
      { title:'Raqamlar va sanash', sub:'1–20, tartib, taqqoslash', desc:"Raqamlarni tanish, sanash, tartiblash va kattalikni solishtirishni o'rganing.", prompts:[
        { q:'Qaysi son 6 dan katta?', options:['4','5','9','3'], answer:'9', explain:'9 soni 6 dan katta.' },
        { q:'1 dan keyin qaysi son keladi?', options:['0','2','3','5'], answer:'2', explain:'Sanash tartibi: 1, 2, 3...' },
        { q:'10 va 12 orasida qaysi son bor?', options:['9','11','13','8'], answer:'11', explain:'10 dan keyin 11, keyin 12 keladi.' }
      ]},
      { title:"Qo'shish", sub:"birlashtirish va yig'indi", desc:"Narsalarni birlashtirib qo'shishni, 10 ga to'ldirishni va tez hisoblashni mashq qilamiz.", prompts:[
        { q:"3 + 4 nechaga teng?", options:['6','7','8','5'], answer:'7', explain:"3 ga 4 ni qo'shsak 7 bo'ladi." },
        { q:"10 ga to'ldirish uchun 7 ga nechani qo'shamiz?", options:['2','3','4','5'], answer:'3', explain:'7 + 3 = 10.' },
        { q:"5 + 5 nechaga teng?", options:['9','10','11','8'], answer:'10', explain:'5 + 5 = 10.' }
      ]},
      { title:'Ayirish', sub:"qolganini topish", desc:"Narsalarni ayirib, nechta qolganini topishni o'rganing.", prompts:[
        { q:"9 − 4 nechaga teng?", options:['3','4','5','6'], answer:'5', explain:'9 dan 4 ni olsak 5 qoladi.' },
        { q:"8 − 2 nechaga teng?", options:['5','6','7','4'], answer:'6', explain:'8 dan 2 ni olsak 6 qoladi.' },
        { q:"10 − 3 nechaga teng?", options:['6','7','8','5'], answer:'7', explain:'10 dan 3 ni olsak 7 qoladi.' }
      ]},
      { title:'Shakl va mantiq', sub:'naqsh, soat, juftlik', desc:"Shakllar, ketma-ketlik, juftlik va vaqt orqali mantiqiy fikrlashni kuchaytiramiz.", prompts:[
        { q:'Qaysi biri uchburchak?', options:['●','▲','■','◆'], answer:'▲', explain:'▲ uchburchak shakli.' },
        { q:'2, 4, 6, ... keyingi son?', options:['7','8','9','10'], answer:'8', explain:"Har safar 2 qo'shiladi: 6 + 2 = 8." },
        { q:'Qaysi biri juft?', options:['1','3','4','5'], answer:'4', explain:'4 juft son.' }
      ]},
      { title:'Karra', sub:"1 dan 10 gacha", desc:"Karra jadvalini naqsh, sakrash bilan sanash va almashtirish (2 × 3 = 3 × 2) orqali tez yodlaymiz.", prompts:[]},
      { title:'Tez hisob', sub:'tezkor mashq va sinov', desc:"Qo'shish-ayirishni tez va aniq yechish uchun qisqa mashqlar.", prompts:[
        { q:"6 + 3 nechaga teng?", options:['8','9','10','7'], answer:'9', explain:'6 + 3 = 9.' },
        { q:"10 − 5 nechaga teng?", options:['4','5','6','3'], answer:'5', explain:'10 − 5 = 5.' },
        { q:"4 + 4 nechaga teng?", options:['6','7','8','9'], answer:'8', explain:'4 + 4 = 8.' }
      ]}
    ]},
  kaa: { head: 'Matematika studiyası', sub: 'Sanaw, qosıw hám alıwdı oyın arqalı úyren.', tag: 'bólim', section: 'Matematika bólimi', games: 'Matematika oyınları', gamesSub: 'Tapsırmalar', next: 'Keyingisi…', retry: 'Jáne urınıp kór.',
    topics: [
      { title: 'Sanlar hám sanaw', sub: '1–20', desc: 'Sanlardı sana hám salıstır.', prompts: [
        { q: 'Qaysı san 6 dan úlken?', options: ["4","5","9","3"], answer: '9', explain: '9 > 6' },
        { q: '1 den keyin qaysı san keledi?', options: ["0","2","3","5"], answer: '2', explain: '1, 2, 3…' },
        { q: '10, …, 12', options: ["9","11","13","8"], answer: '11', explain: '10, 11, 12' }
      ]},
      { title: 'Qosıw', sub: 'Qosındını tap', desc: 'Zatlardı birge sana.', prompts: [
        { q: '3 + 4 = ?', options: ["6","7","8","5"], answer: '7', explain: '3 + 4 = 7' },
        { q: '7 + ? = 10', options: ["2","3","4","5"], answer: '3', explain: '7 + 3 = 10' },
        { q: '5 + 5 = ?', options: ["9","10","11","8"], answer: '10', explain: '5 + 5 = 10' }
      ]},
      { title: 'Alıw', sub: 'Qalǵanın tap', desc: 'Neshe zat qaldı?', prompts: [
        { q: '9 − 4 = ?', options: ["3","4","5","6"], answer: '5', explain: '9 − 4 = 5' },
        { q: '8 − 2 = ?', options: ["5","6","7","4"], answer: '6', explain: '8 − 2 = 6' },
        { q: '10 − 3 = ?', options: ["6","7","8","5"], answer: '7', explain: '10 − 3 = 7' }
      ]},
      { title: 'Forma hám logika', sub: 'Formalar hám qatarlar', desc: 'Formanı tap hám qatardı dawam et.', prompts: [
        { q: 'Qaysısı úshmúyeshlik?', options: ["●","▲","■","◆"], answer: '▲', explain: 'Úshmúyeshliktiń úsh múyeshi bar.' },
        { q: '2, 4, 6, …', options: ["7","8","9","10"], answer: '8', explain: '6 + 2 = 8' },
        { q: 'Qaysısı jup san?', options: ["1","3","4","5"], answer: '4', explain: '4 = 2 + 2' }
      ]},
      { title: 'Kóbeytiw', sub: '1 den 10 ǵa shekem', desc: 'Toparlap sana.', prompts: [
      ]},
      { title: 'Tez esap', sub: 'Qısqa tapsırmalar', desc: 'Tez qos hám al.', prompts: [
        { q: '6 + 3 = ?', options: ["8","9","10","7"], answer: '9', explain: '6 + 3 = 9' },
        { q: '10 − 5 = ?', options: ["4","5","6","3"], answer: '5', explain: '10 − 5 = 5' },
        { q: '4 + 4 = ?', options: ["6","7","8","9"], answer: '8', explain: '4 + 4 = 8' }
      ]}
    ]},
  ru: { head: 'Математика', sub: 'Считай, складывай и вычитай в игре.', tag: 'тем', section: 'Математика', games: 'Игры с числами', gamesSub: 'Упражнения по теме', next: 'Дальше…', retry: 'Попробуй ещё раз.',
    topics: [
      { title: 'Числа и счёт', sub: 'Числа от 1 до 20', desc: 'Считай и сравнивай числа.', prompts: [
        { q: 'Какое число больше 6?', options: ["4","5","9","3"], answer: '9', explain: '9 > 6' },
        { q: 'Что идёт после 1?', options: ["0","2","3","5"], answer: '2', explain: '1, 2, 3…' },
        { q: '10, …, 12', options: ["9","11","13","8"], answer: '11', explain: '10, 11, 12' }
      ]},
      { title: 'Сложение', sub: 'Найди сумму', desc: 'Сложи две группы предметов.', prompts: [
        { q: '3 + 4 = ?', options: ["6","7","8","5"], answer: '7', explain: '3 + 4 = 7' },
        { q: '7 + ? = 10', options: ["2","3","4","5"], answer: '3', explain: '7 + 3 = 10' },
        { q: '5 + 5 = ?', options: ["9","10","11","8"], answer: '10', explain: '5 + 5 = 10' }
      ]},
      { title: 'Вычитание', sub: 'Найди остаток', desc: 'Сколько предметов осталось?', prompts: [
        { q: '9 − 4 = ?', options: ["3","4","5","6"], answer: '5', explain: '9 − 4 = 5' },
        { q: '8 − 2 = ?', options: ["5","6","7","4"], answer: '6', explain: '8 − 2 = 6' },
        { q: '10 − 3 = ?', options: ["6","7","8","5"], answer: '7', explain: '10 − 3 = 7' }
      ]},
      { title: 'Логика', sub: 'Фигуры и ряды', desc: 'Найди фигуру и продолжи ряд.', prompts: [
        { q: 'Где треугольник?', options: ["●","▲","■","◆"], answer: '▲', explain: 'У треугольника три угла.' },
        { q: '2, 4, 6, …', options: ["7","8","9","10"], answer: '8', explain: '6 + 2 = 8' },
        { q: 'Какое число чётное?', options: ["1","3","4","5"], answer: '4', explain: '4 = 2 + 2' }
      ]},
      { title: 'Умножение', sub: 'Таблицы от 1 до 10', desc: 'Считай группами.', prompts: [
      ]},
      { title: 'Быстрый счёт', sub: 'Короткие задания', desc: 'Складывай и вычитай в уме.', prompts: [
        { q: '6 + 3 = ?', options: ["8","9","10","7"], answer: '9', explain: '6 + 3 = 9' },
        { q: '10 − 5 = ?', options: ["4","5","6","3"], answer: '5', explain: '10 − 5 = 5' },
        { q: '4 + 4 = ?', options: ["6","7","8","9"], answer: '8', explain: '4 + 4 = 8' }
      ]}
    ]},

  en: { head:'Math Studio', sub:'Learn counting, addition, subtraction, and logic through games.', tag:'sections', section:'Math section', games:'Math games', gamesSub:'practice for this section', next:'Next...', retry:'Try again.',
    topics:[
      { title:'Numbers & counting', sub:'1–20, order, compare', desc:'Learn to recognize numbers, count, order, and compare values.', prompts:[
        { q:'Which number is greater than 6?', options:['4','5','9','3'], answer:'9', explain:'9 is greater than 6.' },
        { q:'What comes after 1?', options:['0','2','3','5'], answer:'2', explain:'Counting order: 1, 2, 3...' },
        { q:'Which number is between 10 and 12?', options:['9','11','13','8'], answer:'11', explain:'After 10 comes 11, then 12.' }
      ]},
      { title:'Addition', sub:'combine and total', desc:'Practice combining numbers, making 10, and quick addition.', prompts:[
        { q:'What is 3 + 4?', options:['6','7','8','5'], answer:'7', explain:'3 + 4 = 7.' },
        { q:'How much do you add to 7 to make 10?', options:['2','3','4','5'], answer:'3', explain:'7 + 3 = 10.' },
        { q:'What is 5 + 5?', options:['9','10','11','8'], answer:'10', explain:'5 + 5 = 10.' }
      ]},
      { title:'Subtraction', sub:'find what remains', desc:'Learn to take away and find how many are left.', prompts:[
        { q:'What is 9 − 4?', options:['3','4','5','6'], answer:'5', explain:'9 − 4 = 5.' },
        { q:'What is 8 − 2?', options:['5','6','7','4'], answer:'6', explain:'8 − 2 = 6.' },
        { q:'What is 10 − 3?', options:['6','7','8','5'], answer:'7', explain:'10 − 3 = 7.' }
      ]},
      { title:'Shapes & logic', sub:'patterns, time, pairs', desc:'Build logic with shapes, sequences, pairs, and time.', prompts:[
        { q:'Which one is a triangle?', options:['●','▲','■','◆'], answer:'▲', explain:'▲ is a triangle.' },
        { q:'2, 4, 6, ... what comes next?', options:['7','8','9','10'], answer:'8', explain:'Add 2 each time: 6 + 2 = 8.' },
        { q:'Which number is even?', options:['1','3','4','5'], answer:'4', explain:'4 is even.' }
      ]},
      { title:'Multiplication', sub:'2, 5, 10 and tables', desc:'Learn times tables with patterns, skip counting, and the commutative property (2 × 3 = 3 × 2).', prompts:[]},
      { title:'Quick math', sub:'fast practice', desc:'Short drills for fast and accurate addition and subtraction.', prompts:[
        { q:'What is 6 + 3?', options:['8','9','10','7'], answer:'9', explain:'6 + 3 = 9.' },
        { q:'What is 10 − 5?', options:['4','5','6','3'], answer:'5', explain:'10 − 5 = 5.' },
        { q:'What is 4 + 4?', options:['6','7','8','9'], answer:'8', explain:'4 + 4 = 8.' }
      ]}
    ]}
};

const TOPIC_META: Array<Pick<MathTopic, 'id'|'art'|'accent'|'itemIds'>> = [
  { id:'raqam', art:'olma', accent:'#68b5ff', itemIds:[10,11,12,13,14,34] },
  { id:'qoshish', art:'yulduz', accent:'#5eead4', itemIds:[15,16,17,18] },
  { id:'ayirish', art:'sar', accent:'#ffd166', itemIds:[19,20] },
  { id:'mantiq', art:'gul', accent:'#a78bfa', itemIds:[23,25,26,31] },
  { id:'karra', art:'yulduz2', accent:'#f59e0b', itemIds:[18,21,37] },
  { id:'tez', art:'raketa', accent:'#ff8fab', itemIds:[21,37,24,40] }
];

function getTopics(lang: Lang): MathTopic[] {
  const t = TOPIC_I18N[lang] || TOPIC_I18N.uz;
  const topics = TOPIC_META.map((m, i) => ({ ...m, ...t.topics[i] }));
  return orderCatalog(topics, 'mathTopics', (topic) => topic.id);
}
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function createMathView() {
  const section = document.getElementById('view-math') as HTMLElement | null;
  const host = document.getElementById('math-host') as HTMLElement | null;
  if (!section || !host) return { el: section || document.createElement('div'), enter() {}, leave() {} };

  let selected = 0;
  const beads: Parameters<typeof countingBoard>[0] = { left: 3, right: 2, sign: '+' };
  const topicMarks = { raqam: '123', qoshish: '+', ayirish: '−', mantiq: '▲●', karra: '×', tez: '⚡' };
  let promptIdx = 0;
  let promptFeedback: { value: string; ok: boolean; text: string } | null = null;
  let nextPromptTimer: ReturnType<typeof setTimeout> | undefined;
  let promptOpts: string[] = [];
  let karraN = 2;
  let isVisible = false;
  let artRaf = 0;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let artCanvases: Array<{ canvas: HTMLCanvasElement; art: string; accent: string; size: number }> = [];

  function getPack() { const lang = getLang(); return { lang, copy: TOPIC_I18N[lang] || TOPIC_I18N.uz, topics: getTopics(lang) }; }
  function getTopic() { return getPack().topics[selected]; }
  function getPrompt() {
    const topic = getTopic();
    return topic.id === 'karra' ? multiplicationPrompt(karraN, promptIdx) : topic.prompts[promptIdx % topic.prompts.length];
  }
  function resetPrompt() {
    clearTimeout(nextPromptTimer);
    nextPromptTimer = undefined;
    promptFeedback = null;
    promptOpts = shuffle(getPrompt().options);
  }

  function buildPromptQuiz(extraClass = '') {
    const prompt = getPrompt();
    if (!promptOpts.length) resetPrompt();
    const { copy } = getPack();
    const rounds = getTopic().id === 'karra' ? 10 : getTopic().prompts.length;
    const quiz = document.createElement('div');
    quiz.className = ['alpha-lab-body', extraClass].filter(Boolean).join(' ');
    quiz.innerHTML = `
      <div class="alpha-check-form">
        <div class="math-round">${promptIdx % rounds + 1} / ${rounds}</div>
        <div class="alpha-check-prompt">${prompt.q}</div>
        <div class="alpha-check-opts"></div>
        <div class="alpha-check-msg" role="status"></div>
      </div>
    `;
    const options = quiz.querySelector('.alpha-check-opts')!;
    const message = quiz.querySelector<HTMLElement>('.alpha-check-msg')!;
    const buttons = promptOpts.map((value) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'alpha-check-opt';
      button.dataset.val = value;
      button.textContent = value;
      options.append(button);
      return button;
    });

    function showFeedback() {
      message.textContent = promptFeedback?.text ?? '';
      message.dataset.feedback = promptFeedback ? (promptFeedback.ok ? 'correct' : 'wrong') : '';
      buttons.forEach((button) => {
        const selected = promptFeedback?.value === button.dataset.val;
        button.classList.toggle('is-correct', selected && promptFeedback?.ok === true);
        button.classList.toggle('is-wrong', selected && promptFeedback?.ok === false);
        button.disabled = nextPromptTimer !== undefined;
      });
    }

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        if (nextPromptTimer !== undefined) return;
        const value = button.textContent ?? '';
        const ok = value === prompt.answer;
        promptFeedback = { value, ok, text: ok ? prompt.explain + ' ' + copy.next : copy.retry };
        if (ok) {
          nextPromptTimer = setTimeout(() => {
            promptIdx++;
            resetPrompt();
            if (isVisible) {
              const current = host?.querySelector('.alpha-lab-body');
              if (current) current.replaceWith(buildPromptQuiz(getTopic().id === 'karra' ? 'karra-quiz' : ''));
            }
          }, 900);
        }
        showFeedback();
      });
    });
    showFeedback();
    return quiz;
  }

  function stopArt() { if (artRaf) { cancelAnimationFrame(artRaf); artRaf = 0; } }
  function startArt() {
    stopArt();
    if (!isVisible || document.hidden || isEduGameOpen()) return;

    function draw(time: number) {
      artCanvases.forEach(({ canvas, art, size, accent }) => {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawIllustration(ctx, art, canvas.width / 2, canvas.height / 2, size, time, accent);
      });
    }

    if (reducedMotion.matches) {
      draw(0);
      return;
    }

    const interval = isLowEndDevice() ? 1000 / 15 : 1000 / 24;
    let lastFrame = -Infinity;
    const tick = (ts: number) => {
      if (ts - lastFrame >= interval) {
        draw(ts / 1000);
        lastFrame = ts;
      }
      artRaf = requestAnimationFrame(tick);
    };
    draw(0);
    artRaf = requestAnimationFrame(tick);
  }

  function render() {
    if (!host) return;
    stopArt();
    artCanvases = [];
    host.innerHTML = '';
    const { copy, topics } = getPack();
    const topic = topics[selected] || topics[0];
    const shell = document.createElement('div');
    shell.className = 'alpha-studio-shell math-studio-shell';

    const head = document.createElement('div');
    head.className = 'alpha-studio-head';
    head.innerHTML = `
      <div class="alpha-studio-heading">
        ${emblem('math')}
        <div>
        <h1 class="alpha-head-title">${copy.head} <span class="alpha-count-tag">${topics.length} ${copy.tag}</span></h1>
        <p class="alpha-head-sub">${copy.sub}</p></div>
      </div>
    `;
    shell.appendChild(head);

    const layout = document.createElement('div');
    layout.className = 'alpha-matrix-layout math-layout';

    const lessons = document.createElement('div');
    lessons.className = 'math-lessons';
    const left = document.createElement('div');
    left.className = 'alpha-matrix-board math-topic-board';
    topics.forEach((t, i) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `alpha-matrix-cell math-topic-cell quest-selector ${i === selected ? 'is-selected' : ''}`;
      card.setAttribute('aria-pressed', String(i === selected));
      card.innerHTML = `
        <span class="topic-mark" aria-hidden="true">${topicMarks[t.id]}</span>
        <span class="quest-topic-copy"><span class="alpha-cell-glyph"><small>${t.title}</small></span><span class="alpha-cell-word">${t.sub}</span></span>
      `;
      card.addEventListener('click', () => {
        selected = i;
        promptIdx = 0;
        karraN = 2;
        if (t.id === 'ayirish') Object.assign(beads, { left: 9, right: 4, sign: '−' });
        else if (t.id === 'karra') Object.assign(beads, { left: 2, right: 4, sign: '×' });
        else Object.assign(beads, { left: 3, right: 4, sign: '+' });
        resetPrompt();
        render();
        if (matchMedia('(max-width: 960px)').matches) {
          const panel = host?.querySelector<HTMLElement>('.math-stage-card');
          panel?.focus({ preventScroll: true });
          panel?.scrollIntoView({ block: 'start' });
        } else host?.querySelectorAll<HTMLButtonElement>('.math-topic-cell')[i]?.focus({ preventScroll: true });
      });
      left.appendChild(card);
    });

    const stage = document.createElement('aside');
    stage.className = 'alpha-stage-card math-stage-card';
    stage.tabIndex = -1;

    if (topic.id === 'karra') {
      const karraWrap = document.createElement('div');
      karraWrap.className = 'karra-stage';
      const ns = [1,2,3,4,5,6,7,8,9,10];
      const n = karraN;
      const titleByLang: Record<Lang,string> = { uz:`${n} karra jadvali`, kaa:`${n} kóbeytiw kestesi`, ru:`Таблица умножения на ${n}`, en:`${n} times table` };
      const tipByLang: Record<Lang,string> = {
        uz:"Sonni tanla va ovoz chiqarib sana. 3 × 4 ham, 4 × 3 ham 12 bo‘ladi.",
        kaa:"3 × 4 hám 4 × 3 birdey. Qatardı dawam et!",
        ru:"Меняй множители местами. 3 × 4 и 4 × 3 дают один и тот же ответ.",
        en:"Tip: spot the pattern, skip count, then answer fast. 3 × 4 and 4 × 3 are the same!"
      };
      karraWrap.innerHTML = `
        <div class="alpha-stage-meta"><span>${String(selected + 1).padStart(2, '0')} / ${topics.length}</span><span aria-hidden="true">·</span><span>${copy.section}</span></div>
        <div class="karra-head">
          <div>
            <div class="alpha-stage-pair" style="--entry-accent:${topic.accent};font-size:clamp(30px,4.5vw,52px);line-height:1.1">${titleByLang[getLang()]}</div>
            <p class="alpha-spot-hint" style="margin:6px 0 0;color:var(--mute);font-weight:650">${tipByLang[getLang()]}</p>
          </div>
          <canvas class="alpha-stage-art karra-art" width="124" height="124"></canvas>
        </div>
        <div class="karra-n-row">${ns.map(x=>`<button type="button" class="karra-n-btn ${x===n?'is-active':''}" aria-pressed="${x===n}" data-n="${x}">${x}</button>`).join('')}</div>
        <div class="karra-table" style="--karra-accent:${topic.accent}">
          ${ns.map((m,i)=>`<div class="karra-row" style="animation-delay:${i*45}ms"><span class="karra-eq">${n} × ${m}</span><span class="karra-eq-sign">=</span><strong class="karra-ans">${n*m}</strong></div>`).join('')}
        </div>
        <div class="karra-skip" aria-label="skip count"><span class="karra-skip-label">${({uz:'Sanaymiz',kaa:'Sanaymız',ru:'Считаем',en:'Count'})[getLang()]}</span>${ns.map(m=>`<span class="karra-skip-chip" style="animation-delay:${m*55}ms">${n*m}</span>`).join('')}</div>
      `;
      const kart = karraWrap.querySelector('.karra-art') as HTMLCanvasElement | null;
      if (kart) artCanvases.push({ canvas: kart, art: 'yulduz', accent: topic.accent, size: 96 });
      karraWrap.querySelectorAll('.karra-n-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          karraN = Number((btn as HTMLElement).dataset.n || 2);
          promptIdx = 0;
          Object.assign(beads, { left: karraN, right: 4, sign: '×' });
          resetPrompt();
          render();
          host?.querySelector<HTMLButtonElement>('.karra-n-btn.is-active')?.focus({ preventScroll: true });
        });
      });

      const quiz = buildPromptQuiz('karra-quiz');
      karraWrap.appendChild(quiz);
      stage.appendChild(karraWrap);
    } else {
      const top = document.createElement('div');
      top.className = 'alpha-stage-top';
      const info = document.createElement('div');
      info.className = 'alpha-stage-hero';
      info.innerHTML = `
        <div class="alpha-stage-meta"><span>${String(selected + 1).padStart(2, '0')} / ${topics.length}</span><span aria-hidden="true">·</span><span>${copy.section}</span></div>
        <div class="alpha-stage-pair" style="--entry-accent:${topic.accent}">${topic.title}</div>
        <p class="alpha-spot-hint">${topic.desc}</p>
        <div class="alpha-stage-words">${topic.itemIds.map((id) => { const it = EDU_ITEMS.find(x=>x.id===id); return it ? `<span class="alpha-word-chip">${it.title}</span>` : ''; }).join('')}</div>
      `;
      const art = document.createElement('canvas');
      art.width = 124; art.height = 124; art.className = 'alpha-stage-art';
      artCanvases.push({ canvas: art, art: topic.art, accent: topic.accent, size: 96 });
      top.append(info, art);
      stage.appendChild(top);

      const quiz = buildPromptQuiz();
      stage.appendChild(quiz);
    }

    lessons.append(left, countingBoard(beads, getLang()));
    layout.append(lessons, stage);
    shell.appendChild(layout);

    const dock = document.createElement('div');
    dock.className = 'alpha-games-dock';
    dock.innerHTML = `
      <div class="alpha-games-head">
        <div><h3 class="alpha-games-title">${copy.games}</h3><p class="alpha-games-sub">${topic.title} · ${copy.gamesSub}</p></div>
      </div>
      <div class="alpha-games-grid math-games-grid"></div>
    `;
    const grid = dock.querySelector('.alpha-games-grid') as HTMLElement;
    topic.itemIds.forEach((id) => {
      const item = EDU_ITEMS.find((x) => x.id === id);
      if (!item) return;
      const card = document.createElement('div');
      card.className = 'alpha-game-card';
      card.innerHTML = `
        <button type="button" class="alpha-game-btn" data-role="play">
          ${emblem('math')}
          <span class="alpha-game-info"><strong>${item.title}</strong><small>${item.subGlyph}</small></span>
          <span class="alpha-game-go" aria-hidden="true">→</span>
        </button>
        <button type="button" class="alpha-game-pvp-btn" data-role="pvp" title="PvP" aria-label="${item.title} · PvP">1v1</button>
      `;
      card.querySelector('[data-role="play"]')?.addEventListener('click', () => openEduGame(item));
      card.querySelector('[data-role="pvp"]')?.addEventListener('click', () => openEduGame({ ...item, config: { ...(item.config || {}), directPvp: true } }));
      grid.appendChild(card);
    });
    shell.appendChild(dock);

    host.appendChild(shell);
    if (isVisible) startArt();
  }

  document.addEventListener('visibilitychange', startArt);
  window.addEventListener('alif:gamemodal', startArt);
  reducedMotion.addEventListener('change', startArt);
  onThemeChange(() => { if (isVisible) render(); });
  window.addEventListener('alif:lang', () => { if (isVisible) { promptIdx = 0; resetPrompt(); render(); } });

  return {
    el: section,
    enter() { isVisible = true; resetPrompt(); render(); },
    leave() {
      isVisible = false;
      if (nextPromptTimer !== undefined) resetPrompt();
      stopArt();
    }
  };
}
