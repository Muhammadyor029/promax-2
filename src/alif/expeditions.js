import { drawWord } from './game-guides.js';

const list=n=>Array.from({length:n},(_,i)=>i);
const random=n=>Math.floor(Math.random()*n);
function mix(items) {
  const bag=[...items];
  for(let i=bag.length-1;i>0;i--) {
    const j=random(i+1);
    [bag[i],bag[j]]=[bag[j],bag[i]];
  }
  return bag;
}
const row=items=>'<div class="vx-row">'+items.join('')+'</div>';
const key=(id,label,lit=false)=>`<button type="button" data-key="${id}" class="${lit?'lit':''}">${label}</button>`;
const display=value=>`<div class="vx-glass">${value}</div>`;
const slots=(n,lit,symbol='✦')=>`<div class="vx-slots">${list(n).map(i=>`<i class="${i<lit?'on':''}">${symbol}</i>`).join('')}</div>`;

function letters({view,r,note,win,fail}) {
  const [word,clue]=mix([
    [['OLMA','Daraxtda o‘sadigan qizil meva'],['QÖZI','Qo‘yning bolasi']],
    [['QUYOŞ','Kunduzi osmonni yoritadi'],['ÖRDAK','Suvda suzadigan qush']],
    [['ÇOYNAK','Choy damlaydigan idish'],['YULDUZ','Tunda osmonda miltillaydi']]
  ][r])[0];
  const tiles=[...word];
  const first=random(tiles.length);
  const second=mix(list(tiles.length).filter(i=>tiles[i]!==tiles[first]))[0];
  [tiles[first],tiles[second]]=[tiles[second],tiles[first]];
  let chosen=-1;
  function draw() {
    view(clue,row(tiles.map((ch,i)=>key(i,ch,chosen===i))));
  }
  draw();note('Ikkita harf adashib qolgan. Ularni bosib almashtir.');
  return k=>{
    if(chosen<0 || chosen===+k) {chosen=chosen<0?+k:-1;draw();return;}
    [tiles[chosen],tiles[k]]=[tiles[k],tiles[chosen]];
    const right=tiles.join('')===word;
    if(!right) [tiles[chosen],tiles[k]]=[tiles[k],tiles[chosen]];
    chosen=-1;draw();
    if(right) win(word); else fail('Topishmoqni yana o‘qi. Ikki boshqa harfni tanla.');
  };
}

function galaxy({view,r,note,win,fail}) {
  const target=[11+random(4),15+random(5),20][r];
  let tens=0,ones=0;
  function draw() {
    view(target+' ta yulduz yig‘',slots(10,Math.min(10,tens*10+ones))+slots(10,Math.max(0,(tens-1)*10+ones))+
      row([key('t','+10'),key('u','+1'),key('check','Tayyor')]));
    note(`${tens} o‘nlik va ${ones} birlik`);
  }
  draw();
  return k=>{
    if(k==='check') return tens*10+ones===target?win(target+' ta yulduz!'):fail('Avval o‘nlikni, keyin birliklarni sanab ko‘r.');
    if(k==='t') {tens=(tens+1)%3;if(tens===2)ones=0;}
    if(k==='u') {if(tens===2)tens=1;ones=(ones+1)%10;}
    draw();
  };
}

function bridge({r,view,note,win,fail}) {
  const a=11+r*2+random(2),b=a-10+1+random(3);
  let x=a;
  const jumps=mix([a-10,b-(a-10),b,1+random(4)]);
  const options=[...new Set(jumps)];
  function draw() {
    view(`${a} − ${b} = ?`,display(`${a} → ${x===a?'?':'10'} → ${x>=10?'?':x}`)+
      row(options.map(i=>key(i,'−'+i))));
    note(x===a?'Avval 10 ga tush. Necha qadam orqaga yurish kerak?':`${a-10} qadam yurding. Endi qolganini ayir.`);
  }
  draw();
  return k=>{
    const next=x===a?10:a-b;
    if(x-k!==next) return fail(x===a?'Birinchi bekat 10. Birliklar soniga qara.':'Ikkala qadam jami '+b+' bo‘lsin.');
    x=next;draw();
    if(x===a-b) win(`${a} − ${b} = ${x}`);
  };
}

