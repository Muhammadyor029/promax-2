import assert from 'node:assert/strict';
import {parseHTML} from 'linkedom';
import {createCanvas,Path2D} from '@napi-rs/canvas';
import {portalAnimator} from '../src/alif/portal-art.js';
import {initTouchFeedback,starReward,clearReward} from '../src/alif/game-experience.js';

const {document,window}=parseHTML('<html><body><section id="view-projects"></section></body></html>');
let frame,observe,scheduled=0;
Object.assign(globalThis,{document,window,Path2D,
  requestAnimationFrame(cb){frame=cb;return ++scheduled;},
  cancelAnimationFrame(){frame=null;},
  IntersectionObserver: class {
    constructor(callback){observe=callback;}
    observe(){}
    disconnect(){}
  }
});
const contexts=new WeakMap();
window.HTMLCanvasElement.prototype.getContext=function(){
  if(!contexts.has(this))contexts.set(this,createCanvas(this.width,this.height).getContext('2d'));
  return contexts.get(this);
};
let touch=false;
window.matchMedia=query=>({matches:query.includes('pointer')&&touch});
const section=document.querySelector('section');
for(touch of [false,true]){
  section.innerHTML='<button class="quest-portal"><canvas width="1" height="1"></canvas></button>'.repeat(54);
  const cards=[...section.querySelectorAll('button')];
  const animation=portalAnimator(section);
  cards.forEach((card,i)=>animation.add(card,{id:i+1,art:'olma'}));
  animation.enter();
  observe(cards.slice(0,8).map(target=>({target,isIntersecting:true})));
  const surface=cards[0].firstElementChild;
  assert.equal(surface.width,touch?192:288);
  assert.equal(cards[8].firstElementChild.getAttribute('width'),'1');
  assert(!contexts.has(cards[8].firstElementChild));
  assert(!frame);
  cards[0].dispatchEvent(new window.Event('pointerover',{bubbles:true}));
  if(!touch) {
    assert(frame);
    frame(60);
    document.body.classList.add('is-game-open');
    window.dispatchEvent(new window.Event('alif:gamemodal'));
    assert(!frame);
    document.body.classList.remove('is-game-open');
    window.dispatchEvent(new window.Event('alif:gamemodal'));
    assert(frame);
  } else assert(!frame);
  observe([{target:cards[0],isIntersecting:false}]);
  assert(!frame);
  assert.equal(surface.width,1);
  animation.leave();
}
initTouchFeedback();
const hit=()=>section.firstElementChild.dispatchEvent(Object.assign(new window.Event('pointerdown',{bubbles:true}),{button:0,clientX:85,clientY:80}));
hit();hit();
assert.equal(document.querySelectorAll('.tap-flare').length,1);
starReward(1);starReward(1);
assert.equal(document.querySelectorAll('.game-award').length,1);
assert.equal(document.querySelectorAll('.game-award i').length,8);
clearReward();
assert(!document.querySelector('.game-award'));
console.log('OK — katalog tinch holatda, bitta faol karta, telefon, buferni bo‘shatish, nur va mukofot.');
