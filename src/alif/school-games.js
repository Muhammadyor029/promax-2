import { expeditions } from './expeditions.js';

import { studioGames } from './studio-games.js';
import { workshopGames } from './workshop-games.js';

const games = [
  [43,1,'ice-mirror','Muz ko‘zgusi','Naqshni aks ettir','Ijod','❖','Chiziqdan bir xil uzoqlikdagi kataklarni top. O‘ngdagi katakni yana bossang, u o‘chadi.'],
  [44,1,'star-hide','Yashirin yulduzlar','Joyini eslab qol','Mantiq','✦','Yulduzlarning joyini eslab qol. «Yashir»ni bos, so‘ng o‘sha kataklarni och.'],
  [45,1,'pine-order','Archa qatori','Bo‘yiga qarab ter','Mantiq','▲','Ikkita archani ketma-ket bosib joyini almashtir. Eng past archa chapda bo‘lsin.'],
  [46,2,'snow-market','Qor bozori','Tangalarni tanla','Matematika','●','Narxga teng tangalarni tanla. Tanlangan tangani qayta bosib olib tashlashing mumkin.'],
  [47,2,'word-hunt','Yashirin so‘z','So‘zni top','Öqiş','ABC','So‘z bir qatorda yoki ustunda yashiringan. Avval birinchi, keyin oxirgi harfini bos.'],
  [48,2,'ice-pipes','Muzli quvurlar','Suvni ko‘lga yetkaz','Mantiq','┗','Quvurga bossang, u chorak buriladi. Suv chap yuqoridan keladi va o‘ng pastdan chiqishi kerak.'],
  [49,3,'winter-garden','Archa bog‘i','Ko‘paytirib ek','Matematika','×','To‘rtburchakning qarama-qarshi ikki burchagini bos. Qatorlar sonini ustunlar soniga ko‘paytir.'],
  [50,3,'one-stroke','Yulduz turkumi','Bir chiziqda chiz','Ijod','✧','Har chiziqdan bir marta o‘t. Toq sonli chiziq tutashgan nuqtadan boshlashga urin.'],
  [51,3,'polar-lights','Qutb chiroqlari','Hammasini yoq','Mantiq','☀','Bir katakka bossang, u va tepasi, pasti, ikki yonidagi chiroqlar almashadi. Qayta bossang, orqaga qaytadi.'],
  [52,4,'spring-water','Muz buloq','Suvni aniq o‘lcha','Matematika','◒','Bir idishdan boshqasiga quyishda suv birinchi idish bo‘shaguncha yoki ikkinchisi to‘lguncha oqadi.'],
  [53,4,'slice-lab','Kasrli pirog','Ulushlarni birlashtir','Matematika','½','Bir butun pirog 12 teng bo‘lak. Masalan, 1/3 ulush 4 bo‘lakka teng.'],
  [54,4,'word-ladder','So‘z zinasi','Bitta harfni almashtir','Öqiş','A→B','Har qadamda faqat bitta harf o‘zgaradi. Harflarning joyini almashtirma.'],
  [55,1,"letter-press","Harf bosmaxonasi","Eski va yangi yozuv","Alifbo","Ş","Böş katakka mos harf muhrini bos."],
  [56,2,"ribbon-ruler","Kumuş tasma","Chizg‘ich bilan o‘lcha","Matematika","↔","Tasmaning ikki uchini top va oraliqlarni sana."],
  [57,3,"bird-chart","Quşlar kundaligi","Kuzatuvdan diagrammaga","Matematika","▥","Qushlar ro‘yxatini o‘qib, har bir turga mos ustun qur."],
  [58,4,"rover-route","Qutb roboti","Buyruqlar yo‘lini tuz","Mantiq","◆","Robot uchun qadamlarni ter va dasturingni ishga tushir."],
  [59,1,"syllable-train","Böğin poyezdi","Böğinlarni ter","Öqiş","ABC","Sözni ayt va böğinlarini navbat bilan vagonlarga joyla."],
  [60,2,"rain-calendar","Taqvimda sana top","Kunlarni sana","Matematika","▦","Bugundan keyingi kunlarni sanab, uçraşuv sanasini top."],
  [61,3,"garden-fence","Boğ perimetri","Perimetr qur","Matematika","□","Boğning tört tomonini panjara bilan öra va jami uzunlikni top."],
  [62,4,"odds-bag","Rangli donlar","Ranglar nisbatini yasa","Matematika","⅔","Xaltadagi kök va oltin donlar sonini özgartirib, kerakli ehtimolni yasa."]
];

