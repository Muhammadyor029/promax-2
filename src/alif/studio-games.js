const button = (key, label, {pressed, disabled = false, aria} = {}) =>
  `<button type="button" data-key="${key}"${disabled ? ' disabled' : ''}${pressed === undefined ? '' : ` aria-pressed="${pressed}"`}${aria ? ` aria-label="${aria}"` : ''}>${label}</button>`;

function syllableTrain({r, view, note, fail, win}) {
  const puzzles = [
    {word: 'Bola', parts: ['bo','la'], choices: ['la','ol','bo']},
    {word: 'Çana', parts: ['ça','na'], choices: ['an','na','ça']},
    {word: 'Kapalak', parts: ['ka','pa','lak'], choices: ['lak','pal','pa','ka']},
    {word: 'Kutubxona', parts: ['ku','tub','xo','na'], choices: ['xo','kut','na','tu','ku','tub']},
    {word: 'Tomoşabin', parts: ['to','mo','şa','bin'], choices: ['bin','tam','şa','to','mo','ban']}
  ];
  const {word, parts, choices} = puzzles[r];
  let count = 0;
  function draw() {
    const wagons = parts.map((part, i) => `<span class="lab-wagon${i < count ? ' is-filled' : ''}">${i < count ? part : '·'}</span>`).join('');
    view(`«${word}» sözini böğinlarga ajrat`, `<div class="lab-train">${wagons}</div><div class="lab-keys">${choices.map(part => button(part, part)).join('')}</div>`);
  }
  draw();
  note('Birinçi böğinni top. Poyezd vagonlari çapdan öngga töladi.');
  return part => {
    if (part !== parts[count]) return fail('Sözni sekin ayt. Navbatdagi böğinni yana eshitib kör.');
    count++;
    draw();
    if (count === parts.length) win(parts.join(' · ') + ' — ' + parts.length + ' ta böğin!');
    else note('Vagon töldi. Keyingi böğinni tanla.');
  };
}

function calendar({r, view, note, fail, win}) {
  const [start, days] = [[2,3],[5,4],[7,6],[12,7],[15,9]][r];
  const target = start + days;
  let selected = null;
  function draw() {
    const names = ['Du','Se','Ço','Pa','Ju','Şa','Ya'].map(name => `<span aria-hidden="true">${name}</span>`).join('');
    const dates = Array.from({length:Math.max(14, Math.ceil(target / 7) * 7)}, (_, i) => {
      const date = i + 1;
      return button(date, date, {pressed: selected === date, aria: date === start ? date + '-kun, bugun' : date + '-kun'});
    }).join('');
    view(`Bugun oyning ${start}-kuni. ${days} kundan keyin qaysi sana?`, `<div class="lab-calendar">${names}${dates}</div><div class="lab-keys">${button('check','Tekşir',{disabled:selected === null})}</div>`);
  }
  draw();
  note('Bugunni sanama. Keyingi katakdan bir deb sana.');
  return key => {
    if (key === 'check') {
      if (selected === target) return win(`${start} + ${days} = ${target}. Manzil sanasi ${target}-kun!`);
      return fail(selected < target ? 'Bu sana hali erta. Keyingi kunlarga ötib sana.' : 'Bu sana keçroq. Bugundan keyingi kunni bir deb qayta sana.');
    }
    selected = Number(key);
    draw();
  };
}

