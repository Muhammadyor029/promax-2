const stampLetters = ['Ş', 'Ç', 'Ö', 'Ğ'];
const stampWords = [
  ['SHAR', ['Ş', 'AR']],
  ['CHO‘L', ['Ç', 'Ö', 'L']],
  ['G‘ISHT', ['Ğ', 'I', 'Ş', 'T']]
];
const stampButton = (key, label, aria = label) =>
  `<button type="button" data-key="${key}" aria-label="${aria}">${label}</button>`;

function printingPress({r, view, note, fail, win}) {
  const [oldWord, parts] = stampWords[r];
  const stamps = parts.filter(part => stampLetters.includes(part));
  let filled = 0;
  function draw() {
    let index = 0;
    const word = parts.map(part => {
      if (!stampLetters.includes(part)) return part;
      index++;
      return index <= filled ? part : '<i>□</i>';
    }).join('');
    view('Yangi yozuvda ter', `<div class="lab-proof"><small>Avvalgi yozuv</small><b>${oldWord}</b><small>Yangi yozuv</small><strong>${word}</strong></div><div class="lab-keys">${stampLetters.map(c => stampButton(c,c)).join('')}</div>`);
  }
  draw();
  note('Sh → Ş · Ch → Ç · O‘ → Ö · G‘ → Ğ');
  return key => {
    if (key !== stamps[filled]) return fail('Bo‘sh katakni chapdan o‘ngga to‘ldir. Sh → Ş, Ch → Ç, O‘ → Ö, G‘ → Ğ.');
    filled++;
    draw();
    if (filled === stamps.length) win(oldWord + ' → ' + parts.join(''));
    else note('Birinchi harf joyida. Keyingi bo‘sh katakka mos harfni bos.');
  };
}

function ruler({r, view, note, fail, win}) {
  const start = r === 0 ? 0 : r + Math.floor(Math.random() * 2);
  const length = 2 + Math.floor(Math.random() * 4);
  const end = start + length;
  let measured = 0;
  function draw() {
    const marks = Array.from({length: 10}, (_,i) => `<span>${i}</span>`).join('');
    view('Tasmaning uzunligini o‘lcha', `<div class="lab-ruler" role="img" aria-label="Tasmaning boshi ${start}, oxiri ${end} santimetrda"><div class="lab-scale"><i style="left:${start/9*100}%;width:${length/9*100}%"></i><div>${marks}</div></div></div><div class="lab-keys">${stampButton('minus','−','Bir santimetr kamaytir')}<strong>${measured} sm</strong>${stampButton('plus','+','Bir santimetr oshir')}${stampButton('measure','Tekşir')}</div>`);
  }
  draw();
  note('Ikkita qo‘shni chiziq orasida 1 sm bor.');
  return key => {
    if (key === 'measure') {
      if (measured === length) return win(`${end} − ${start} = ${length} sm`);
      return fail(`Tasma ${start} dan ${end} gacha. Oradagi bo‘shliqlarni sana.`);
    }
    measured = Math.min(9, Math.max(0, measured + (key === 'plus' ? 1 : -1)));
    draw();
  };
}

function birds({r, view, note, fail, win}) {
  const species = ['Çumçuq', 'Kabutar', 'Qarğa'];
  const offset = Math.floor(Math.random() * species.length);
  const sightings = [[2,1,0,1,0,0], [1,2,2,0,1,2,1], [0,2,1,0,1,2,0,1]][r].map(i => (i + offset) % species.length);
  const counts = [0,0,0];
  function draw() {
    const journal = sightings.map(i => `<span>${species[i]}</span>`).join('');
    const columns = species.map((name,i) => stampButton(i, `<b>${counts[i]}</b><i style="--units:${counts[i]}"></i><span>${name}</span>`, name+' '+counts[i]+', ustunni oshir')).join('');
    view('Kuzatuvdan diagramma tuz', `<div class="lab-journal">${journal}</div><div class="lab-bars">${columns}</div><div class="lab-keys">${stampButton('verify','Tekşir')}</div>`);
  }
  draw();
  note('Har bir yozuv bitta qush. Ustunni bosib 1 qo‘sh. 5 dan keyin 0 keladi.');
  return key => {
    if (key === 'verify') {
      const mismatch = counts.findIndex((n,i) => n !== sightings.filter(s => s === i).length);
      return mismatch < 0 ? win('Har bir kuzatuv diagrammaga tushdi!') : fail(species[mismatch]+' yozuvlarini yana birma-bir sana.');
    }
    counts[Number(key)] = (counts[Number(key)] + 1) % 6;
    draw();
  };
}

const directions = {right:[1,0,'→','O‘ng'], down:[0,1,'↓','Past'], left:[-1,0,'←','Chap'], up:[0,-1,'↑','Yuqori']};
function rover({r, view, note, fail, win}) {
  const routes = [[0,1,2,5,8], [0,3,6,7,8,5,2], [6,3,0,1,4,5,8]];
  const route = routes[r];
  const start = route[0], goal = route.at(-1), queue = [];
  let position = start;
  function draw() {
    const map = Array.from({length:9}, (_,i) => {
      const label = i === position ? 'Robot' : i === goal ? 'Manzil' : route.includes(i) ? 'Yo‘l' : 'Tosh';
      const symbol = {'Robot':'◆','Manzil':'★','Yo‘l':'·','Tosh':'▧'}[label];
      return `<span aria-label="${Math.floor(i/3)+1}-qator ${i%3+1}-ustun: ${label}" data-cell="${label}">${symbol}</span>`;
    }).join('');
    const arrows = Object.entries(directions).map(([key,[,,icon,label]]) => stampButton(key,icon,label)).join('');
    view('Robotni yulduzga yetkaz', `<div class="lab-route">${map}</div><div class="lab-program">${queue.map(k=>directions[k][2]).join(' ') || '◆ → ★'}</div><div class="lab-keys">${arrows}</div><div class="lab-keys">${stampButton('undo','Ortga')}${stampButton('run','Yurgiz')}</div>`);
  }
  draw();
  note('◆ robot, ★ manzil, ▧ tosh. Avval yo‘lni rejalab, keyin «Yurgiz»ni bos.');
  return key => {
    position = start;
    if (key === 'run') {
      for (const [index, step] of queue.entries()) {
        const [dx,dy] = directions[step];
        const x = position % 3 + dx, y = Math.floor(position/3) + dy, next = 3*y+x;
        if (x<0 || x>2 || !route.includes(next)) {
          draw();
          return fail(`${index+1}-buyruqda yo‘l yopiq. «Ortga» bilan oxirgi buyruqni olib tashla.`);
        }
        position = next;
      }
      draw();
      return position === goal ? win('Dasturing robotni yulduzga olib keldi!') : fail('Robot shu yerda to‘xtadi. Manzilgacha buyruq qo‘sh.');
    }
    if (key === 'undo') queue.pop();
    else if (queue.length < 12 && directions[key]) queue.push(key);
    else return note('12 ta buyruq joylashdi. «Ortga» bilan tahrir qil.');
    draw();
    note('Buyruqlar chapdan o‘ngga bajariladi.');
  };
}

export const workshopGames = {'letter-press':printingPress, 'ribbon-ruler':ruler, 'bird-chart':birds, 'rover-route':rover};