export const schoolItems = games.map(([id,grade,gameType,title,subGlyph,category,glyph,desc]) => ({
  id, grade, gameType, title, subGlyph, category, glyph, desc,
  year: ['','Ilk qadam','Boşlanğiç','Izlanuvchi','Bilimdon'][grade], art: gameType, accent: '#b9caff', bg: 'valley', config: {}
}));

const list = n => Array.from({length:n}, (_,i) => i);
const random = n => Math.floor(Math.random()*n);
function shuffle(values) {
  const a = [...values];
  for (let i=a.length-1;i>0;i--) {
    const j = random(i+1);
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}
const btn = (key,label,active=false,aria='') =>
  `<button type="button" data-key="${key}" class="${active?'lit':''}" ${aria?'aria-label="'+aria+'"':''}>${label}</button>`;
const tiles = (n,body) => `<div class="sc-grid" style="--cols:${n}">${body}</div>`;
const row = body => `<div class="sc-row">${body}</div>`;
const tree = '<svg viewBox="0 0 60 100" preserveAspectRatio="none" aria-hidden="true"><path fill="#a995ce" d="M25 76h10v23H25z"/><path d="M30 3 9 38h9L4 61h11L1 86h58L45 61h11L42 38h9Z" fill="#56bbbd" stroke="#e6ffff" stroke-width="2"/><path d="M30 3 9 38 30 27 51 38ZM4 61 30 50 56 61 30 55ZM1 86 30 73 59 86 30 79Z" fill="white"/></svg>';
const cell = (i,n) => `${1+Math.floor(i/n)}-qator, ${i%n+1}-ustun`;

function mirror({r,view,note,win,fail}) {
  const n = r===2?4:3, size=n*(3+Number(r>0));
  const left = new Set(shuffle(list(size)).slice(0,3+r*2));
  const right = new Set();
  const reflect = i=>i+n-1-2*(i%n);
  function draw() {
    const sample = list(size).map(i=>`<span class="${left.has(i)?'lit':''}">${left.has(i)?'❖':''}</span>`).join('');
    const copy = list(size).map(i=>btn(i,right.has(i)?'❖':'',right.has(i),cell(i,n)+(right.has(i)?', bo‘yalgan':''))).join('');
    view('O‘ng tomonda aksini yasa', '<div class="sc-mirror">'+tiles(n,sample)+tiles(n,copy)+'</div>'+row(btn('check','Tekshirish')));
  }
  draw();
  note('Chiziqqa yaqin katak aksida ham yaqin turadi.');
  return k=>{
    if(k==='check') {
      const errors=list(size).filter(i=>left.has(reflect(i))!==right.has(i));
      return errors.length?fail(`${errors.length} ta katakni o‘zgartirish kerak.`):win();
    }
    if(right.has(+k)) right.delete(+k); else right.add(+k);
    draw();
  };
}

function memory({r,view,note,win,fail}) {
  const n = r===0?3:4;
  const stars = new Set(shuffle(list(n*n)).slice(0,3+r));
  const found = new Set();
  let open = true;
  function draw() {
    view(open?'Yulduzlarni eslab qol':'Yulduzlar qayerda?',tiles(n,list(n*n).map(i=>{
      const lit = open?stars.has(i):found.has(i);
      return btn(i,lit?'★':'·',lit,cell(i,n)+(lit?', yulduz':''));
    }).join(''))+row(open?btn('hide','Yashir'):`${found.size} / ${stars.size} ★`));
  }
  draw();
  note('Tayyor bo‘lsang, «Yashir»ni bos.');
  return k=>{
    if(k==='hide') { open=false; note('Eslab qolgan kataklaringni och.'); }
    else if(open || found.has(+k)) return;
    else if(!stars.has(+k)) { open=true; found.clear(); fail('Yana bir qarab ol. Keyin «Yashir»ni bos.'); }
    else found.add(+k);
    draw();
    if(found.size===stars.size) win();
  };
}

function forest({r,view,note,win}) {
  const heights = shuffle(list(4+r));
  const sorted = ()=>heights.every((h,i)=>h===i);
  if(sorted()) heights.reverse();
  let first = -1;
  function draw() {
    view('Pastdan balandga ter', '<div class="sc-pines">'+heights.map((h,i)=>
      btn(i,`<i style="height:${33+h*12}%">${tree}</i>`,first===i,`${i+1}-archa, balandligi ${h+1}`)).join('')+'</div>');
    note(first<0?'Joyini almashtirish uchun ikkita archani bos.':'Endi boshqa archani tanla.');
  }
  draw();
  return k=>{
    if(first<0) first=+k;
    else { [heights[first],heights[k]]=[heights[k],heights[first]]; first=-1; }
    draw();
    if(sorted()) win();
  };
}

function market({r,view,note,win}) {
  const target = [8,17,38][r];
  const coins = shuffle([[1,2,2,5,5],[1,2,5,5,10,10],[1,2,5,10,10,20,20]][r]);
  const picked = new Set();
  function draw() {
    const sum = [...picked].reduce((s,i)=>s+coins[i],0);
    view(['Olma','Kitob','Chana'][r]+' narxi — '+target+' tanga',
      `<div class="sc-total">${sum} / ${target}</div>`+row(coins.map((c,i)=>btn(i,c,picked.has(i),c+' tanga'+(picked.has(i)?', tanlangan':''))).join('')));
    if(sum===target) return win();
    note(sum>target?`${sum-target} tanga ortiq. Birini qaytar.`:`Yana ${target-sum} tanga kerak.`);
  }
  draw();
  return k=>{ if(picked.has(k)) picked.delete(k); else picked.add(k); draw(); };
}

function hunt({r,view,note,win,fail}) {
  const word = shuffle([['QOR','OYI','NUR'],['OLMA','LOLA','BOLA'],['KITOB','QALAM','BULUT']][r])[0];
  const n = r===0?4:5, step = random(2)?n:1;
  const offset = random(n-word.length+1)*step+random(n)*(step===1?n:1);
  const alphabet = [...'ABDEFGIKLMNOPQRSTUVXYZ'].filter(a=>!word.includes(a));
  const letters = list(n*n).map(()=>alphabet[random(alphabet.length)]);
  [...word].forEach((a,i)=>{ letters[offset+i*step]=a; });
  let first=-1, selected=[];
  function draw() {
    view('So‘zni top — '+word,tiles(n,letters.map((a,i)=>btn(i,a,first===i||selected.includes(i))).join('')));
  }
  draw();
  note('So‘zning birinchi va oxirgi harfini bos.');
  return k=>{
    if(first===-1) {first=+k; draw(); note('Endi oxirgi harfni bos.'); return;}
    if(first===+k) { first=-1; draw(); note('Birinchi harfni tanla.'); return; }
    if(first===offset && +k===offset+step*(word.length-1)) {
      selected=list(word.length).map(i=>first+i*step); draw(); win();
    } else { first=-1; draw(); fail('Chapdan o‘ngga yoki yuqoridan pastga qara.'); }
  };
}

const pipePaths = [[0,1,2,5,8],[0,3,4,1,2,5,8],[0,1,2,5,4,3,6,7,8]];
function pipes({r,view,note,win}) {
  const route=pipePaths[r];
  const next=[-3,1,3,-1];
  const parts=list(9).map(i=>{
    const j=route.indexOf(i);
    if(j<0) return [0,random(2)+1];
    const a=j===0?3:next.indexOf(route[j-1]-i);
    const b=j===route.length-1?1:next.indexOf(route[j+1]-i);
    const turn=i===0?1:random(4);
    return [(a+turn)%4,(b+turn)%4];
  });
  function draw() {
    const wet=new Set();
    let i=0, input=3, done=false;
    while(parts[i]?.includes(input)&&!wet.has(i)) {
      wet.add(i);
      const out=parts[i].find(d=>d!==input);
      if(i===8 && out===1) {done=true;break;}
      if((out===1&&i%3===2)||(out===3&&i%3===0)) break;
      i+=next[out]; input=(out+2)%4;
    }
    const ends=['25 0','50 25','25 50','0 25'];
    const names=['yuqori','o‘ng','past','chap'];
    view('Suvni ko‘lga yetkaz','<div class="sc-pipes">'+tiles(3,parts.map(([a,b],j)=>
      btn(j,`<svg viewBox="0 0 50 50" aria-hidden="true"><path d="M${ends[a]} L25 25 ${ends[b]}" stroke="currentColor" fill="none" stroke-linejoin="round" stroke-width="12"/></svg>`,wet.has(j),cell(j,3)+', '+names[a]+' va '+names[b])).join(''))+'</div>');
    if(done) win();
  }
  draw(); note('Quvurni burish uchun ustiga bos.');
  return k=>{parts[k]=parts[k].map(d=>(d+1)%4);draw();};
}

function garden({r,view,note,win,fail}) {
  const target=[6,12,20][r];
  let first=-1;
  function draw(selected=[]) {
    view(`${target} ta archa ek`,tiles(5,list(25).map(i=>btn(i,selected.includes(i)?tree:'·',first===i||selected.includes(i),cell(i,5))).join('')));
  }
  draw(); note('To‘rtburchakning ikki qarama-qarshi burchagini bos.');
  return k=>{
    if(first===-1) {first=+k;draw();note('Endi qarama-qarshi burchakni tanla.');return;}
    const x=first%5,y=Math.floor(first/5),u=k%5,v=Math.floor(k/5);
    const rect=list(25).filter(i=>(i%5-x)*(i%5-u)<=0&&(Math.floor(i/5)-y)*(Math.floor(i/5)-v)<=0);
    first=-1; draw(rect);
    const result=`${Math.abs(x-u)+1} × ${Math.abs(y-v)+1} = ${rect.length}`;
    if(rect.length===target) win(result);
    else fail(result+'. Yana ikki burchakni tanla.');
  };
}

function stroke({r,view,note,win,fail}) {
  const points=[[[15,83],[50,15],[85,83]],[[15,15],[85,15],[85,85],[15,85]],[[15,86],[15,40],[50,12],[85,40],[85,86]]][r];
  const walk=[[0,1,2,0],[0,1,2,3,0,2],[0,1,2,3,4,0,3,1,4]][r];
  const edges=walk.slice(1).map((v,i)=>[walk[i],v]);
  const visited=[];
  const used=[];
  function draw() {
    const lines=edges.map(([a,b],i)=>`<line x1="${points[a][0]}" y1="${points[a][1]}" x2="${points[b][0]}" y2="${points[b][1]}" stroke="${used.includes(i)?'#9affed':'#948fcb'}" stroke-width="${used.includes(i)?2:1}" />`).join('');
    const nodes=points.map(([x,y],i)=>`<div style="left:${x}%;top:${y}%">${btn(i,i+1,visited.at(-1)===i)}</div>`).join('');
    view('Har chiziqdan bir marta o‘t',`<div class="sc-sky"><svg viewBox="0 0 100 100" aria-hidden="true">${lines}</svg>${nodes}</div>`+row(used.length+' / '+edges.length+btn('undo','↶ Ortga')));
    note(visited.length?'Yorug‘ nuqtaga tutashgan boshqa nuqtani bos.':'Birinchi nuqtani tanla.');
  }
  draw();
  return k=>{
    if(k==='undo') {visited.pop();used.pop();draw();return;}
    if(visited.length) {
      const from=visited.at(-1);
      const e=edges.findIndex(pair=>pair.includes(from)&&pair.includes(+k));
      if(from===+k || e<0 || used.includes(e)) return fail('Bo‘sh chiziqni tanla yoki ortga qayt.');
      used.push(e);
    }
    visited.push(+k); draw();
    if(used.length===edges.length) win();
    else if(!edges.some((pair,i)=>pair.includes(+k)&&!used.includes(i))) note('Bu yerda yo‘l tugadi. Ortga qaytib ko‘r.');
  };
}

function lights({r,view,note,win}) {
  const on=list(9).map(()=>true);
  function flip(i) {
    on.forEach((lit,j)=>{
      if(Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))<=1) on[j]=!lit;
    });
  }
  shuffle(list(9)).slice(0,1+r).forEach(flip);
  function draw() {
    view('Barcha chiroqlarni yoq',tiles(3,on.map((lit,i)=>btn(i,lit?'☀':'☾',lit,cell(i,3)+(lit?', yoniq':', o‘chiq'))).join('')));
    note('Bosilgan chiroq va yonidagilar birga o‘zgaradi.');
  }
  draw();
  return k=>{flip(+k);draw();if(on.every(Boolean)) win();};
}