function pilot({r,view,note,win,fail}) {
  const a=12+r*6+random(4),b=3+random(6),c=b+1+random(4);
  const ops=r===1?['−','+']:mix(['+','−']);
  const move=(x,n,sign)=>sign==='+'?x+n:x-n;
  const goal=move(move(a,b,ops[0]),c,ops[1]);
  let fuel=a,stage=0;
  function draw() {
    view(`Raketani ${goal} ga yetkaz`,display(`${a} ◇ ${b} ◇ ${c} = ${goal}`)+
      slots(2,stage,'✧')+row([key('plus','+ '+[b,c][stage]),key('minus','− '+[b,c][stage])]));
    note(`Hozir ${fuel}. Ikki amalda manzilga yet.`);
  }
  draw();
  return k=>{
    const sign=k==='plus'?'+':'−';
    fuel=move(fuel,[b,c][stage],sign);
    if(++stage<2) {draw();return;}
    if(fuel===goal) {
      view('Manzilga yetding!',display(`${a} ${ops[0]} ${b} ${ops[1]} ${c} = ${goal}`)+slots(2,2));
      win();
    } else {
      const actual=fuel;stage=0;fuel=a;draw();fail('Natija '+actual+' bo‘ldi. Boshqa yo‘ldan uchib ko‘r.');
    }
  };
}

function sled({r,view,note,win,fail}) {
  const correct=mix(['ÇANA','ÇOY','ÇOYNAK','KUÇ','ÇIROQ','SOÇ','ÇÖL']);
  const wrong=mix(['ŞAR','SUT','KUN','QOR','OLMA','KITOB','TUN']);
  let distance=0;
  function draw() {
    view('Ç harfi bor yo‘ldan yur',`<div class="vx-sled"><span style="left:${distance/(3+r)*84}%">🛷</span><b>⚑</b></div>`+
      row(mix([correct[distance],wrong[distance]]).map(w=>key(w,w))));
    note('Chana marraga yetishi uchun '+(3+r-distance)+' ta yo‘l qoldi.');
  }
  draw();
  return k=>{
    if(k!==correct[distance])return fail('Ç bilan Ş ni farqla. Ç ostidagi belgi ham muhim.');
    distance++;
    draw();
    if(distance===3+r) win('Chana marrada!');
  };
}

function lantern({r,view,note,win,fail}) {
  const word=mix([['ÖT','KÖL'],['TÖP','KÖZ'],['ÖRDAK','QÖZI']][r])[0];
  const trail=mix([...word,...mix(['Ğ','O','Ş','A','U']).slice(0,2+r)]);
  let i=trail[0]==='Ö'?1:0;
  function draw() {
    view('Fonar bilan Ö ni izla',`<div class="vx-night">${trail.map((a,j)=>`<i class="${i===j?'beam':''}">${i===j?a:'·'}</i>`).join('')}</div>`+
      row([key('left','←'),key('mark','Topdim'),key('right','→')]));
    note('Fonarni sur. Ö ko‘ringanda «Topdim»ni bos.');
  }
  draw();
  return k=>{
    if(k==='mark') return trail[i]==='Ö'?win('Ö harfi '+word+' so‘zida ham bor!'):fail('Ö ning ustida ikki nuqta bor. Yana izla.');
    i=(i+trail.length+(k==='left'?-1:1))%trail.length;draw();
  };
}

function jumps({r,view,note,win,fail}) {
  const start=5*(1+random(3)),steps=3+r,target=start+5*steps;
  let x=start;
  const sizes=mix([1,2,3]);
  function draw() {
    view(`${start} dan ${target} gacha sakra`,display(`${x} → ${target}`)+slots(steps,(x-start)/5,'❖')+
      row(sizes.map(n=>key(n,n+' sakrash'))));
    note('Har sakrash 5 ga teng. Marradan o‘tib ketma.');
  }
  draw();
  return k=>{
    if(x+k*5>target)return fail('Buncha sakrasang, marradan o‘tib ketasan.');
    x+=k*5;draw();if(x===target)win('Har safar 5 tadan!');
  };
}