function perimeter({r, view, note, fail, win}) {
  const shapes = [[4,2],[5,3],[6,4],[8,3],[9,5]];
  const [width,height] = shapes[r];
  const lengths = {top:width, right:height, bottom:width, left:height};
  const names = {top:'Yuqori', right:'Öng', bottom:'Past', left:'Çap'};
  const selected = new Set();
  const perimeter = 2 * (width + height);
  let choosingLength = false;
  function draw() {
    const edges = Object.entries(lengths).map(([side,length]) =>
      button(side, length + ' m', {pressed:selected.has(side),aria:names[side] + ' tomon, ' + length + ' metr'})).join('');
    const totals = [width + height, perimeter, perimeter + 2];
    if (r % 2 === 0) totals.reverse();
    const actions = choosingLength ? totals.map(value => button('length-'+value,value+' m')).join('') :
      `<output>${selected.size} / 4 tomon</output>${button('check','Tekşir')}`;
    view(choosingLength ? 'Jami neça metr panjara kerak?' : 'Boğ atrofiga panjara qur',
      `<div class="lab-fence">${edges}<span aria-hidden="true">✧</span></div><div class="lab-keys">${actions}</div>`);
  }
  draw();
  note('Panjara kerak bölgan tört tomonni belgila.');
  return key => {
    if (choosingLength) {
      if (!key.startsWith('length-')) return;
      if (Number(key.slice(7)) !== perimeter) return fail('Eni va böyi ikki martadan qöşiladi. Yana hisobla.');
      return win(`${width} + ${height} + ${width} + ${height} = ${perimeter} m. Bu perimetr!`);
    }
    if (key === 'check') {
      if (selected.size !== 4) return fail('Atrofni aylanib çiq. Panjarasiz qolgan tomonni belgila.');
      choosingLength = true;
      draw();
      return note('Tört tomon uzunligini qöş va jami metrni tanla.');
    }
    if (selected.has(key)) selected.delete(key); else selected.add(key);
    draw();
  };
}

function oddsBag({r, view, note, fail, win}) {
  const [numerator, denominator, capacity] = [[1,2,4],[2,3,6],[3,4,8],[1,3,9],[3,5,10]][r];
  let blue = 0, gold = 0;
  let predict = false;
  function draw() {
    const full = blue + gold >= capacity;
    const counters = Array.from({length:capacity}, (_,i) => `<span class="${i < blue ? 'blue' : i < blue+gold ? 'gold' : ''}">${i < blue ? '●' : i < blue+gold ? '◆' : '·'}</span>`).join('');
    if (predict) {
      view('Qaysi rangning çiqiş ehtimoli kattaroq?', `<div class="lab-bag" aria-hidden="true">${counters}</div><div class="lab-keys">${button('blue','● Kök')}${button('gold','◆ Oltin')}${button('equal','Teng')}</div>`);
      return;
    }
    view(`Kök don çiqiş ehtimoli ${numerator}/${denominator} bölsin`, `<div class="lab-bag" aria-hidden="true">${counters}</div><output>Kök ${blue} · Jami ${blue+gold} / ${capacity}</output><div class="lab-keys">${button('blue+','● Kök +',{disabled:full})}${button('gold+','◆ Oltin +',{disabled:full})}${button('blue-','● Kök −',{disabled:blue===0})}${button('gold-','◆ Oltin −',{disabled:gold===0})}</div><div class="lab-keys">${button('check','Tekşir')}</div>`);
  }
  draw();
  note(`Xaltaga ${capacity} ta don sol. Ehtimol = kök donlar soni / jami donlar soni.`);
  return key => {
    if (predict) {
      const likely = blue === gold ? 'equal' : blue > gold ? 'blue' : 'gold';
      if (key !== likely) return fail('Kök va oltin donlar sonini bir-biriga soliştir.');
      return win(`Kök: ${blue}, oltin: ${gold}. Doni köp rangning çiqiş ehtimoli kattaroq.`);
    }
    if (key === 'check') {
      if (blue + gold !== capacity) return fail(`Avval xaltani ${capacity} ta don bilan töldir.`);
      if (blue * denominator !== capacity * numerator) return fail('Donlardan birini çiqarib, ranglar nisbatini özgartir.');
      if (r >= 2) {
        predict = true;
        draw();
        return note('Xalta tayyor. Endi bitta don olinsa, qaysi rangning imkoniyati kattaroq?');
      }
      return win(`${blue}/${capacity} va ${numerator}/${denominator} teng. Nisbatni topding!`);
    }
    if (key === 'blue+') blue++;
    if (key === 'gold+') gold++;
    if (key === 'blue-') blue--;
    if (key === 'gold-') gold--;
    draw();
  };
}

export const studioGames = {
  'syllable-train': syllableTrain,
  'rain-calendar': calendar,
  'garden-fence': perimeter,
  'odds-bag': oddsBag
};