function water({r,view,note,win}) {
  const [a,b,target]=[[3,5,2],[3,5,4],[4,7,5]][r];
  const capacity=[a,b], amount=[0,0];
  function draw() {
    const jars=capacity.map((c,i)=>`<section><div class="sc-jar" style="--fill:${amount[i]*100/c}%;--h:${75+9*c}px"><strong>${amount[i]} / ${c} L</strong></div>
      ${btn('f'+i,'To‘ldir',false,c+' litrli idishni to‘ldir')}${btn('e'+i,'Bo‘shat',false,c+' litrli idishni bo‘shat')}
      ${btn('p'+i,i?'← Quy':'Quy →',false,c+' litrli idishdan boshqasiga quy')}</section>`).join('');
    view(`Bir idishda ${target} litr suv qoldir`,`<div class="sc-water">${jars}</div>`);
  }
  draw(); note('Bir idishni to‘ldir va boshqasiga quy.');
  return k=>{
    const i=+k[1],j=1-i;
    const old=amount[i];
    if(k[0]==='f') amount[i]=capacity[i];
    if(k[0]==='e') amount[i]=0;
    if(k[0]==='p') {
      const transfer=Math.min(amount[i],capacity[j]-amount[j]);
      amount[i]-=transfer;amount[j]+=transfer;
    }
    draw();
    if(amount.includes(target)) return win();
    if(old===amount[i]) note(amount[i]?'Bu idish to‘la yoki boshqa idishda joy yo‘q.':'Idish bo‘sh. Avval suv ol.');
    else note(k[0]==='p'?`${old-amount[i]} litr suv quyildi.`:'Endi qancha suv quyish mumkin?');
  };
}

