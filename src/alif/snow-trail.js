import { paintPortal } from './portal-art.js';

const trails = [
  ['..C', '.T*', 'R..'],
  ['*..C', '.TT.', '...*', 'R.T.'],
  ['*T.C.', '...T*', '.T...', '..TT.', 'R..*.']
];

const art = {
  T: '<path fill="#6f699c" d="M45 69h10v25H45z"/><path fill="#444986" d="M50 4 25 39h10L16 64h13L9 85h82L71 64h13L65 39h10Z"/><path fill="#808fda" d="M50 4 25 39h10L16 64h13L9 85l41-9Z"/><path fill="#f3fbff" d="M50 4 22 40q11 2 20-4l8 7 10-8 18 5ZM35 39 14 65l21-4 15 8 13-9 23 5-20-26 8 15-19-5-8 7-19-2ZM29 64 7 86l24-4 14 8 14-9 14 5 20-1-21-21 6 12-23-4-10 8-21-5Z"/>',
  '*': '<circle cx="50" cy="50" r="39" fill="#6652bc" stroke="#ebf7ff" stroke-width="4"/><path fill="#c5f6ff" d="M50 12 58 36 82 31 65 50 82 69 58 64 50 88 42 64 18 69 35 50 18 31 42 36Z"/><path fill="#8baafa" d="M50 12V50L18 31 42 36ZM50 50 82 69 58 64 50 88Z"/><path fill="white" d="m50 29 5 16 15 5-15 5-5 16-5-16-15-5 15-5Z"/>',
  C: '<g transform="rotate(31 50 50)" stroke-linejoin="round"><path d="M49 37Q7 9 41 10l6 11Q43-1 56 5q7 3-1 16Q73 0 75 15L55 39Z" fill="#60c192" stroke="#356977" stroke-width="3"/><path d="M50 95Q13 27 50 28T50 95Z" fill="#ff9e51" stroke="#994964" stroke-width="3"/><path d="M37 39Q49 32 62 40" fill="none" stroke="#ffe5c5" stroke-width="5" stroke-linecap="round"/><path d="M34 50h12m9 13h8M43 75h8" stroke="#ce5e46" stroke-width="4"/></g>',
  tracks: '<g fill="#7a82b9" transform="rotate(23 50 50)"><ellipse cx="36" cy="33" rx="6" ry="12"/><ellipse cx="64" cy="33" rx="6" ry="12"/><circle cx="42" cy="61" r="6"/><circle cx="57" cy="72" r="6"/></g>'
};

const icon = name => '<svg aria-hidden="true" viewBox="0 0 100 100">' + art[name] + '</svg>';
const arrows = { ArrowUp: [0,-1,'Yuqoriga'], ArrowRight: [1,0,'O‘ngga'], ArrowDown: [0,1,'Pastga'], ArrowLeft: [-1,0,'Chapga'] };

function neighbor(index, dx, dy, size) {
  const x = index % size + dx;
  const y = Math.floor(index / size) + dy;
  return x < 0 || y < 0 || x >= size || y >= size ? -1 : y * size + x;
}

function nextStep(map, start, goal, size) {
  const queue = [{ index: start }];
  const seen = new Set([start]);
  for (const tile of queue) {
    for (const [dx,dy,name] of Object.values(arrows)) {
      const index = neighbor(tile.index,dx,dy,size);
      if (index < 0 || seen.has(index) || map[index] === 'T') continue;
      const first = tile.first || { index, name };
      if (map[index] === goal) return first;
      if (map[index] !== 'C') queue.push({ index, first });
      seen.add(index);
    }
  }
}

