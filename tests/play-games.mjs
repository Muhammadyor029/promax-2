import { answerLesson, checkLessons } from './learning.mjs';
import { playExpedition } from './expeditions.mjs';
import { playSchool } from './school-games.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseHTML } from 'linkedom';
import { createCanvas, Path2D } from '@napi-rs/canvas';
import gsap from 'gsap';

const shell = readFileSync(new URL('../src/alif/scene-shell.html', import.meta.url), 'utf8');
const { window, document } = parseHTML('<html><head></head><body>' + shell + '</body></html>');
for (const [panelId, buttonId] of [['lang-pop','nav-lang'], ['about-guide-panel','about-guide-toggle']]) {
  const panel = document.getElementById(panelId);
  assert(panel.hasAttribute('inert'));
  assert.equal(panel.getAttribute('aria-hidden'),'true');
  assert.equal(document.getElementById(buttonId).getAttribute('aria-controls'),panelId);
}
const saved = new Map();
const frames = new Map();
const timers = new Map();
let serial = 0;
let clock = 0;
let seed = Number(process.env.SEED || 47);
Math.random = () => {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
};
const viewportWidth = Number(process.env.VIEWPORT_WIDTH || 0);
const width = viewportWidth ? Math.max(300,viewportWidth - 44) : Number(process.env.WIDTH || 300);
Object.assign(globalThis, {
  window, document, Path2D, Event: window.Event, CustomEvent: window.CustomEvent,
  Image: class {},
  localStorage: { getItem: key => saved.get(key), setItem: (key, val) => saved.set(key, val) },
  requestAnimationFrame(fn) { frames.set(++serial, fn); return serial; },
  cancelAnimationFrame(id) { frames.delete(id); },
});
window.innerWidth = viewportWidth || width + 44;
window.innerHeight = Number(process.env.HEIGHT || (width < 500 ? 640 : 900));
window.matchMedia = () => ({matches: true});
window.setTimeout = (fn, delay) => {
  timers.set(++serial, { at: clock + delay, fn });
  return serial;
};
window.clearTimeout = id => timers.delete(id);
function advance(ms) {
  const end = clock + ms;
  for (let i = 0; i < 100; i++) {
    const next = [...timers].sort((a,b) => a[1].at - b[1].at)[0];
    if (!next || next[1].at > end) break;
    timers.delete(next[0]);
    clock = next[1].at;
    next[1].fn();
  }
  clock = end;
}
function frame() {
  clock += 40;
  const current = [...frames.values()];
  frames.clear();
  for (const fn of current) fn(clock);
}
const tweenTimers = new WeakMap();
gsap.killTweensOf = target => window.clearTimeout(tweenTimers.get(target));
gsap.fromTo = () => {};
gsap.set = (target, options) => { target.rotation = options.rotation; };
gsap.to = (target, options) => {
  gsap.set(target, options);
  if (options.onComplete) tweenTimers.set(target, window.setTimeout(options.onComplete, options.duration * 1000));
};

Object.defineProperty(window.HTMLElement.prototype, 'clientWidth', {get() { return width; }});
const proto = window.HTMLCanvasElement.prototype;
proto.getBoundingClientRect = function () { return {left:0, top:0, width:this.width, height:this.height}; };
proto.getContext = function () {
  if (this.context) return this.context;
  const canvas = this;
  this.surface = createCanvas(this.width, this.height);
  const context = this.surface.getContext('2d');
  this.labels = [];
  this.marks = [];
  this.context = new Proxy(context, {
    get(ctx,key) {
      if (key === 'drawImage') return (image,...rest) => ctx.drawImage(image.surface || image, ...rest);
      if (key === 'clearRect') return (...args) => {
        canvas.labels.length = canvas.marks.length = 0;
        ctx.clearRect(...args);
      };
      if (key === 'fillText') return (value,x,y,...rest) => {
        const m = ctx.getTransform();
        canvas.labels.push({value:String(value), x:m.a*x+m.c*y+m.e, y:m.b*x+m.d*y+m.f});
        ctx.fillText(String(value),x,y,...rest);
      };
      if (['arc','rect','bezierCurveTo','lineTo','translate'].includes(key)) return (...args) => {
        canvas.marks.push([key,...args]);
        return ctx[key](...args);
      };
      return typeof ctx[key] === 'function' ? ctx[key].bind(ctx) : ctx[key];
    },
    set(ctx,key,value) {ctx[key] = value; return true;}
  });
  return this.context;
};

