import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { catalogGlass } from '../src/alif/catalog-glass.js';

const { document, window } = parseHTML('<html><body><section></section></body></html>');
Object.assign(globalThis, { document, window });
const section = document.querySelector('section');
window.HTMLCanvasElement.prototype.getContext = function () {
  return createCanvas(this.width,this.height).getContext('2d');
};
for (const mode of ['fallback','full','light']) {
  section.replaceChildren();
  document.body.classList.toggle('is-low-end',mode === 'light');
  window.CSS = { supports: () => mode !== 'fallback' };
  const glass = catalogGlass(section);
  const top = section.querySelector('.quest-glass-top');
  let height = 64;
  top.getBoundingClientRect = () => ({ width: 390, height });
  glass.enter();
  const layers = [...section.querySelectorAll('[data-gain]')];
  assert.equal(layers.length, { fallback:0, full:6, light:2 }[mode]);
  assert.equal(section.querySelector('.quest-glass').getAttribute('aria-hidden'),'true');
  if (layers.length) {
    const maps = [...section.querySelectorAll('filter')];
    assert.equal(maps.length,2);
    for (const [index,filter] of maps.entries()) {
      assert.equal(filter.firstElementChild.getAttribute('width'),'390');
      assert.equal(filter.firstElementChild.getAttribute('height'),'64');
      const source = await loadImage(filter.firstElementChild.getAttribute('href'));
      const ctx = createCanvas(4,256).getContext('2d');
      ctx.drawImage(source,0,0);
      for (const y of [0,32,64,128,192,224,255]) {
        const [x,value] = ctx.getImageData(1,y,1,1).data;
        const t = (index ? y : 255-y) / 255;
        const expected = (index ? -1 : 1) * (1 - Math.sqrt(1 - t*t));
        assert.equal(x,128);
        assert(Math.abs(value / 127.5 - 1 - expected) < .004);
      }
    }
    height = 80;
    window.dispatchEvent(new window.Event('resize'));
    const green = layers.find(el => el.getAttribute('data-gain') === '1');
    assert.equal(Number(green.getAttribute('scale')),160);
    glass.leave();
    height = 40;
    window.dispatchEvent(new window.Event('resize'));
    assert.equal(Number(green.getAttribute('scale')),160);
    glass.enter();
    assert.equal(Number(green.getAttribute('scale')),80);
    assert.equal(section.querySelectorAll('filter').length,2);
  }
  glass.leave();
}
console.log('OK — ikki chet, asl egrilik, ranglar, o‘lchamni almashtirish va yengil rejim');
