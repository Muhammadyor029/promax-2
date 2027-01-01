import assert from 'node:assert/strict';

export function playSchool(game,{find,all,hit,text,stars,nums}) {
  const before=stars();
  const r=nums(text('.sc-step'))[1]-1;
  const click=k=>hit(find('.sc-game [data-key="'+k+'"]'));
  const cells=()=>all('.sc-board button');
  const solve=keys=>keys.forEach(click);
  const title=text('.sc-title');
  assert.equal(nums(text('.sc-step'))[0],game.grade);
  click('reset');
  assert.equal(stars(),before);
  switch(game.id) {
    case 43: {
      click('check');
      assert.equal(stars(),before);
      const n=r===2?4:3;
      all('.sc-mirror span').forEach((el,i)=>{
        if(el.textContent) click(i+n-1-2*(i%n));
      });
      click('check');
      break;
    }
    case 44: {
      const keys=cells().filter(b=>b.textContent==='★').map(b=>b.dataset.key);
      const blank=cells().find(b=>b.textContent!=='★').dataset.key;
      solve(['hide',blank,'hide']);
      assert.equal(stars(),before);
      solve(keys);
      break;
    }
    case 45:
      for(let i=0;i<4+r&&stars()===before;i++) {
        const j=cells().findIndex(b=>nums(b.getAttribute('aria-label')).at(-1)===i+1);
        if(j!==i) solve([i,j]);
      }
      break;
    case 46: {
      const coins=cells().map(b=>Number(b.textContent));
      const sum=nums(title)[0];
      const mask=Array.from({length:1<<coins.length},(_,i)=>i).find(m=>coins.reduce((s,c,i)=>s+((m>>i&1)?c:0),0)===sum);
      coins.forEach((_,i)=>{if(mask>>i&1)click(i);});
      break;
    }
    case 47: {
      const word=text('.sc-title').split(' ').at(-1);
      const letters=cells().map(b=>b.textContent);
      const first=letters.indexOf(word[0]);
      const step=letters[first+1]===word[1]?1:Math.sqrt(letters.length);
      solve([first,first+step*(word.length-1)]);
      break;
    }
    case 48: {
      const route=[[0,1,2,5,8],[0,3,4,1,2,5,8],[0,1,2,5,4,3,6,7,8]][r];
      const side={'1':'o‘ng','3':'past','-1':'chap','-3':'yuqori'};
      for(const [j,i] of route.entries()) {
        if(stars()>before) break;
        const start=j?side[route[j-1]-i]:'chap';
        const end=j===route.length-1?'o‘ng':side[route[j+1]-i];
        for(let t=0;t<4;t++) {
          const label=cells()[i].getAttribute('aria-label');
          if(label.includes(start)&&label.includes(end)) break;
          click(i);
        }
      }
      break;
    }
    case 49: solve([0,[7,13,19][r]]);break;
    case 50: solve([[0,1,2,0],[0,1,2,3,0,2],[0,1,2,3,4,0,3,1,4]][r]);break;
    case 51: {
      const bits=cells().map(b=>Number(b.textContent==='☀'));
      const mask=Array.from({length:512},(_,i)=>i).find(m=>bits.every((bit,i)=>{
        for(let j=0;j<9;j++) if(Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))<=1) bit^=m>>j&1;
        return bit===1;
      }));
      assert.notEqual(mask,undefined);
      bits.forEach((_,i)=>{ if(mask>>i&1)click(i); });
      break;
    }
    case 52: {
      const [a,b]=all('.sc-jar').map(j=>nums(j.textContent)[1]);
      const queue=[[0,0,[]]],seen=new Set();
      while(queue.length) {
        const [x,y,path]=queue.shift();
        if([x,y].includes(nums(title)[0])) {solve(path);break;}
        if(seen.has(x+','+y)) continue;
        seen.add(x+','+y);
        const u=Math.min(x,b-y),v=Math.min(y,a-x);
        for(const [xx,yy,k] of [[a,y,'f0'],[x,b,'f1'],[0,y,'e0'],[x,0,'e1'],[x-u,y+u,'p0'],[x+v,y-v,'p1']]) queue.push([xx,yy,[...path,k]]);
      }
      break;
    }
    case 53: solve([2,'undo',...[[3,2],[4,3],[6,3,2]][r]]);break;
    case 54: solve([['BOR','BOL','BEL'],['KUN','KUL','GUL','PUL'],['SON','SOT','SUT','KUT']][r]);break;
    case 55:
      click('Ö'); solve([['Ş'],['Ç','Ö'],['Ğ','Ş']][r]); break;
    case 56: {
      const [from, to] = nums(find('.lab-ruler').getAttribute('aria-label'));
      click('measure'); solve(Array(to-from).fill('plus')); click('measure'); break;
    }
    case 57:
      click('verify');
      all('.lab-journal span').forEach(el=>click(['Çumçuq','Kabutar','Qarğa'].indexOf(el.textContent)));
      click('verify'); break;
    case 58:
      solve(['left','run','undo']);
      solve([['right','right','down','down'],['down','down','right','right','up','up'],['up','up','right','down','right','down']][r]);
      click('run'); break;
    case 59: {
      const syllables=[['bo','la'],['ça','na'],['ka','pa','lak'],['ku','tub','xo','na'],['to','mo','şa','bin']][r];
      click(cells().find(b=>b.dataset.key!==syllables[0]).dataset.key);
      assert.equal(stars(),before);
      solve(syllables);
      break;
    }
    case 60:
      solve([1,'check']);
      assert.equal(stars(),before);
      solve([[5,9,13,19,24][r],'check']);
      break;
    case 61:
      solve(['left','check']);
      assert.equal(stars(),before);
      solve(['top','right','bottom','check']);
      const length=[12,16,20,22,28][r];
      click(cells().find(button=>button.dataset.key!=='length-'+length && button.dataset.key.startsWith('length-')).dataset.key);
      assert.equal(stars(),before);
      click('length-'+length);
      break;
    case 62: {
      click('check');
      assert.equal(stars(),before);
      const blue=[2,4,6,3,6][r], gold=[2,2,2,6,4][r];
      solve([...Array(blue-1).fill('blue+'),...Array(gold+1).fill('gold+'),'check']);
      assert.equal(stars(),before);
      solve(['gold-','blue+','check']);
      if(r>=2) {
        click('equal');
        assert.equal(stars(),before);
        click(blue>gold?'blue':'gold');
      }
      break;
    }
    default: throw Error(game.title);
  }
  click('reset');
  assert.equal(stars(),before+1,game.title+' '+r+' '+text('.sc-note'));
  assert.equal(find('.sc-note').dataset.state,'win');
}