const engine = await import('../src/alif/edu-engine.js');
const { EDU_ITEMS, openEduGame, closeEduGame, getKidsProgress } = engine;
const cardContext = createCanvas(336, 200).getContext('2d');
for (const item of EDU_ITEMS) {
  engine.drawEduCardFrame(cardContext,336,200,item,0.3,1);
  assert.equal(cardContext.getImageData(0,0,1,1).data[3],0);
  assert.equal(cardContext.getImageData(168,100,1,1).data[3],255);
}
const find = sel => document.querySelector(sel);
const all = sel => [...document.querySelectorAll(sel)];
const body = find('#edu-body');
const modal = find('#edu-modal');
const text = sel => find(sel)?.textContent.trim() || '';
const stars = () => getKidsProgress().stars;
const meter = () => text('#edu-kids-progress span');
const nums = str => (str.match(/\d+/g) || []).map(Number);
function hit(button) {
  assert.ok(button, 'Tugma topilmadi');
  assert.ok(!button.disabled && !button.hidden, button.textContent);
  if (button.onclick) button.onclick();
  else button.click();
}
function send(target, type, x, y) {
  const event = Object.assign(new window.Event(type), {clientX:x,clientY:y,pointerId:1});
  target.dispatchEvent(event);
}
function tap({x,y}, offset=0) {
  const canvas = find('.edu-game-canvas');
  assert(x >= 0 && y+offset >= 0 && x <= canvas.width && y+offset <= canvas.height, [x,y+offset,canvas.width,canvas.height].join(','));
  send(canvas,'pointerdown',x,y+offset);
  send(canvas,'pointerup',x,y+offset);
  send(window,'pointerup',x,y+offset);
}
function checkChoice(answer, selector='.edu-opt', key='v') {
  const choices = all('#edu-body '+selector);
  const correct = choices.filter(c => c.dataset[key] === String(answer));
  assert.equal(correct.length,1, JSON.stringify({answer,choices:choices.map(c=>c.dataset[key])}));
  assert.equal(new Set(choices.map(c=>c.dataset[key])).size, choices.length);
  const previous = stars();
  hit(choices.find(c => c !== correct[0]));
  assert.equal(stars(),previous);
  advance(1100);
  hit(correct[0]);
  hit(correct[0]);
  assert.equal(stars(),previous+1);
}

const letters = {
  '_LMA':'O','_RDAK':'Ö','_RI':'A','Q_ZI':'Ö','G_L':'U','_ŞIK':'E','K_TOB':'I',
  'T_Ğ':'O','YULD_Z':'U','P_YEZD':'O','_AR':'Ş','_OYNAK':'Ç','TO_':'Ğ','QUYO_':'Ş',
  '_OZ':'Ğ','BO_':'Ğ','_ANA':'Ç','_AMOL':'Ş','T_RT':'Ö','_ITOB':'K','_UL':'G',
  '_AKETA':'R','_URBAQA':'Q','_OYEZD':'P','_ULDUZ':'Y','_AROZI':'T','_UYOŞ':'Q'
};
const opposites = {
  Katta:'Kiçik', Issiq:'Sovuq', Tez:'Sekin', Uzun:'Qisqa', Kun:'Tun', Baland:'Past',
  Yoruğ:'Qoronği', Oğir:'Yengil', Yangi:'Eski', Oçiq:'Yopiq', Şirin:'Aççiq'
};
const paints = {
  QizilSariq:'Zarğaldoq', KökSariq:'Yaşil', QizilKök:'Binafşa', QizilOq:'Puşti',
  QoraOq:'Kulrang', KökOq:'Havorang', SariqYaşil:'Oç yaşil'
};