function pie({r,view,note,win}) {
  const target=[5,7,11][r];
  const pieces=[];
  function draw() {
    let total=0;
    const stops=pieces.map((size,i)=>{
      const start=total*30;
      total+=size;
      return ['#93ebee','#ffe5b9','#cbb6ff','#ffbcd9'][i%4]+' '+start+'deg '+total*30+'deg';
    });
    stops.push('#332d63 '+total*30+'deg 360deg');
    view(`Pirogning ${target}/12 qismini yig‘`,`<div class="sc-pie" style="background:conic-gradient(${stops.join(',')})"><b>${total}/12</b></div>`+
      row([6,4,3,2].map(s=>btn(s,'1/'+12/s)).join('')+btn('undo','↶',false,'Oxirgi ulushni qaytar')));
    note(pieces.length?pieces.map(s=>'1/'+12/s).join(' + ')+' = '+total+'/12':'Ulushlarni tanla. Jami 12 ta teng bo‘lak bor.');
    if(total===target) win();
    return total;
  }
  let sum=draw();
  return k=>{
    if(k==='undo') pieces.pop();
    else if(sum+(+k)>target) return note('Bu ulush katta. Kichigini tanla yoki ↶ ni bos.');
    else pieces.push(+k);
    sum=draw();
  };
}

