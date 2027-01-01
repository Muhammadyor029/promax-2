import { paintPortal } from './portal-art.js';

const themes = [
  [],
  ['#ffdeb7','#854974','sun'], ['#b9f8ff','#4a459e','ink'], ['#a1ffe9','#1a6789','water'],
  ['#c8b9ff','#3a407f','peak'], ['#ffe2bf','#63448f','book'], ['#b9ffef','#24567b','sound'],
  ['#ffc8f4','#7843a0','sky'], ['#ffe7a8','#92516e','sun'], ['#c3e8ff','#4a399a','ink'],
  ['#ffc5bc','#8f435f','garden'], ['#fff3af','#403588','sky'], ['#a6ffe9','#206279','water'],
  ['#ffdebf','#7a465d','rail'], ['#b7f3ff','#365698','balance'], ['#fff3c4','#97526d','garden'],
  ['#94efff','#345397','bubble'], ['#ecbdff','#623786','orbit'], ['#ffe3c1','#724384','balance'],
  ['#ffc1e7','#644496','bubble'], ['#c0eaff','#31608c','peak'], ['#a8fff8','#344882','orbit'],
  ['#fcdd9e','#654684','ink'], ['#d5cdff','#523993','book'], ['#ffeabc','#684b99','sun'],
  ['#c2eaff','#3b569a','sky'], ['#aaffdb','#395994','rail'], ['#ffcefd','#713e8a','bubble'],
  ['#affaf0','#315a8c','sound'], ['#b6dfff','#394e99','ink'], ['#ffd5ac','#724480','balance'],
  ['#ffedaf','#61527f','sun'], ['#b8faff','#2e5480','rail'], ['#c6ffcb','#23556c','garden'],
  ['#e2ffd0','#226974','peak'], ['#ecd6ff','#663c96','book'], ['#ffdbaf','#6f4a85','ink'],
  ['#adffe3','#346484','orbit'], ['#ffd3ed','#784381','book'], ['#ffebae','#654081','garden'],
  ['#cce7ff','#47428a','peak'], ['#e3c4ff','#533f8e','sun'], ['#a6f5ff','#41659a','garden'],
  ['#c4f3ff','#3660a0','ink'], ['#ffebba','#514698','sky'], ['#afffe1','#245570','garden'],
  ['#ffe3ac','#744270','sun'], ['#eec6ff','#55388a','book'], ['#96edff','#27557f','water'],
  ['#c0ffdf','#30667e','garden'], ['#cfdaff','#3f357e','sky'], ['#baffe3','#1e6180','orbit'],
  ['#95f1ff','#225886','water'], ['#ffdeb4','#814862','sun'], ['#ead4ff','#614586','rail'],
  ['#f2ddff','#663e83','book'], ['#e7f8ff','#42567c','rail'],
  ['#bffae4','#36596a','garden'], ['#c5ddff','#41427f','sky'],
  ['#f4cdff','#644c88','rail'], ['#cce8ff','#3e5487','sky'],
  ['#c5f3e6','#3b646d','garden'], ['#ffe2b7','#674c83','peak']
];

export function styleGame(element,item) {
  const [aura,mist,scene]=themes[item.id] || themes[24];
  element.style.setProperty('--aura',aura);
  element.style.setProperty('--mist',mist);
  element.dataset.land=scene;
}

export function showGameIdentity(modal,item) {
  styleGame(modal,item);
  modal.dataset.activity=String(item.id || 'duel');
  modal.classList.toggle('is-classic',item.id >= 1 && item.id <= 42);
  const meta=modal.querySelector('.edu-top-meta');
  let art=meta.querySelector('.game-seal');
  if(!art) {
    art=document.createElement('canvas');
    art.className='game-seal';
    art.width=art.height=112;
    art.setAttribute('aria-hidden','true');
    meta.prepend(art);
  }
  const ctx=art.getContext('2d');
  if(ctx) paintPortal(ctx,item.id?item:{id:24,art:'yulduz'},0);
}

const motionOK=()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let burst,burstTimer,signal;
export function clearReward() {
  window.clearTimeout(burstTimer);
  burst?.remove();
  burst=null;
}
export function starReward(n=1) {
  const modal=document.querySelector('#edu-modal.is-open');
  const host=modal || document.body;
  clearReward();
  if(!signal) {
    signal=document.createElement('span');
    signal.className='award-reader';
    signal.setAttribute('role','status');
    signal.setAttribute('aria-live','polite');
  }
  host.append(signal);
  signal.textContent=`To‘g‘ri! ${n} ta yulduz qo‘shildi.`;
  burst=document.createElement('div');
  burst.setAttribute('aria-hidden','true');
  burst.className='game-award';
  const small=document.body.classList.contains('is-low-end');
  const amount=small?4:8;
  let sparks='';
  if(motionOK()) for(let i=0;i<amount;i++) {
    const angle=i*2*Math.PI/amount+.26;
    sparks+=`<i style="--x:${Math.cos(angle)*(i%2?108:83)}px;--y:${Math.sin(angle)*74}px;--wait:${i%3*44}ms">✦</i>`;
  }
  burst.innerHTML=`<div class="award-ring"></div>${sparks}
    <div class="award-medal"><svg viewBox="0 0 80 80" fill="#fff6ce">
    <path stroke="white" stroke-width="2.5" stroke-linejoin="round" d="M40 3 51 26 77 30 58 49 62 75 40 63 18 75 22 49 3 30 29 26Z"/>
    <path fill="#edb68e" d="M40 3V41L51 26ZM77 30 40 41 58 49ZM62 75 40 41 40 63ZM18 75 40 41 22 49ZM3 30 40 41 29 26Z"/>
    <path fill="#fff" d="M40 21 44 37 59 41 44 45 40 60 36 45 21 41 36 37Z"/></svg>
    <b>+${n} ★</b></div>`;
  host.append(burst);
  const meter=modal?.querySelector('.edu-progress-track i');
  if(motionOK()) meter?.animate?.([{filter:'brightness(1.9)'},{filter:'brightness(1)'}],{duration:660});
  burstTimer=window.setTimeout(clearReward,980);
}

export function initTouchFeedback() {
  const spark=document.createElement('div');
  spark.className='tap-flare';
  spark.setAttribute('aria-hidden','true');
  let timer;
  document.addEventListener('pointerdown',event=>{
    const target=event.target.closest?.('button,a,.edu-game-canvas');
    if(!target || target.disabled || event.button!==0 || !target.closest('#view-projects,#edu-modal,#dock,.alpha-host')) return;
    if(!motionOK()) return;
    spark.style.left=event.clientX+'px';
    spark.style.top=event.clientY+'px';
    document.body.append(spark);
    window.clearTimeout(timer);
    spark.getAnimations?.().forEach(anim=>anim.cancel());
    spark.animate?.([{opacity:.9,transform:'scale(.17)'},{opacity:.65,offset:.38},{opacity:0,transform:'scale(1.15)'}],{duration:530,easing:'ease-out'});
    timer=window.setTimeout(()=>spark.remove(),550);
  },{capture:true,passive:true});
}