function playQuestion(game) {
  frame();
  const start = stars();
  const canvas = find('.edu-game-canvas');
  const labels = canvas?.labels;
  const marks = (key) => canvas.marks.filter(m => m[0] === key);
  const hud = text('.edu-hud-pill');
  const prompt = text('.edu-banner');
  const word = text('.edu-word-card-text');
  const correctTap = p => {
    assert(p,JSON.stringify(labels));
    tap(p);
    tap(p);
    assert.equal(stars(),start+1);
  };
  switch (game.gameType) {
    case 'snow-trail': {
      const tiles = all('.snow-tile');
      const side = Math.sqrt(tiles.length);
      assert([3,4,5].includes(side));
      const here = () => tiles.findIndex(tile=>tile.getAttribute('aria-current')==='step');
      const startTile = here();
      const tree = tiles.find(tile=>tile.dataset.tile==='T');
      hit(tree);
      assert.equal(here(),startTile);
      assert.equal(stars(),start);
      const goal = tiles.find(tile=>tile.dataset.tile==='C');
      hit(goal);
      assert.equal(here(),startTile);
      let taken = 0;
      for (let n=0;n<50 && stars()===start;n++) {
        hit(find('.snow-tools button'));
        const next = find('.snow-tile.suggested');
        assert(next?.classList.contains('can-hop'));
        const index = tiles.indexOf(next);
        const from = here();
        const dx = index%side - from%side;
        const dy = Math.floor(index/side) - Math.floor(from/side);
        assert.equal(Math.abs(dx)+Math.abs(dy),1);
        if (next.dataset.tile==='*') taken++;
        if (n%2) hit(next);
        else {
          const key = dx === 1 ? 'ArrowRight' : dx === -1 ? 'ArrowLeft' : dy === 1 ? 'ArrowDown' : 'ArrowUp';
          window.dispatchEvent(Object.assign(new window.Event('keydown'),{key}));
        }
        assert.equal(here(),index);
        hit(tiles[from]);
        assert.equal(here(),index);
        advance(260);
      }
      assert.equal(taken,side-2);
      assert.equal(tiles[here()],goal);
      assert.equal(stars(),start+1);
      hit(goal);
      assert.equal(stars(),start+1);
      break;
    }
    case 'picture-hunt':
    case 'flashlight-hunt': {
      const pictures = labels.filter(l => /^\p{L}{2,}$/u.test(l.value));
      const hasLetter = p => p.value.toUpperCase().includes(game.config.letter);
      assert.equal(pictures.length,6,JSON.stringify(pictures));
      const offset = game.gameType === 'picture-hunt' ? -20 : -32;
      tap(pictures.find(p => !hasLetter(p)),offset);
      assert.equal(stars(),start);
      const wanted = pictures.filter(hasLetter);
      assert.equal(wanted.length,3);
      if (game.gameType === 'flashlight-hunt') {
        send(canvas,'pointerdown',0,0);
        send(canvas,'pointerup',wanted[0].x,wanted[0].y+offset);
        assert.equal(stars(),start);
      }
      for (const p of wanted) {tap(p,offset);tap(p,offset);}
      assert.equal(stars(),start+3);
      break;
    }
    case 'letter-trace': {
      const next = find('#trace-next');
      assert(next.disabled);
      const trace = () => {
        const points = [];
        const mask = createCanvas(canvas.width,canvas.height).getContext('2d');
        mask.fillStyle = 'white';
        mask.font = '700 '+Math.round(canvas.height*.72)+'px "Nunito", ui-sans-serif, sans-serif';
        mask.textAlign = 'center';
        mask.textBaseline = 'middle';
        mask.fillText(text('.edu-banner strong').replaceAll('"',''),canvas.width/2,canvas.height/2+8);
        const pixels = mask.getImageData(0,0,canvas.width,canvas.height).data;
        for (let y=0;y<canvas.height;y+=4) for (let x=0;x<canvas.width;x+=4) {
          if (pixels[(y*canvas.width+x)*4] > 128) points.push({x,y});
        }
        assert(points.length>0);
        send(canvas,'pointerdown',points[0].x,points[0].y);
        for (const p of points) send(window,'pointermove',p.x,p.y);
        send(window,'pointerup',0,0);
        assert(!next.disabled, text('#trace-pct'));
      };
      trace();
      hit(find('#trace-clear'));
      assert(next.disabled);
      trace();
      assert.equal(stars(),start+1);
      hit(next);
      break;
    }
    case 'duck-pond': {
      const duck = l => l.x >= 4 && l.x <= canvas.width-4 && l.value.toUpperCase().includes('Ö');
      if (!start || nums(meter())[0]===0) {
        tap(labels.find(l => !duck(l)),32);
        assert.equal(stars(),start);
      }
      for (let i=0;i<100 && !labels.some(duck);i++) frame();
      tap(labels.find(duck),32);
      break;
    }
    case 'alphabet-board': {
      const target = text('.edu-board-challenge').match(/"([^"]+)"/)[1];
      hit(all('.edu-alpha-cell').find(el => el.dataset.u !== target));
      assert.equal(stars(),start);
      hit(all('.edu-alpha-cell').find(el => el.dataset.u === target));
      break;
    }
    case 'xylophone-notes':
    case 'balloon-pop': {
      let answer = letters[word] || 'ʼ';
      if (word==='Ş_R') answer = find('#xy-art').labels.some(p=>p.value==='🎈') ? 'A':'E';
      tap(labels.find(p=>p.value!==answer));
      assert.equal(stars(),start);
      correctTap(labels.find(p=>p.value===answer));
      break;
    }
    case 'word-builder': {
      const chars = () => all('.edu-tile-btn').sort((a,b)=>Number(a.dataset.id)-Number(b.dataset.id));
      const length = chars().length;
      hit(chars()[0]);
      hit(find('#edu-undo'));
      assert.equal(text('.edu-slots'),'');
      for(let i=1;i<=length;i++) hit(chars()[i%length]);
      assert.equal(stars(),start);
      advance(1400);
      for(let i=0;i<length;i++) hit(chars()[i]);
      break;
    }
    case 'apple-basket': {
      const count = nums(prompt).at(-1) - (game.id===11?10:0);
      assert(count>=1 && count<=10);
      hit(find('#basket-check'));
      assert.equal(stars(),start);
      for (let i=0;i<count;i++) tap({x:width*(.16+i%5*.17),y:canvas.height*(.22+Math.floor(i/5)*.22)});
      hit(find('#basket-check'));
      assert(find('#basket-check').disabled);
      break;
    }
    case 'frog-hops': {
      const numbers = labels.filter(p=>/^\d+$/.test(p.value)).sort((a,b)=>a.value-b.value);
      assert.equal(numbers.length,5);
      tap(numbers[4]);
      assert.equal(stars(),start);
      for (let i=0;i<5;i++) {
        if (i>0) assert.equal(numbers[i].value-numbers[i-1].value,game.config.step);
        assert.equal(numbers[i].value%game.config.step,0);
        tap(numbers[i]);
        tap(numbers[i]);
        assert.equal(stars(),start+i+1);
      }
      break;
    }
    case 'train-builder': {
      const seq = labels.filter(p=>/^\d+$|^\?$/.test(p.value));
      assert.equal(seq.length,4);
      const missing = seq.findIndex(p=>p.value==='?');
      assert(missing>0);
      const delta = nums(hud)[0];
      for(let i=1;i<4;i++) if (i!==missing) assert.equal(Number(seq[i].value),+seq[0].value+i*delta);
      checkChoice(+seq[0].value+missing*delta);
      break;
    }
    case 'lion-feeder': {
      const [a,b] = nums(prompt);
      const columns = width<420?4:5;
      const zone = Math.max(150,width-Math.min(108,Math.max(66,width*.22))-88);
      assert(find('.edu-options').inert);
      for (let i=0;i<a+b;i++) tap({x:38+(i%columns)*zone/(columns-1),y:56+Math.floor(i/columns)*62});
      assert(!find('.edu-options').inert);
      checkChoice(a+b);
      break;
    }
    case 'balance-scale': {
      const [a,b] = nums(hud);
      checkChoice(game.id===18 ? 10-b : a===b ? '=' : a>b ? '>' : '<');
      break;
    }
    case 'bubble-math': {
      const [a,b] = nums(prompt);
      const bubbles = marks('translate');
      if (game.config.mode==='sub') {
        assert.equal(bubbles.length,a);
        assert(find('.edu-options').inert);
        for (const [,x,y] of bubbles) assert(x>=15 && x<=width-15 && y>=15 && y<=canvas.height-15, JSON.stringify(bubbles));
        for(const [,x,y] of bubbles.slice(-b)) tap({x,y});
        assert(!find('.edu-options').inert);
        checkChoice(a-b);
      } else {
        assert(a+b>10 && a+b<=20);
        assert.equal(bubbles.length,a+b);
        checkChoice(a+b);
      }
      break;
    }
    case 'rocket-shooter': {
      const [a,b] = nums(prompt);
      const ans = prompt.includes('−')?a-b:a+b;
      assert.equal(labels.length,4);
      if(game.id===37) assert(labels.every(l=>+l.value<=10));
      tap(labels.find(l=>+l.value!==ans));
      assert.equal(stars(),start);
      correctTap(labels.find(l=>+l.value===ans));
      break;
    }
    case 'magic-zap': {
      const old = labels[0].value;
      assert.deepEqual(all('.edu-opt').map(button=>button.dataset.l).sort(), ['Ş','Ç','Ö','Ğ'].sort());
      const pair = Object.entries({sh:'Ş',ch:'Ç',"o'":'Ö',"g'":'Ğ'}).find(([pattern])=>old.includes(pattern));
      assert(pair,old);
      checkChoice(pair[1],'.edu-opt','l');
      break;
    }
    case 'memory-art': {
      const card = i => find('.edu-mem-card[data-uid="'+i+'"]');
      hit(card(0));
      hit(card(2));
      assert.equal(stars(),start);
      advance(1200);
      assert.equal(all('.edu-mem-card.is-open').length,0);
      for (let i=0;i<4;i++) {
        hit(card(i*2));
        hit(card(i*2));
        hit(card(i*2+1));
        assert.equal(stars(),start+i+1);
      }
      break;
    }
    case 'shadow-match': {
      const angles = marks('lineTo').length;
      const arcs = marks('arc').length;
      const name = arcs===2 ? 'Yarim oy' : arcs ? 'Doira' : marks('bezierCurveTo').length ? 'Yurak'
        : ({2:'Uçburçak',3:'Olmos',5:'Oltiburçak',9:'Yulduz'})[angles] || 'Kvadrat';
      checkChoice(name);
      break;
    }
    case 'pattern-next': {
      const seq = all('.edu-pattern-cell:not(.is-gap)').map(c=>c.textContent);
      const value = Number(seq[0]) ? +seq.at(-1)+Number(seq[1])-Number(seq[0]) : seq[seq.length%seq.indexOf(seq[0],1)];
      checkChoice(value);
      assert.equal(text('#pat-gap'),String(value));
      break;
    }
    case 'color-mixer': {
      const answer = paints[all('.edu-color-swatch').slice(0,2).map(c=>c.textContent).join('')];
      checkChoice(answer);
      assert.equal(text('#mix-result'),answer);
      assert(find('#mix-result').style.background);
      break;
    }
    case 'syllable-clap':
      checkChoice(word.match(/[AEIOUÖ]/gi).length);
      break;
    case 'vowel-sort': {
      const letter = text('.edu-sort-token span')[0];
      assert.notEqual(letter,'ʼ');
      checkChoice('AEIOUÖ'.includes(letter)?'unli':'other','.edu-sort-bin','k');
      break;
    }
    case 'opposite-words':
      checkChoice(opposites[word.split(' ')[0]]);
      break;
    case 'clock-time': {
      const hands = marks('lineTo');
      const angle = ([,x,y]) => (Math.atan2(x-width/2,canvas.height/2-y)*6/Math.PI+12)%12;
      const hh = Math.floor(angle(hands[1])+.01)%12 || 12;
      const mm = Math.round(angle(hands[0]))%12*5;
      checkChoice(String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0'));
      break;
    }
    case 'first-letter':
      checkChoice(letters[word]);
      break;
    default:
      if(game.grade) { playSchool(game,{find,all,hit,text,stars,nums}); break; }
      playExpedition(game,{find,all,hit,text,stars,nums});
  }
  assert(stars()>start,game.title+' '+prompt+' '+text('.edu-hud'));
  advance(1850);
}

