import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import { countingBoard, multiplicationPrompt } from '../src/alif/counting-board.ts';

globalThis.document = parseHTML('<html><body></body></html>').document;
let checked = 0;
for (const sign of ['+', '−', '×']) {
  for (let left = 0; left <= 10; left++) {
    for (let right = 0; right <= 10; right++) {
      if (sign === '−' && right > left) continue;
      const state = { left, right, sign };
      const board = countingBoard(state,'uz');
      const output = board.querySelector('output');
      const toggle = board.querySelector('.bead-reveal');
      const result = sign === '+' ? left + right : sign === '−' ? left - right : left * right;
      assert.equal(output.textContent, '?');
      toggle.click();
      assert.equal(Number(output.textContent), result);
      assert.equal(board.querySelectorAll('i:not(.taken)').length, result);
      assert.equal(board.querySelectorAll('.taken').length, sign === '−' ? right : 0);
      const [,inc,dec] = board.querySelectorAll('.bead-number button');
      assert.equal(inc.disabled, left === 10);
      assert.equal(dec.disabled, right === 0);
      if (!inc.disabled) {
        inc.click();
        assert.equal(output.textContent,'?');
        assert.equal(state.left, left + 1);
      }
      checked++;
    }
  }
}
const state = { left: 2, right: 8, sign: '+' };
const board = countingBoard(state,'uz');
board.querySelectorAll('.bead-modes button')[1].click();
assert.deepEqual(state, { left: 8, right: 2, sign: '−' });
for (let n = 1; n <= 10; n++) {
  for (let i = 0; i < 10; i++) {
    const quiz = multiplicationPrompt(n, i);
    assert.equal(quiz.answer, String(n * (i+1)));
    assert.equal(new Set(quiz.options).size, 4);
    assert(quiz.options.includes(quiz.answer));
    assert.deepEqual(quiz, multiplicationPrompt(n, i+10));
  }
}
console.log('Hisoblash sinovlari o‘tdi.', checked, 'misol va 100 ta karra savoli.');
