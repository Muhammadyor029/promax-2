import assert from 'node:assert/strict';

export function playExpedition(item,{find,all,hit,text,stars,nums}) {
  const start=stars();
  const click=k=>hit(find('.sc-board [data-key="'+k+'"]'));
  const title=text('.sc-title');
  const display=()=>text('.vx-glass');
  const choices=()=>all('.sc-board button').map(b=>b.dataset.key);
  switch(item.id) {
    case 9: {
      const tiles=all('.vx-row button').map(b=>b.textContent);
      const word=['OLMA','QÖZI','QUYOŞ','ÖRDAK','ÇOYNAK','YULDUZ'].find(w=>[...w].sort().join('')===[...tiles].sort().join(''));
      tiles.forEach((a,i)=>{if(a!==word[i])click(i);});
      break;
    }
    case 11: {
      const n=nums(title)[0];
      click('check');assert.equal(stars(),start);
      for(let i=0;i<Math.floor(n/10);i++)click('t');
      for(let i=0;i<n%10;i++)click('u');
      assert.equal(all('.vx-slots i.on').length,n);
      click('check');
      break;
    }
    case 20: {
      const [a,b]=nums(title);
      click(a-10);assert.equal(stars(),start);
      click(b-(a-10));
      break;
    }
    case 21: {
      const [a,b,c,goal]=nums(display());
      const signs=[[1,1],[1,-1],[-1,1],[-1,-1]].find(([x,y])=>a+x*b+y*c===goal);
      for(const s of signs)click(s===1?'plus':'minus');
      break;
    }
    case 32:
      for(let j=0;j<5&&stars()===start;j++)click(choices().find(w=>w.includes('Ç')));
      break;
    case 33:
      for(let j=0;j<10&&text('.beam')!=='Ö';j++)click('right');
      assert.equal(text('.beam'),'Ö');
      click('mark');
      break;
    case 34: {
      const [from,to]=nums(display());
      for(let i=0;i<(to-from)/5;i++) click(1);
      break;
    }
    case 35: {
      const answer=['AʼLO','RAʼNO','EʼLON','MAʼNO','TAʼLIM','ŞEʼR','SANʼAT','MASʼUL','MEʼMOR'].find(w=>w.replace('ʼ','')===display());
      const i=answer.indexOf('ʼ');
      click(i===1?2:1);assert.equal(stars(),start);
      click(i);
      break;
    }
    case 36:
      for(let i=0;i<4&&stars()===start;i++)click(({Uchini:'QALAM',Ertak:'KITOB',Vaqtni:'SOAT',Mashqni:'DAFTAR'})[text('.sc-title').split(' ')[0]]);
      break;
    case 37: {
      const [a,b,c]=nums(display());
      click((display().includes('+')?a+b:a-b)===c?'yes':'no');
      break;
    }
    case 38: {
      const words=choices().filter(w=>w.length>1);
      for(const w of words){click(w[0]);click(w);}
      break;
    }
    default: throw Error('Sinov kerak '+item.title);
  }
  assert.equal(stars(),start+1,item.title);
  hit(find('.sc-reset'));
  assert.equal(stars(),start+1);
}