function checkWheel() {
  const input = find('#edu-wheel-input');
  const spin = find('#edu-wheel-spin');
  const change = (val) => {
    input.value = val;
    input.dispatchEvent(new window.Event('input'));
  };
  change('Ali, ali,ALI');
  assert(spin.disabled);
  change('Ali,Vali,Zebo,Anora');
  const names = all('.edu-wheel-name').map(c=>c.textContent);
  assert.equal(names.length,4);
  assert(text('.lesson-strip span').includes('1/4'));
  for(let i=0;i<12;i++){
    hit(spin);
    assert(input.disabled && spin.disabled && find('#edu-wheel-clear').disabled);
    advance(4500);
    const rotation = find('#edu-wheel-disc').rotation;
    const winner = Math.round((360-rotation%360)/(360/names.length))%names.length;
    assert.equal(text('#edu-wheel-result strong'),names[winner]);
    answerLesson(41,{find,all,hit,text,getKidsProgress},'1/5');
  }
  change('a,a,a,a,'+Array.from({length:17},(_,i)=>'Ism'+i).join(','));
  assert.equal(all('.edu-wheel-name').length,16);
  assert(!find('.lesson-check'));
  assert(text('.lesson-strip span').includes('1/16'));
  hit(spin);
  advance(4500);
  answerLesson(41,{find,all,hit,text,getKidsProgress},'1/15');
  hit(find('#edu-wheel-clear'));
  assert(spin.disabled && !input.value);
}