function punctuation({r,view,note,win,fail}) {
  const answer=mix([['AʼLO','RAʼNO','EʼLON'],['MAʼNO','TAʼLIM','ŞEʼR'],['SANʼAT','MASʼUL','MEʼMOR']][r])[0];
  const plain=answer.replace('ʼ','');
  function draw(selected) {
    view('Tutuq belgisini joyiga qo‘y',display(selected?answer:plain)+row(list(plain.length-1).map(i=>key(i+1,plain[i]+'ʼ'+plain[i+1],selected===i+1))));
  }
  draw(0);note('Qaysi ikki harf orasiga ʼ qo‘yiladi?');
  return k=>{
    if(+k!==answer.indexOf('ʼ')) return fail('So‘zni bo‘g‘inlab o‘qib ko‘r.');
    draw(+k);win(answer);
  };
}

function pack({r,view,note,win,fail,board}) {
  const objects=[['QALAM','Uchini chiqarib, yozish uchun','kitob'],['KITOB','Ertak o‘qish uchun','kitob'],['SOAT','Vaqtni bilish uchun','quyos'],['DAFTAR','Mashqni yozib borish uchun','kitob']];
  const shopping=mix(objects).slice(0,2+r);
  const choices=mix([...objects,['OLMA','','olma'],['GUL','','gul']]);
  let next=0;
  function draw() {
    view(shopping[next]?.[1] || 'Sumka tayyor',slots(shopping.length,next,'✓')+row(choices.map(([word])=>
      key(word,`<canvas width="112" height="88" aria-hidden="true"></canvas>${word}`,shopping.slice(0,next).some(([name])=>name===word)))));
    board.querySelectorAll('canvas').forEach((canvas,i)=>{
      const [word,,art]=choices[i];
      drawWord(canvas.getContext('2d'),word,art,56,44,72,.25,'#ceeeff');
    });
    note('Kerakli buyumni sumkaga sol.');
  }
  draw();
  return k=>{
    if(k!==shopping[next][0]) return fail('Bu buyum boshqa vazifa uchun. Yana izla.');
    next++;draw();if(next===shopping.length)win();
  };
}

function quick({r,view,note,win,fail}) {
  const a=3+random(7),minus=r===1||random(2),b=1+random(minus?a:10-a);
  const answer=minus?a-b:a+b;
  const shown=random(2)?answer:answer+(answer<10?1:-1);
  const expression=a+(minus?' − ':' + ')+b;
  function draw(fixed=false) {
    view('Hisobni tekshir',display(expression+' = '+(fixed?answer:shown))+
      (fixed?slots(10,answer,'●'):row([key('yes','✓ To‘g‘ri'),key('no','✕ Xato')])));
  }
  draw();note('Misolda xato bor yoki yo‘qligini top.');
  return k=>{
    if((k==='yes')!==(answer===shown)) return fail('Avval '+a+' dan boshla, keyin '+b+(minus?' ni ayir.':' ni qo‘sh.'));
    draw(true);win(expression+' = '+answer);
  };
}

function pair({r,view,note,win,fail}) {
  const bank=mix(['KITOB','ŞAR','NON','OLMA','GUL','QOR','ÇOY','UY','ANOR']).slice(0,r+3);
  const words=mix(bank),letters=mix(bank.map(w=>w[0]));
  const done=new Set();
  let active='';
  function draw() {
    view('Harfni so‘ziga ula','<div class="vx-pairs"><div>'+letters.map(c=>key(c,c,done.has(c)||active===c)).join('')+
      '</div><div>'+words.map(w=>key(w,done.has(w[0])?w:'_'+w.slice(1),done.has(w[0]))).join('')+'</div>');
    note(active?'Endi '+active+' bilan boshlanadigan so‘zni top.':'Chapdan harfni tanla, o‘ngdan so‘zni top.');
  }
  draw();
  return k=>{
    if(done.has(k[0]))return;
    if(k.length===1) {active=k;draw();return;}
    if(!active)return note('Avval chapdan harf tanla.');
    if(k[0]!==active)return fail('Harfni so‘z boshiga qo‘yib o‘qib ko‘r.');
    done.add(active);active='';draw();
    if(done.size===bank.length)win();
  };
}

export const expeditions={
  'letter-repair':letters,'ten-stars':galaxy,'ten-bridge':bridge,'fuel-pilot':pilot,
  'snow-sled':sled,'forest-lamp':lantern,'five-jumps':jumps,'punctuation':punctuation,
  'pack-bag':pack,'quick-check':quick,'alpha-links':pair
};