function ladder({r,view,note,win,fail}) {
  const [start,end,...pool]=[
    ['QOR','BEL','BOR','BOL','SUT','KUN'],
    ['TUN','PUL','KUN','KUL','GUL','NON','TIL'],
    ['NON','KUT','SON','SOT','SUT','KON','KEL','TUN','KUL']
  ][r];
  const words=shuffle([...pool,end]);
  const chain=[start];
  function draw() {
    view(`${start} → ${end}`,`<div class="sc-chain">${chain.join(' → ')}</div>`+row(words.map(w=>btn(w,w,chain.includes(w))).join(''))+row(btn('undo','↶ Ortga')));
    note('Har safar faqat bitta harfni almashtir.');
  }
  draw();
  return k=>{
    if(k==='undo') {if(chain.length>1)chain.pop();draw();return;}
    if(chain.includes(k)) return fail('Bu so‘z zinada bor. Boshqasini tanla.');
    if([...k].filter((a,i)=>a!==chain.at(-1)[i]).length!==1) return fail('Faqat bitta harf o‘zgarishi kerak.');
    chain.push(k);draw();
    if(k===end) win();
  };
}

const activities={
  ...expeditions,
  ...workshopGames,
  ...studioGames,
  'ice-mirror':mirror,'star-hide':memory,'pine-order':forest,
  'snow-market':market,'word-hunt':hunt,'ice-pipes':pipes,
  'winter-garden':garden,'one-stroke':stroke,'polar-lights':lights,
  'spring-water':water,'slice-lab':pie,'word-ladder':ladder
};