assert.equal(EDU_ITEMS.length,62);
checkLessons(EDU_ITEMS);
assert.equal(new Set(EDU_ITEMS.map(g=>g.gameType)).size,59);
assert.equal(new Set(EDU_ITEMS.map(item => item.id)).size,EDU_ITEMS.length);
const failures = [];
for (const item of EDU_ITEMS) {
  const before = getKidsProgress();
  try {
    openEduGame(item);
    assert.equal(text('#edu-title'),item.title);
    assert(!find('.lesson-strip').hidden,item.title);
    assert(text('.lesson-strip span').length>12,item.title);
    assert(find('.game-seal'));
    assert.equal(find('#edu-more').getAttribute('aria-expanded'),'false');
    hit(find('#edu-hint-btn'));
    assert(text('#edu-hint-bubble').length>10);
    hit(find('#edu-hint-btn'));
    assert(!find('#edu-hint-bubble').classList.contains('is-visible'));
    let stages = 0;
    if (item.id===41) {
      checkWheel();
      assert.deepEqual(getKidsProgress(),before);
    } else {
      do {
        if (stages) hit(find('#edu-continue'));
        const game = item.gameType==='final-mix'
          ? EDU_ITEMS.find(g => text('#edu-sub').endsWith('· '+g.title)) : item;
        assert.equal(modal.dataset.game,game.gameType);
        assert.equal(find('.lesson-strip').dataset.lesson,String(game.id));
        const [initial,goal] = nums(meter());
        assert.equal(initial,0);
        assert(goal>0);
        const stageStart = stars();
        for (let i=0;!find('#edu-done') && !find('#edu-continue') && i<16;i++) {
          playQuestion(game);
          assert.equal(nums(meter())[0],stars()-stageStart);
        }
        assert.equal(stars()-stageStart,goal);
        assert.equal(find('.edu-progress-track i').style.width,'100%');
        if(find('#edu-continue')) answerLesson(game.id,{find,all,hit,text,getKidsProgress});
        stages++;
      } while(find('#edu-continue') && stages<4);
      assert.equal(stages,item.id===40 ? 3:1);
      assert(find('#edu-done'));
      answerLesson(item.id,{find,all,hit,text,getKidsProgress});
      assert.equal(getKidsProgress().games,before.games+1);
      assert.equal(text('.edu-finish-stars'),'★ '+(stars()-before.stars));
      assert.equal(JSON.parse(saved.get('alif-kids-progress-v1')).stars,stars());
      const total = stars();
      hit(find('#edu-replay'));
      assert(!find('.lesson-check'));
      assert(!find('.lesson-strip').hidden);
      frame();
      assert.equal(nums(meter())[0],0);
      assert.equal(stars(),total);
    }
    console.log('OK',item.id,item.title,stars()-before.stars,'★');
  } catch (err) {
    failures.push(item.id);
    console.error('FAIL',item.id,item.title,err.stack.split('\n').slice(0,7).join(' ').slice(0,550));
  } finally {
    closeEduGame();
    advance(4800);
    assert.equal(frames.size,0);
    assert.equal(timers.size,0);
    assert(!engine.isEduGameOpen());
  }
}
console.log('O‘tdi:',EDU_ITEMS.length-failures.length,'/ '+EDU_ITEMS.length+'. Kenglik:',width,'Ekran:',window.innerWidth,'Balandlik:',window.innerHeight,'Xatolar:',failures);
if(failures.length) process.exitCode = 1;

