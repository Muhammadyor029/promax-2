type Operation = '+' | '−' | '×';
type CountingState = { left: number; right: number; sign: Operation };

const messages = {
  uz: ['Donalar bilan hisobla', 'Birinchi son', 'Ikkinchi son', 'Bittaga kamaytir', 'Bittaga oshir', 'Qo‘shish', 'Ayirish', 'Ko‘paytirish', 'Javobni ko‘r', 'Javobni yashir'],
  kaa: ['Dáneler menen esapla', 'Birinshi san', 'Ekinshi san', 'Birge kemeyt', 'Birge arttır', 'Qosıw', 'Alıw', 'Kóbeytiw', 'Juwaptı kór', 'Juwaptı jasır'],
  ru: ['Считай с бусинами', 'Первое число', 'Второе число', 'Уменьшить', 'Увеличить', 'Сложение', 'Вычитание', 'Умножение', 'Показать ответ', 'Скрыть ответ'],
  en: ['Count the beads', 'First number', 'Second number', 'Decrease', 'Increase', 'Add', 'Subtract', 'Multiply', 'Show answer', 'Hide answer']
};

export function calculateBeads({ left, right, sign }: CountingState) {
  return sign === '+' ? left + right : sign === '−' ? left - right : left * right;
}

export function countingBoard(state: CountingState, lang: keyof typeof messages) {
  const copy = messages[lang];
  const board = document.createElement('section');
  board.className = 'counting-board';
  const signs: Operation[] = ['+', '−', '×'];
  let visible = false;
  board.innerHTML = `
    <h2>${copy[0]}</h2>
    <div class="bead-modes">${signs.map((sign,i)=>`<button type="button" aria-label="${copy[5+i]}">${sign}</button>`).join('')}</div>
    <div class="bead-equation">
      ${[1,2].map((n)=>`<div class="bead-number">
        <button type="button" aria-label="${copy[n]} · ${copy[3]}">−</button>
        <strong></strong>
        <button type="button" aria-label="${copy[n]} · ${copy[4]}">+</button>
      </div>`).join('<b></b>')}
      <span>=</span><output></output>
    </div>
    <div class="bead-tray" aria-hidden="true"></div>
    <button type="button" class="bead-reveal"></button>`;
  const modeButtons = board.querySelectorAll<HTMLButtonElement>('.bead-modes button');
  const reveal = board.querySelector<HTMLButtonElement>('.bead-reveal')!;
  const tray = board.querySelector<HTMLElement>('.bead-tray')!;
  const numbers = board.querySelectorAll<HTMLElement>('.bead-number');
  const keys = ['left','right'] as const;
  function paint() {
    const { left, right, sign } = state;
    const result = calculateBeads(state);
    board.querySelector('b')!.textContent = sign;
    board.querySelector('output')!.textContent = visible ? String(result) : '?';
    reveal.textContent = copy[visible ? 9 : 8];
    reveal.setAttribute('aria-pressed', String(visible));
    modeButtons.forEach((b,i)=>b.setAttribute('aria-pressed', String(signs[i] === sign)));
    numbers.forEach((group, i) => {
      const value = state[keys[i]];
      group.querySelector('strong')!.textContent = String(value);
      const limits = group.querySelectorAll('button');
      limits[0].disabled = value <= (sign === '−' && i === 0 ? right : 0);
      limits[1].disabled = value >= (sign === '−' && i === 1 ? left : 10);
    });
    const total = sign === '−' ? left : result;
    tray.style.setProperty('--columns', String(sign === '×' && left ? left : Math.max(1, Math.min(total,10))));
    tray.replaceChildren();
    if (!total) tray.textContent = '0';
    for (let i = 0; i < total; i++) {
      const bead = document.createElement('i');
      if (sign === '−' && i >= result) bead.className = 'taken';
      if (sign === '+' && i >= left || sign === '×' && Math.floor(i / left) % 2) bead.className = 'second';
      tray.appendChild(bead);
    }
  }
  numbers.forEach((group, i) => group.querySelectorAll('button').forEach((button, j) => {
    button.addEventListener('click', () => {
      state[keys[i]] += j ? 1 : -1;
      visible = false;
      paint();
    });
  }));
  modeButtons.forEach((b,i)=>b.addEventListener('click',()=>{
    state.sign = signs[i];
    if (state.sign === '−' && state.left < state.right) [state.left,state.right] = [state.right,state.left];
    visible = false;
    paint();
  }));
  reveal.addEventListener('click',()=>{ visible = !visible; paint(); });
  paint();
  return board;
}


export function multiplicationPrompt(factor: number, index: number) {
  const multiplier = index % 10 + 1;
  const value = factor * multiplier;
  const equation = `${factor} × ${multiplier}`;
  const alternatives = [value - factor, value + factor, value - 1, value + 1, value + 2, value - 2, value - 3];
  const choices = [...new Set([value, ...alternatives])].filter(n => n >= 0 && n <= 100);
  return { q: equation + ' = ?', answer: String(value), options: choices.slice(0, 4).map(String), explain: equation + ' = ' + value + '.' };
}