export const usesBoard = item => Object.hasOwn(activities,item.gameType);

export function startSchoolGame(item,{root,setGoal,addStar,miss,later,finish}) {
  let r=0,locked=false,action;
  const isStudio = Object.hasOwn(studioGames,item.gameType);
  const total = isStudio ? 5 : 3;
  setGoal(total);
  root.innerHTML=`<div class="sc-game${isStudio ? ' is-studio' : ''}">
    <div class="sc-step"></div><h3 class="sc-title"></h3>
    <div class="sc-board"></div><div class="sc-note" role="status"></div>
    <button type="button" class="sc-reset" data-key="reset">↻ Qayta boshlash</button>
  </div>`;
  const game=root.querySelector('.sc-game');
  const board=game.querySelector('.sc-board');
  const status=game.querySelector('.sc-note');
  function view(title,html) {
    game.querySelector('.sc-title').textContent=title;
    board.innerHTML=html;
  }
  function note(message,state='') {
    status.textContent=message;
    status.dataset.state=state;
  }
  function fail(message) {miss();note(message,'retry');}
  function win(result='Barakalla!') {
    if(locked) return;
    locked=true;
    addStar();
    note('★ '+result,'win');
    later(()=>{
      if(++r===total) finish('Ajoyib natija!',item.title+' öyinining '+total+' bosqiçini ham bajarding!');
      else start();
    },950);
  }
  function start() {
    locked=false;
    game.querySelector('.sc-step').textContent=`${item.grade ? item.grade + "-sinf" : item.category}  ✧  ${r+1} / ${total}`;
    action=activities[item.gameType]({r,view,note,win,fail,board});
  }
  function press(e) {
    const button=e.target.closest('button[data-key]');
    if(locked||!button||!game.contains(button)) return;
    const key=button.dataset.key;
    const focused=document.activeElement===button;
    if(key==='reset') start(); else action(key);
    if(focused) game.querySelector('[data-key="'+key+'"]')?.focus({preventScroll:true});
  }
  start();
  game.addEventListener('click',press);
  return ()=>{locked=true;game.removeEventListener('click',press);};
}