function stopGame() {
  closeEduGame();
  advance(2200);
  assert.equal(frames.size,0);
  assert.equal(timers.size,0);
  assert(!engine.isEduGameOpen());
}
const comparison = EDU_ITEMS.find(item=>item.id===14);
const symbol = (a,b) => a===b ? '=' : a>b ? '>' : '<';
const comparisonAnswer = () => symbol(...nums(text('.edu-hud-pill')));
function compare(wrong=false) {
  const answer = comparisonAnswer();
  const choice = all('#edu-body .edu-opt').find(c=>(c.dataset.v !== answer)===wrong);
  hit(choice);
  assert.equal(find('.lesson-strip').dataset.mode,wrong?'retry':'learn');
}
openEduGame(comparison);
frame();
compare();
assert.equal(text('.award-medal b'),'+1 ★');
assert.equal(all('.game-award').length,1);
hit(find('#edu-more'));
assert.equal(find('#edu-more').getAttribute('aria-expanded'),'true');
hit(find('#edu-head-replay'));
assert.equal(all('.game-award').length,0);
const first = find('.edu-game-canvas');
advance(2000);
assert.equal(find('.edu-game-canvas'),first);
assert.equal(meter(),'0 / 4 ★');
stopGame();

for (const missedBy of [1, 2, 0]) {
  const initial = stars();
  const initialGames = getKidsProgress().games;
  openEduGame(comparison);
  assert.equal(text('#edu-pvp-toggle'),'2 kişilik');
  hit(find('#edu-pvp-toggle'));
  assert.equal(find('#edu-pvp-toggle').getAttribute('aria-pressed'),'true');
  for (let player=1;player<=2;player++) {
    for (let i=0;i<4;i++) {
      frame();
      if (player===missedBy && i===0) {
        compare(true);
        advance(1100);
      }
      compare();
      advance(1700);
    }
    assert.equal(getKidsProgress().games, initialGames + (player===2 ? 1 : 0));
    if (player===1) {
      assert(!find('.lesson-check'));
      assert.equal(text('.edu-pvp-turn-tag'),'Navbatni topshiring');
      assert.equal(text('.edu-pvp-player.p2 strong'),'★ 0');
      hit(find('#edu-p2-start'));
      assert.equal(text('.edu-pvp-turn-tag'),'Navbat: 2-öyinçi');
      assert.equal(meter(),'0 / 4 ★');
    }
  }
  const winner = missedBy ? (3-missedBy)+'-o‘yinchi' : 'Durang';
  assert.ok(text('.edu-finish-title').includes(winner), text('.edu-finish-title'));
  assert.equal(stars(),initial+8);
  assert.equal(text('.edu-pvp-turn-tag'),'Yakuniy hisob');
  assert(!find('.edu-pvp-player.is-turn'));
  stopGame();
}

const studio=EDU_ITEMS.find(item=>item.id===59);
openEduGame(studio);
hit(find('#edu-pvp-toggle'));
const beforeStudio=getKidsProgress();
for(let p=1;p<=2;p++) {
  for(let round=0;round<5;round++) playQuestion(studio);
  if(p===1) {
    assert.equal(getKidsProgress().games,beforeStudio.games);
    hit(find('#edu-p2-start'));
    assert.equal(modal.dataset.game,'syllable-train');
    assert.equal(text('.edu-pvp-player.p1 strong'),'★ 5');
    assert.equal(text('.edu-pvp-player.p2 strong'),'★ 0');
  }
}
assert.equal(getKidsProgress().games,beforeStudio.games+1);
assert.equal(getKidsProgress().stars,beforeStudio.stars+10);
assert.equal(text('.edu-finish-title'),'Durang!');
hit(find('#edu-replay'));
assert.equal(text('.edu-pvp-turn-tag'),'Navbat: 1-öyinçi');
assert.equal(text('.edu-pvp-player.p1 strong'),'★ 0');
stopGame();

openEduGame(comparison);
hit(find('#edu-pvp-toggle'));
hit(find('.edu-fast-duel-btn'));
assert.equal(modal.dataset.game,'pvp-duel');
assert.equal(text('#edu-title'),'Tez Hisob Dueli');
hit(find('#edu-more'));
hit(find('#edu-head-replay'));
assert.equal(modal.dataset.game,'pvp-duel');
assert.equal(meter(),'0 / 7 ★');
hit(find('#edu-pvp-toggle'));
assert.equal(text('#edu-title'),comparison.title);
assert.equal(modal.dataset.game,comparison.gameType);
assert.equal(find('#edu-pvp-bar').style.display,'none');
stopGame();