export function startSnowTrail({ root, setGoal, addStar, miss, later, finish }) {
  let level = 0;
  let locked = false;
  let position, size, map, cells, rabbit, message, tally, total, left;
  const flip = Math.random() < .5;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  setGoal(trails.length);

  function draw() {
    cells.forEach((button,index) => {
      const tile = map[index];
      const adjacent = Object.values(arrows).some(([dx,dy]) => neighbor(position,dx,dy,size) === index);
      button.dataset.tile = index === position ? 'R' : tile;
      button.classList.toggle('can-hop', adjacent && tile !== 'T' && (tile !== 'C' || !left));
      button.classList.remove('suggested');
      const label = index === position ? 'Quyon' : ({T:'Archa',C:'Sabzi','*':'Qor parchasi',tracks:'Iz'})[tile] || 'Qor';
      button.setAttribute('aria-label', label + ', ' + (Math.floor(index/size)+1) + '-qator, ' + (index%size+1) + '-ustun');
      if (index === position) button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
      if (button.dataset.paint !== tile) {
        button.innerHTML = art[tile] ? icon(tile) : '';
        button.dataset.paint = tile;
      }
    });
    rabbit.style.transform = 'translate(' + (position%size)*100 + '%, ' + Math.floor(position/size)*100 + '%)';
    tally.textContent = '❄ ' + (total-left) + ' / ' + total;
  }

  function guide() {
    if (locked) return;
    const move = nextStep(map,position,left ? '*' : 'C',size);
    if (!move) return;
    cells[move.index].classList.add('suggested');
    message.textContent = move.name + ' bir katak sakra!';
  }

  function hop(index) {
    if (locked || index === position) return;
    if (index < 0 || map[index] === 'T' || !Object.values(arrows).some(([dx,dy]) => neighbor(position,dx,dy,size) === index)) {
      message.textContent = map[index] === 'T' ? 'Archani aylanib o‘t.' : 'Faqat yonma-yon katakka sakra.';
      miss();
      return;
    }
    if (map[index] === 'C' && left) {
      message.textContent = 'Avval qor parchalarini yig‘.';
      return;
    }
    locked = true;
    const landed = map[index];
    map[position] = 'tracks';
    position = index;
    if (landed === '*') left--;
    map[index] = '.';
    draw();
    if (!reduced) rabbit.firstElementChild.animate?.([
      { transform:'translateY(0) scale(1,.93)' },
      { transform:'translateY(-23%) scale(.97,1.06)',offset:.46 },
      { transform:'translateY(0) scale(1.07,.93)',offset:.88 },
      { transform:'none' }
    ], { duration:250, easing:'ease-in-out' });
    if (landed === 'C') {
      message.textContent = 'Ajoyib! Quyon sabziga yetdi!';
      addStar();
      level++;
      later(() => {
        if (level === trails.length) finish('Mohir yo‘lchi!', 'Quyon bilan uchta qorli yo‘ldan o‘tding!');
        else startLevel();
      }, 900);
      return;
    }
    message.textContent = !left ? 'Endi sabziga bor!' : landed === '*' ? 'Barakalla! Yana qor parchasi bor.' : 'Qor parchalarini yig‘.';
    later(() => { locked = false; }, reduced ? 0 : 250);
  }

  function startLevel() {
    const rows = trails[level];
    size = rows.length;
    map = rows.flatMap(row => flip ? [...row].reverse() : [...row]);
    total = left = map.filter(tile => tile === '*').length;
    position = map.indexOf('R');
    map[position] = '.';
    root.innerHTML = `<div class="snow-trail">
      <div class="edu-hud"><span>Yo‘l ${level+1} / ${trails.length}</span><span class="edu-hud-pill"></span></div>
      <div class="edu-banner" role="status" aria-live="polite"></div>
      <div class="snow-board" role="group" aria-label="Quyon yo‘li" style="--size:${size}">
        <div class="snow-hare" aria-hidden="true"><canvas width="224" height="224"></canvas></div>
      </div>
      <div class="snow-tools"><span>Yon katakni bos yoki ↑ ↓ ← →</span><button type="button">Yo‘l ko‘rsat</button></div>
    </div>`;
    const board = root.querySelector('.snow-board');
    rabbit = root.querySelector('.snow-hare');
    paintPortal(rabbit.firstElementChild.getContext('2d'), { id:42,art:'snow-bunny' }, 1);
    message = root.querySelector('.edu-banner');
    message.textContent = level ? 'Qor parchalarini yig‘, keyin sabziga bor.' : 'Qor parchasini ol, keyin sabziga bor.';
    tally = root.querySelector('.edu-hud-pill');
    cells = map.map((_,i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'snow-tile';
      button.addEventListener('click', () => hop(i));
      board.append(button);
      return button;
    });
    root.querySelector('.snow-tools button').addEventListener('click',guide);
    locked = false;
    draw();
    if (level) cells[position].focus({preventScroll:true});
  }

  function keydown(event) {
    const direction = arrows[event.key];
    if (!direction || event.ctrlKey || event.altKey || event.metaKey) return;
    event.preventDefault();
    hop(neighbor(position,direction[0],direction[1],size));
    cells[position].focus({preventScroll:true});
  }
  startLevel();
  window.addEventListener('keydown',keydown);
  return () => {
    locked = true;
    window.removeEventListener('keydown',keydown);
  };
}