engine.openPvpDuel('math');
for (let i=0;i<7;i++) {
  const before = stars();
  const q = text('.edu-duel-question');
  const [a,b] = nums(q);
  const answer = String(q.includes('+') ? a+b : q.includes('−') ? a-b : symbol(a,b));
  const buttons = all('.edu-duel-btn');
  const right = p => buttons.find(c=>c.dataset.p === p && c.dataset.v===answer);
  hit(buttons.find(c=>c.dataset.p==='2' && c.dataset.v!==answer));
  hit(right('2'));
  assert.equal(stars(),before);
  hit(right('1'));
  hit(right('1'));
  assert.equal(stars(),before+1);
  advance(1400);
}
assert(find('#edu-done'));
assert.equal(meter(),'7 / 7 ★');
stopGame();
let closed = 0;
openEduGame(comparison, () => closed++);
frame();
compare();
hit(find('#edu-swap-btn'));
const swapped = text('#edu-title');
assert.notEqual(swapped, comparison.title);
advance(2500);
assert.equal(text('#edu-title'), swapped);
assert.equal(closed, 0);
stopGame();
assert.equal(closed, 1);

const alphabet = EDU_ITEMS.find(g=>g.id===5);
openEduGame(alphabet);
hit(find('#edu-trace-this'));
assert.equal(modal.dataset.game, 'letter-trace');
assert.ok(find('.edu-trace-picker').hidden);
stopGame();
openEduGame(alphabet);
hit(find('#edu-more')); hit(find('#edu-pvp-toggle'));
assert.ok(find('#edu-trace-this').parentElement.hidden);
stopGame();

const refreshed = await import('../src/alif/edu-engine-legacy.js?reload');
assert.deepEqual(refreshed.getKidsProgress(), getKidsProgress());
console.log('OK Qayta boshlash, PvP g‘alaba va durang, tez duel, natijani qayta o‘qish');

const { paintPortal } = await import('../src/alif/portal-art.js');
const sample = createCanvas(200,200).getContext('2d');
const pictures=[];
for (const item of EDU_ITEMS) {
  paintPortal(sample,item,0);
  const start = sample.getImageData(0,0,200,200).data;
  assert(start.some((channel,i) => i % 4 === 3 && channel === 255),item.title);
  assert(!pictures.some(p=>p.equals(Buffer.from(start))),item.title+' kartasi takrorlandi');
  pictures.push(Buffer.from(start));
  paintPortal(sample,item,.6);
  assert.notDeepEqual(sample.getImageData(0,0,200,200).data,start,item.title);
}
const { createQuestCatalog } = await import('../src/alif/quest-catalog.js');
const catalog = createQuestCatalog(find('#view-projects'), EDU_ITEMS);
catalog.enter();
const portals = all('.quest-portal');
assert.deepEqual(portals.map(card => Number(card.dataset.gameId)), EDU_ITEMS.map(item => item.id));
assert.equal(new Set(portals.map(card => card.dataset.family)).size, 9);
portals.forEach((card,i) => {
  assert(card.querySelector('canvas.quest-portal-art[aria-hidden="true"]'));
  assert.equal(card.querySelector('.quest-portal-caption strong').textContent, EDU_ITEMS[i].title);
  assert.equal(card.querySelector('.quest-portal-caption > span').textContent, EDU_ITEMS[i].subGlyph);
  assert.equal(card.querySelector('.quest-portal-caption svg'), null);
});
assert.equal(text('.quest-count'), '62 / 62');
assert(portals.every(card => !card.hasAttribute('data-background') && card.querySelector('.quest-portal-window small') && card.querySelector('.quest-portal-caption strong')));
assert.equal(new Set(all('.quest-insignia').map(icon => icon.innerHTML)).size, new Set(EDU_ITEMS.map(item => item.category)).size + 1);
const search = find('#proj-search-input');
function searchFor(value) {
  search.value = value;
  search.dispatchEvent(new window.Event('input'));
}
for (const query of ['Qushlar kundaligi','Quşlar kundaligi','Kumush tasma','Kumuş tasma']) {
  searchFor(query);
  assert.equal(portals.filter(card => !card.hidden).length,1,query);
}
searchFor('Ismlar ğildiragi');
assert.deepEqual(portals.filter(card => !card.hidden), [portals.at(-1)]);
assert.equal(text('.quest-count'), '1 / 62');
const beforeWheel = getKidsProgress();
hit(portals.at(-1));
assert.equal(portals.at(-1).getAttribute('aria-busy'),'true');
assert.equal(all('.portal-run').length,1);
advance(1000);
hit(portals.at(-1));
advance(999);
assert.equal(engine.isEduGameOpen(),false);
advance(1);
assert.equal(engine.isEduGameOpen(),true);
assert.equal(find('.portal-run'),null);
assert(!portals.at(-1).hasAttribute('aria-busy'));
assert.equal(portals.at(-1).getAttribute('aria-current'), 'true');
assert.equal(modal.dataset.game, 'name-wheel');
checkWheel();
assert.deepEqual(getKidsProgress(), beforeWheel);
stopGame();
searchFor('___mavjud_emas___');
assert.equal(text('.quest-count'), '0 / 62');
assert(!find('.quest-empty').hidden);
searchFor('');
hit(portals[13]);
searchFor('___mavjud_emas___');
advance(2000);
assert.equal(engine.isEduGameOpen(),false);
assert.equal(find('.portal-run'),null);
searchFor('');
hit(portals[13]);
window.dispatchEvent(Object.assign(new window.Event('keydown'),{key:'Escape'}));
advance(2000);
assert.equal(engine.isEduGameOpen(),false);
hit(portals[13]);
catalog.leave();
advance(2000);
assert.equal(engine.isEduGameOpen(),false);
catalog.enter();
hit(portals[13]);
hit(portals[0]);
advance(2000);
assert.equal(text('#edu-title'), EDU_ITEMS[13].title);
assert.equal(portals[13].getAttribute('aria-current'), 'true');
assert(!portals.at(-1).hasAttribute('aria-current'));
stopGame();
assert(find('#quest-filter-box').hidden);
hit(find('.filter-toggle'));
assert(!find('#quest-filter-box').hidden);
const categories = all('.quest-filters button');
hit(categories.find(button => button.textContent === EDU_ITEMS[0].category));
assert.equal(categories.filter(button => button.getAttribute('aria-pressed') === 'true').length, 1);
assert.deepEqual(portals.filter(card => !card.hidden).map(card => Number(card.dataset.gameId)),
  EDU_ITEMS.filter(item => item.category === EDU_ITEMS[0].category).map(item => item.id));
assert(find('#quest-filter-box').hidden);
hit(find('.filter-toggle'));
hit(categories[0]);
const grades=all('.grade-picker button');
assert.equal(grades.length,5);
const {forGrade}=await import('../src/alif/game-grades.js');
for(let grade=1;grade<=4;grade++) {
  hit(grades[grade]);
  assert.equal(grades[grade].getAttribute('aria-pressed'),'true');
  const eligible=EDU_ITEMS.filter(g=>forGrade(g,grade));
  const visible=()=>all('.quest-portal').filter(card=>!card.hidden).map(card=>Number(card.dataset.gameId));
  assert.deepEqual(visible().slice(0,3),[40,41,42].map(n=>n+grade*3));
  assert.deepEqual([...visible()].sort(),eligible.map(g=>g.id).sort());
  assert.equal(visible().includes(1),grade===1);
  assert.equal(visible().includes(52),grade===4);
  assert.equal(text('.quest-count'),eligible.length+' / '+eligible.length);
  searchFor('Muz ko‘zgusi');
  assert.equal(visible().length,grade===1?1:0);
  searchFor('');
  openEduGame(eligible.find(g=>g.grade));
  hit(find('#edu-swap-btn'));
  assert(eligible.some(g=>g.title===text('#edu-title')));
  stopGame();
  openEduGame(EDU_ITEMS.find(g=>g.id===40));
  for(let stage=0;stage<3;stage++) {
    if(stage) hit(find('#edu-continue'));
    const game=eligible.find(g=>text('#edu-sub').endsWith('· '+g.title));
    assert(game,text('#edu-sub'));
    for(let q=0;!find('#edu-done') && !find('#edu-continue') && q<16;q++) playQuestion(game);
  }
  assert(find('#edu-done'));
  stopGame();
  console.log('OK',grade+'-sinf',eligible.length,'o‘yin, almashtirish va sayohat');
}
hit(grades[0]);
const level = find('#quest-level');
const chosenLevel = EDU_ITEMS[0].year;
assert(all('#quest-level option').some(option => option.value === chosenLevel));
Object.defineProperty(level, 'value', { value: chosenLevel });
level.dispatchEvent(new window.Event('change'));
assert.deepEqual(portals.filter(card => !card.hidden).map(card => Number(card.dataset.gameId)),
  EDU_ITEMS.filter(item => item.year === chosenLevel).map(item => item.id));
for (const [locale, title] of [['ru','Игры'], ['en','Games'], ['kaa','Oyınlar'], ['uz','Öyinlar']]) {
  window.__alifLang = locale;
  window.dispatchEvent(new window.Event('alif:lang'));
  assert.equal(text('.quest-page-title h1'), title);
}
catalog.leave();
for(const requested of ['1','2','3','4','5','matn']) {
  window.location=new URL('http://localhost/oyinlar/?sinf='+requested+'&demo=1');
  window.history={replaceState(_,title,url){ window.location=url; }};
  const section=document.createElement('section');
  const linked=createQuestCatalog(section,EDU_ITEMS);
  const grade=Number(requested)>=1&&Number(requested)<=4?Number(requested):0;
  assert.equal(section.querySelector('.grade-picker [aria-pressed="true"]').dataset.grade,String(grade));
  const ids=[...section.querySelectorAll('.quest-portal')].filter(c=>!c.hidden).map(c=>Number(c.dataset.gameId));
  assert.deepEqual(ids.sort(),EDU_ITEMS.filter(item=>forGrade(item,grade)).map(item=>item.id).sort());
  hit(section.querySelector('.grade-picker [data-grade="2"]'));
  assert.equal(window.location.searchParams.get('sinf'),'2');
  assert.equal(window.location.searchParams.get('demo'),'1');
  hit(section.querySelector('.grade-picker [data-grade="0"]'));
  assert.equal(window.location.searchParams.has('sinf'),false);
  linked.leave();
}
console.log('OK 1–4-sinf havolalari va noto‘g‘ri sinf uchun umumiy katalog');
console.log('OK 62 portal, 9 oila, qidiruv, toifa, daraja, tillar va o‘yin ochilishi');
