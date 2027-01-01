const paths = new Map();
const ink = '#24214d';
const pearl = '#f6fdff';
const edge = '#eef4ff';
const tau = Math.PI * 2;

function gradient(ctx, x, y, endX, endY, ...colors) {
  const paint = ctx.createLinearGradient(x, y, endX, endY);
  colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color));
  return paint;
}

export function paintPortal(ctx, item, time) {
  ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
  paintPortalFigure(ctx,item,time,0,0,ctx.canvas.width);
}

export function paintPortalFigure(ctx,item,time,x,y,size) {
  const t = time + item.id * .67;
  const wave = Math.sin(t * 1.75);
  const blink = Math.min(1, Math.abs((t % 4.7) - 2.6) * 9);
  const violet = gradient(ctx,-36,-66,29,68,'#e1defe','#a097f6','#6757c6','#403984','#746dda');
  const ice = gradient(ctx,-45,-48,35,52,'#ffffff','#cfebff','#8095de','#4c4d98');
  const metal = gradient(ctx,-42,-53,42,53,'#7f8ec8','#fff','#b9c5ec','#f7fdff','#9faad8','#eff6ff');
  const deep = gradient(ctx,0,-56,0,52,'#8986e5','#4c4599','#292b68');
  const porcelain = gradient(ctx,0,-24,9,28,'#fff','#e3e9ff','#b3bfe9');
  const kind = ({31:'clock',41:'wheel',6:'xylophone',25:'shapes',36:'bag'})[item.id] || item.art;
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size / 200,size / 200);
  ctx.translate(100,101);
  ctx.lineJoin = ctx.lineCap = 'round';

  function draw(geometry, fill, stroke, width) {
    if (fill) {
      ctx.fillStyle = fill;
      if (geometry) ctx.fill(geometry);
      else ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      if (geometry) ctx.stroke(geometry);
      else ctx.stroke();
    }
  }
  function path(d, fill, stroke = edge, width = 1.5) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    draw(paths.get(d), fill, stroke, width);
  }
  function oval(x, y, rx, ry, fill, stroke, width = 1.5, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,angle,0,tau);
    draw(null,fill,stroke,width);
  }
  function line(x1,y1,x2,y2,stroke,width = 2) {
    ctx.beginPath();
    ctx.moveTo(x1,y1);
    ctx.lineTo(x2,y2);
    draw(null,null,stroke,width);
  }
  function local(x,y,angle,fn) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    fn();
    ctx.restore();
  }
  function eye(x,y,r) {
    local(x,y,0,()=>{
      ctx.scale(1,.09+.91*blink);
      oval(0,0,r,r*1.14,ink);
      oval(-r*.29,-r*.46,r*.3,r*.32,pearl);
      oval(r*.34,r*.37,r*.13,r*.13,'#b9ccff');
    });
  }
  function gem(x,y,r,angle = 0) {
    local(x,y,angle,()=>{
      ctx.scale(r/10,r/10);
      path('M0-11 3-3 10 0 3 3 0 11-3 3-10 0-3-3Z',pearl,null);
      path('M0-10 0 0 3-3ZM-10 0 0 0-3 3ZM0 10 0 0 3 3Z','#aab6ec',null);
    });
  }
  function ripple(height,phase) {
    const progress = phase % 1;
    ctx.save();
    ctx.globalAlpha = 1-progress;
    oval(0,height,31+56*progress,6+10*progress,null,pearl,2);
    ctx.restore();
  }
  function apple(x,y,scale,angle) {
    local(x,y,angle,()=>{
      ctx.scale(scale,scale);
      path('M0-22Q-12-32-26-22C-45-7-24 35-9 30Q0 27 9 30C25 35 43-8 26-22Q12-31 0-22Z',violet);
      path('M0-20Q-1-34 7-43',null,ink,3);
      path('M1-30Q-18-25-22-45Q-1-46 1-30Z',ice);
      oval(-16,-10,4.4,9,'#fff9',null,0,.44);
    });
  }
  function star(x,y,scale,angle) {
    local(x,y,angle,()=>{
      ctx.scale(scale,scale);
      path('M0-52 16-18 53-14 25 13 32 51 0 33-32 51-25 13-53-14-16-18Z',metal);
      path('M0-52 0 0 16-18ZM53-14 0 0 25 13ZM32 51 0 0 0 33ZM-32 51 0 0-25 13ZM-53-14 0 0-16-18Z',violet,null);
      gem(0,0,14);
    });
  }

  function emblemForActivity() {
    const badge = (x,y,text,r=23)=>{
      oval(x,y,r,r,deep,metal,3);
      ctx.font='bold '+Math.round(r*(text.length===1?1.36:.91))+'px Georgia';
      ctx.textAlign='center';
      ctx.fillStyle=pearl;
      ctx.fillText(text,x,y+r*.36);
    };
    const tile = (x,y,label,angle)=>local(x,y,angle,()=>{
      path('M-25-32H25V32H-25Z',violet,metal,4);
      ctx.fillStyle=pearl;
      ctx.font='bold 35px Georgia';
      ctx.textAlign='center';
      ctx.fillText(label,0,12);
    });
    switch (item.id) {
      case 2:
        local(-7,0,-.15,()=>{
          path('M-50-62H50V62H-50Z',metal);
          for(let j=-38;j<=42;j+=20)line(-40,j,40,j,'#8491d2');
          ctx.font='italic bold 65px Georgia';ctx.fillStyle=ink;ctx.fillText('A',-31,23);
        });
        local(43,3,.62+.09*wave,()=>{
          path('M-11-65H11V34L0 58-11 34Z',violet);
          path('M-11 34H11L0 58Z',pearl);
          line(-10,-48,10,-48,metal,5);
        });
        break;
      case 15:
        oval(0,27,73,34,metal);
        oval(0,24,63,25,deep);
        apple(10,-8+wave*4,1.42,.14);
        apple(-34,12,.92,-.23);
        gem(46,-40,14+2*wave);
        break;
      case 16:
        for(const [x,y,r] of [[-34,-20,33],[38,-34,26],[25,31,38]]) {
          oval(x,y+wave*4,r,r,ice,pearl,2);
          oval(x-9,y-11+wave*4,7,4,pearl,null,0,-.65);
        }
        badge(-8,5,'+',25);
        break;
      case 18:
        for(let i=0;i<10;i++) oval(-56+i%5*28,28+Math.floor(i/5)*27,12,12,i<7?ice:violet,pearl);
        badge(0,-27+wave*4,'10',37);
        break;
      case 19:
        local(4,3,wave*.09,()=>{
          path('M0-70 9-30 52-52 33-7 78 4 29 16 43 61 2 34-32 69-26 19-74 8-35-13-52-53-10-30Z',violet);
          badge(0,0,'−',31);
        });
        gem(54,-40,8+3*wave);
        break;
      case 20:
        path('M-76 34Q0-65 76 34V61Q0-32-76 61Z',ice);
        line(-68,31,-68,-28,metal,7);
        line(68,31,68,-28,metal,7);
        path('M-68-24Q0 10 68-24',null,pearl,3);
        badge(0,-21+wave*3,'10',32);
        break;
      case 21:
        oval(0,0,58,58,deep,metal,4);
        oval(0,0,80,21,null,pearl,3,-.55);
        badge(-39,-29+wave*6,'+',24);badge(37,33-wave*6,'−',24);
        star(2,-2,.38,wave*.14);
        break;
      case 22:
        ['Ş','Ç','Ö','Ğ'].forEach((ch,i)=>badge((i%2-.5)*62,(Math.floor(i/2)-.5)*62+3*wave,ch,28));
        gem(0,0,16+wave*3);
        break;
      case 23:
        tile(-32,-16,'?',.13*wave-.24);
        tile(28,17,'?',.26-.15*wave);
        gem(-33,44,13+wave*2);gem(45,-45,12);
        break;
      case 24:
        path('M-40-48H-74Q-74 2-30 4M40-48H74Q74 2 30 4',null,metal,9);
        path('M-50-62H50Q45 19 8 22V45L36 54V65H-36V54L-8 45V22Q-45 19-50-62Z',metal);
        path('M-42-52H42Q32 12 0 15Q-34 10-42-52Z',deep);
        star(0,-25,.45,wave*.21);
        break;
      case 26:
        for(let i=0;i<4;i++) {
          const x=i*43-65,y=18*Math.sin(i+wave);
          if(i<3) line(x,y,x+43,18*Math.sin(i+1+wave),pearl,3);
          if(i===3)badge(x,y,'?',21);
          else if(i===1)oval(x,y,20,20,ice,pearl);
          else star(x,y,.38,wave*.1);
        }
        break;
      case 27:
        oval(-27,14,45,45,'#c09bffcf',metal,3);
        oval(27,14,45,45,'#78d8fbca',metal,3);
        oval(0,-26,45,45,'#ffd4c69c',metal,3);
        gem(0,4,21+wave*5);
        break;
      case 28:
        for(let i=-3;i<=3;i++) {
          const h=18+30*(.5+.5*Math.sin(t*4+i));
          line(i*22,-h,i*22,h,i%2?ice:metal,13);
        }
        break;
      case 29:
        path('M-71-8H-8V56H-71ZM8-8H71V56H8Z',violet,metal,4);
        badge(-39,-19+wave*10,'A',24);badge(39,-19-wave*10,'B',24);
        break;
      case 30:
        local(0,wave*5,0,()=>{
          path('M-71-30-32-67V-46H60V-14H-32V7Z',ice);
          path('M71 30 32-7V14H-60V46H32V67Z',violet);
        });
        break;
      case 32:
        local(0,5*wave,-.1,()=>{
          path('M-70 50H42Q76 50 72 17',null,metal,8);
          path('M-49 46V15M43 46V15',null,ice,7);
          path('M-67-13H56V15H-67Z',violet,metal,3);
          badge(-10,-26,'Ç',32);
        });
        break;
      case 33:
        oval(0,-49,17,22,null,metal,5);
        path('M-51-33 0-60 51-33H34L42 50H-42L-34-33Z',deep,metal,5);
        path('M-26-22H26L30 38H-30Z',ice);
        gem(0,7,21+wave*6);
        line(-48,55,48,55,metal,9);
        break;
      case 34:
        [5,10,15].forEach((v,i)=>badge(-51+i*51,33-i*31+wave*(i+1),String(v),25));
        gem(-41,-37,17+wave*2);break;
      case 35:
        tile(-34,15,'M',-.14);tile(23,15,'A',.12);
        badge(48,-42+wave*4,'ʼ',24);
        break;
      case 37:
        local(0,0,wave*.08,()=>{
          oval(0,0,61,61,deep,metal,6);
          path('M-42 0-28-13-9 6 29-32 43-20-9 36Z',ice);
        });
        gem(53,-44,14);break;
      case 38:
        tile(-34,0,'A',-.24+wave*.07);
        apple(31,10,1.39,.2+wave*.08);
        break;
      case 39:
        tile(-42,11,'?',-.2);
        tile(21,0,'B',.14);
        gem(53,-46,18+wave*4);
        break;
      case 40:
        path('M-71-43-26-62 22-41 72-61V49L22 68-26 47-71 66Z',ice,metal,3);
        line(-26,-62,-26,47,deep,2);line(22,-41,22,68,deep,2);
        path('M-54 31C-48-24-1 58 4 16S22-4 45-26',null,deep,4);
        star(46,-34,.42,wave*.18);gem(-52,31,14);break;
      default: return false;
    }
    return true;
  }
  if (!item.grade && emblemForActivity()) {
    ctx.restore();
    return;
  }
  if (item.grade) {
    ctx.translate(0,wave*4);
    const mark=(s,x,y,size)=>{
      ctx.fillStyle=pearl;
      ctx.font='900 '+size+'px Georgia';
      ctx.textAlign='center';
      ctx.fillText(s,x,y);
    };
    const pine=(x,y,s)=>local(x,y,0,()=>{
      ctx.scale(s,s);
      path('M-6 28H6V57H-6Z',metal);
      path('M0-64-29-15H-19L-39 13H-23L-46 46H46L23 13H39L19-15H29Z',ice);
      path('M0-40-15-14 0-19 15-14ZM0-4-26 12 0 9 26 12ZM0 23-34 43 0 38 34 43Z',violet,null);
      gem(0,-60,10,wave);
    });
    switch(kind) {
      case 'ice-mirror':
        oval(0,0,57,73,metal,pearl,3);
        oval(0,0,48,64,deep,ink);
        line(0,-61,0,61,pearl);
        for(const side of [-1,1]) {
          gem(20*side,-20,14,wave*side);
          gem(30*side,7,11);
          gem(13*side,23,9);
        }
        break;
      case 'star-hide':
        star(-41,21,.55,-.3);
        star(43,23,.49,.4);
        star(0,-20,.89,wave*.2);
        break;
      case 'pine-order': pine(-50,28,.51);pine(44,-5,1.12);pine(-4,12,.82);break;
      case 'snow-market':
        for(const [x,y,n] of [[32,-25,5],[-29,-6,2],[26,32,1]]) {
          oval(x,y,39,39,metal,pearl,2);
          oval(x,y,32,32,violet,ink);
          mark(n,x,y+14,45);
        }
        break;
      case 'word-hunt':
        path('M-68-60H45V55H-68Z',deep,metal,5);
        ['QOR','BUL','KIZ'].forEach((word,i)=>[...word].forEach((c,j)=>mark(c,j*34-46,i*36-30,24)));
        local(23,6,wave*.12,()=>{
          line(24,24,60,60,metal,15);
          oval(0,0,35,35,'#abebff66',metal,7);
          gem(14,-16,8);
        });
        break;
      case 'ice-pipes':
        path('M-72-39H8Q45-39 45-3V6H12V-1Q12-7 6-7H-72Z',ice,pearl,3);
        path('M5 3H52V16H5ZM-76-47H-60V1H-76Z',violet);
        path('M29 23Q-4 64 29 68Q62 64 29 23Z',ice);
        gem(23,51,7);
        break;
      case 'winter-garden':
        path('M-81 30 0-12 81 30 0 74Z',violet);
        pine(0,-24,.69);pine(-43,2,.58);pine(43,2,.58);pine(0,24,.68);
        break;
      case 'one-stroke': {
        const dots=[[-58,29],[-37,-36],[11,4],[47,-53],[63,27],[0,61],[-58,29]];
        dots.slice(1).forEach(([x,y],i)=>line(...dots[i],x,y,metal,4));
        dots.slice(1).forEach(([x,y],i)=>gem(x,y,14+Math.sin(t+i)*3,wave*.2));
        break;
      }
      case 'polar-lights':
        for(let i=0;i<9;i++) {
          const x=(i%3-1)*46,y=(Math.floor(i/3)-1)*46;
          oval(x,y,21,21,Math.sin(t+i)>0?ice:deep,metal,2);
          gem(x,y,12+4*Math.sin(t+i),wave);
        }
        break;
      case 'spring-water':
        for(const [x,y,s] of [[24,-10,1],[-40,19,.64]]) local(x,y,0,()=>{
          ctx.scale(s,s);
          path('M-40-53H40L30 60H-30Z',deep,metal,4);
          path('M-32-7Q-7-18 8-6T32-7L26 54H-26Z',ice);
          for(let j=0;j<4;j++) line(-27,-35+j*21,-10,-35+j*21,pearl,3);
          gem(11,25,10);
        });
        break;
      case 'slice-lab':
        oval(0,0,70,70,metal,pearl,2);
        oval(0,0,62,62,violet,ink);
        path('M0 0V-65Q50-64 64-18Z',deep);
        local(6+wave*3,-9-wave*3,0,()=>path('M0 0V-65Q50-64 64-18Z',ice));
        for(let j=1;j<6;j++) local(0,0,j*tau/6,()=>{line(0,0,0,-61,pearl);gem(19,-35,10);});
        break;
      case 'letter-press':
        path('M-59-35H59V49H-59Z',deep,metal,5);
        mark('Ş',0,26,62);
        line(-42,-49,42,-49,pearl,6);
        break;
      case 'ribbon-ruler':
        local(0,0,-.32,()=>{
          path('M-74-24H74V24H-74Z',ice,metal,4);
          for(let j=0;j<11;j++) line(-60+12*j,-22,-60+12*j,j%2?-9:0,deep,3);
        });
        break;
      case 'bird-chart':
        [23,57,40].forEach((h,i)=>{
          const x=-45+i*32;
          path(`M${x} 42v-${h}h22v${h}Z`,i===1?ice:violet,pearl,3);
        });
        mark('✦',0,-34,30);
        break;
      case 'rover-route':
        line(-57,33,0,33,metal,6);
        line(0,33,0,-31,metal,6);
        line(0,-31,44,-31,metal,6);
        gem(-57,33,15,wave);
        star(45,-32,.48,0);
        break;
      case 'syllable-train':
        line(-78,46,78,46,metal,6);
        for(const [i,word] of ['BO','LA'].entries()) {
          const x=i*75-37;
          local(x,8,0,()=>{
            path('M-34-24H34V21H-34Z',i?deep:violet,metal,4);
            oval(-20,27,7,7,ink,pearl);oval(20,27,7,7,ink,pearl);
            mark(word,0,6,29);
          });
        }
        gem(1,-37,13+wave*2);
        break;
      case 'rain-calendar':
        path('M-60-48H60V62H-60Z',deep,metal,5);
        path('M-60-48H60V-24H-60Z',ice);
        for (const x of [-37,37]) line(x,-57,x,-37,metal,5);
        for (let i=0;i<6;i++) {
          const x=38*(i%3-1),y=35*Math.floor(i/3);
          if (i===4) oval(x,y-5,16+wave*2,15,ice);
          if(i!==4) mark(String(i+3),x,y+3,21);
          else gem(x,y-5,8);
        }
        break;
      case 'garden-fence':
        path('M-70 6 0-48 70 6 0 62Z',deep,metal,4);
        path('M-60 2 0-41 60 2 0 52Z',violet,ice,6);
        for(const [x,y] of [[-60,2],[0,-41],[60,2],[0,52]]) {
          line(x,y,x,y-15,metal,5);
          gem(x,y-15,8,wave*.2);
        }
        pine(0,9,.42);
        break;
      case 'odds-bag':
        path('M-25-50Q0-58 25-50L14-27Q57-11 61 24C61 59 34 68 0 66S-61 56-59 26Q-57-8-15-27Z',violet,metal,4);
        line(-18,-28,18,-28,pearl,4);
        oval(-25,18,13,13,ice,pearl,2);
        oval(23,18,13,13,'#f2d49a',pearl,2);
        gem(0,40,11+wave*2);
        break;
      case 'word-ladder':
        ['A','B','D'].forEach((c,i)=>local(-48+48*i,41-41*i,0,()=>{
          path('M-24-25H24V25H-24Z',deep,metal,4);
          mark(c,0,12,36);
        }));
        break;
    }
    gem(-69,-56,9+wave*2,wave*.3);
    gem(67,58,8-wave*2);
    ctx.restore();
    return;
  }
  switch (kind) {
    case 'snow-bunny': {
      const bounce = Math.max(0,Math.sin(t*2.5)) ** 5;
      oval(0,72,58-13*bounce,9-2*bounce,'#201e6666');
      gem(-66,-26+wave*5,9,wave*.3);
      gem(65,10-wave*7,12,-wave*.3);
      ctx.translate(0,8-13*bounce);
      oval(34,39,17,17,pearl,metal,2);
      oval(0,33,35,33,ice,pearl,2);
      oval(0,38,23,25,porcelain);
      for (const side of [-1,1]) {
        oval(side*22,56+bounce*5,19,11,porcelain,edge,2);
        local(side*18,-35,side*(.24+.12*wave),()=>{
          oval(0,-13,14,36,porcelain,pearl,2);
          oval(0,-14,7,26,'#bfacf2');
          oval(-2,-21,3,14,'#edddff');
        });
      }
      path('M10 19Q42 41 43 51L27 54L7 28Z',deep,edge,2);
      oval(0,20,37,13,violet,edge,2);
      oval(0,-9,46,36,porcelain,pearl,2);
      for (const side of [-1,1]) {
        eye(side*19,-11,6.5);
        oval(side*29,1,7,3.6,'#dfaad9');
      }
      path('M-5-4Q0-7 5-4Q3 1 0 1Q-3 0-5-4Z','#71568d',null);
      path('M-8 3Q-4 9 0 2Q4 9 8 3',null,ink,2);
      gem(22,24,7);
      break;
    }
    case 'qurbaqa': {
      const cycle = t % 3.8;
      const flight = Math.min(1, Math.max(0,(cycle-.32)/.68));
      const hop = 4*flight*(1-flight);
      const squat = Math.max(0,1-Math.abs(cycle-.22)/.16) + .7*Math.max(0,1-Math.abs(cycle-1.08)/.14);
      ripple(55,(cycle+2.8)/3.8);
      oval(0,55,76,19,deep,metal,2);
      oval(0,52,65,12,ice);
      oval(0,52,43-19*hop,9-4*hop,'#32297775');
      ctx.translate(0,48-43*hop);
      ctx.scale(1+ .07*squat,1-.16*squat+.045*hop);
      for (const side of [-1,1]) {
        local(side*34,-14,side*(.67-.9*hop),()=>oval(0,0,16,23,deep,edge));
        oval(side*39,3+9*hop,17,6,metal,edge);
      }
      oval(0,-22,37,29,violet,edge,2);
      oval(0,-17,24,20,porcelain);
      oval(0,-45,51,29,violet,edge,2);
      for (const side of [-1,1]) {
        oval(26*side,-64,21,21,violet,edge,2);
        oval(26*side,-64,16,16,pearl);
        eye(25*side,-64,10);
        oval(32*side,-40,8,3,'#e0bcff');
        oval(18*side,1,12,6,metal,edge);
      }
      path('M-14-43Q0-29 14-43',null,ink,3);
      break;
    }
    case 'sir': {
      ctx.translate(0,3*wave);
      ctx.rotate(.048*Math.sin(t*1.12));
      for(let i=0;i<14;i++) {
        const a = i*tau/14;
        oval(52*Math.cos(a),52*Math.sin(a),20,24,deep,'#bfc8ff',1.2,a);
      }
      oval(0,0,61,61,violet);
      for(const side of [-1,1]) {
        oval(43*side,-41,17,17,metal,pearl);
        oval(43*side,-41,11,11,'#a293e0');
      }
      oval(0,1,53,51,porcelain,pearl,2);
      for(const side of [-1,1]) {
        eye(side*23,-6,7.4);
        oval(side*31,10,8,4,'#c5b2ef');
        oval(side*10,16,14,12,pearl);
      }
      path('M-9 7Q0 3 9 7Q5 15 0 15Q-5 15-9 7Z',ink,null);
      path('M-11 19Q-5 25 0 15Q5 25 11 19',null,ink,2);
      gem(0,-38,9);
      break;
    }
    case 'ordak': {
      ripple(48,t*.52);
      ripple(52,t*.52+.5);
      ctx.translate(Math.sin(t*.83)*10,4*wave);
      ctx.rotate(.054*Math.sin(t*1.4));
      path('M-60 16Q-79 10-77-6Q-56 11-26-4C-3-14 56-15 55 16C53 60-47 65-60 16Z',porcelain);
      local(-20,17,.16+.16*wave,()=>{
        path('M-32-8C-5-35 36-11 23 7Q-2 29-32-8Z',violet);
        path('M-22-8Q-4 8 9 4',null,'#dfdfff');
      });
      local(25,-22,.12*Math.sin(t*1.18),()=>{
        oval(0,0,32,33,ice,pearl,2);
        path('M23 1Q36-4 55 6Q41 17 22 12Z',violet);
        eye(10,-5,6);
        oval(5,9,7,3,'#b3a0eb');
        path('M-12-28Q-25-46 1-35Q-1-44 12-43L9-30',metal);
      });
      break;
    }
    case 'qozi': {
      ctx.translate(0,4*wave);
      for(const s of [-1,1]) {
        oval(s*24,45,9,21,deep,edge);
        oval(s*52,-13,22,11,violet,edge,2,s*.3);
      }
      oval(0,7,51,48,metal);
      for(let i=0;i<12;i++) oval(46*Math.cos(i*tau/12),43*Math.sin(i*tau/12),18,18,porcelain,'#dbe5ff');
      local(0,1,wave*.09,()=>{
        oval(0,0,36,39,deep,edge);
        for(const s of [-1,1]) {
          oval(s*15,-2,10,11,pearl);
          eye(s*15,-2,7);
        }
        oval(0,15,7,5,'#d6c5ff');
        for(let i=-1;i<=1;i++) oval(i*20,-34+Math.abs(i)*4,14,14,metal);
      });
      break;
    }
    case 'coy': {
      local(0,7,.13*wave,()=>{
        path('M-39-23C-97-50-95 35-41 28',null,pearl,15);
        path('M-39-23C-97-50-95 35-41 28',null,deep,10);
        path('M32 4Q57 2 66-33L84-38Q74 9 38 31Z',ice);
        oval(0,42,36,9,metal,pearl);
        oval(0,5,55,42,violet,edge,2);
        path('M-54-3Q0 21 54-3L53 13Q0 37-53 13Z',metal);
        gem(0,13,14);
        local(0,-34-1.4*Math.max(0,Math.sin(t*4)),0,()=>{
          path('M-39 6Q0-29 39 6Q0 16-39 6Z',ice);
          oval(0,-12,9,7,metal,pearl);
        });
      });
      break;
    }
    case 'olma':
      apple(30,-3+4*wave,1.12,.21+.08*wave);
      apple(-28,17-4*wave,1.36,-.25+.1*wave);
      break;
    case 'raketa': {
      ctx.translate(3*wave,-5*wave);
      ctx.rotate(.52+.08*wave);
      oval(0,60,13,21+5*Math.sin(t*12),'#bbefffaa');
      oval(0,57,7,16+3*Math.sin(t*15),pearl);
      path('M-16 3Q-48 13-39 58L-19 38H19L39 58Q48 13 16 3Z',deep);
      path('M0-76Q-45-34-20 40H20Q45-34 0-76Z',metal,pearl,2);
      path('M0-76Q-14-62-21-42H21Q14-62 0-76Z',violet);
      oval(0,-10,16,16,deep,edge,3);
      oval(-4,-15,6,4,pearl,null,0,-.65);
      path('M-15 40H15L20 50H-20Z',deep);
      break;
    }
    case 'poyezd': {
      ctx.translate(4*wave,0);
      line(-84,48,84,48,edge,4);
      local(0,1.5*Math.sin(t*7),0,()=>{
        path('M-64-43H-6V-21H61V22H-64Z',violet);
        path('M-71-54H0V-43H-71ZM32-21V-49H25V-58H55V-49H49V-21',metal);
        path('M-51-32H-22V-9H-51Z',ice,edge,3);
        oval(61,-1,10,20,metal,edge);
        gem(19,-1,12);
      });
      for(const x of [-44,2,45]) local(x,29,t*3.5,()=>{
        oval(0,0,18,18,deep,metal,4);
        for(let k=0;k<6;k++) line(0,0,14*Math.cos(k*tau/6),14*Math.sin(k*tau/6),edge);
        oval(0,0,5,5,pearl);
      });
      break;
    }
    case 'tarozi': {
      const angle = Math.sin(t*1.45)*.24;
      path('M-39 60Q-6 55-6 40V-41H6V40Q6 55 39 60V68H-39Z',metal);
      local(0,-36,angle,()=>line(-61,0,61,0,metal,6));
      for(const s of [-1,1]) {
        const x=56*s*Math.cos(angle), y=-36+56*s*Math.sin(angle);
        local(x,y,.035*Math.cos(t*1.45),()=>{
          line(0,0,-25,52,edge);
          line(0,0,25,52,edge);
          path('M-28 52H28Q18 86-16 71Q-23 68-28 52Z',violet);
          oval(0,40,11,11,ice,pearl);
          oval(0,0,4,4,pearl);
        });
      }
      gem(0,-36,18);
      break;
    }
    case 'kitob': {
      ctx.translate(0,5*wave);
      path('M0-20Q-33-48-73-32V48Q-31 41 0 60Q31 41 73 48V-32Q33-48 0-20Z',deep,edge,3);
      path('M0-19Q-37-48-66-39V36Q-26 33 0 51Q26 33 66 36V-39Q37-48 0-19Z',metal);
      line(0,-18,0,48,'#8389c4');
      ctx.font='900 34px Georgia';
      ctx.textAlign='center';
      ctx.fillStyle=ink;
      ctx.fillText('A',-33,15);
      ctx.fillText('Ş',33,15);
      const turn = (t % 4.6) / 1.36;
      if(turn < 1) {
        const x = 63 * Math.cos(Math.PI*turn), lift = Math.sin(turn*Math.PI)*29;
        ctx.beginPath();
        ctx.moveTo(0,-19);
        ctx.quadraticCurveTo(x*.45,-44-lift,x,-38-lift);
        ctx.lineTo(x,36-lift);
        ctx.quadraticCurveTo(x*.5,33-lift,0,51);
        draw(null,porcelain,pearl,1.5);
      }
      gem(0,-51+wave*5,15);
      break;
    }
    case 'sar': {
      for(const i of [1,-1]) {
        local(i*34+Math.sin(t+i)*4,i*7+Math.cos(t*1.3+i)*5,.12*Math.sin(t+i),()=>{
          path('M0 19Q-15 37 0 53T0 78',null,edge);
          oval(0,-17,33,43,i===1?violet:ice,pearl,2);
          path('M0 26L-6 33H6Z',metal);
          oval(-13,-41,5,11,'#fffc',null,0,.55);
          ctx.fillStyle=ink;
          ctx.textAlign='center';
          ctx.font='900 30px Georgia';
          ctx.fillText(i===1?'ş':'Ş',0,-10);
        });
      }
      break;
    }
    case 'tog':
      path('M-89 48-30-47 8 6 32-23 85 48Z',deep);
      path('M-30-47 8 6-18-4-28 5-44-10-61 3ZM32-23 58 12 35 2 22 14 12 1Z',metal);
      local(32+Math.sin(t*.7)*21,-48+4*wave,0,()=>{
        const wing = -10 + Math.sin(t*5)*11;
        ctx.beginPath();
        ctx.moveTo(-25,wing);ctx.quadraticCurveTo(-5,wing,0,0);ctx.quadraticCurveTo(8,wing,24,wing);
        draw(null,null,pearl,4);
      });
      break;
    case 'quyos':
      local(0,0,t*.28,()=>{
        for(let i=0;i<12;i++) {
          ctx.rotate(tau/12);
          path('M-6-49 0-71 6-49Z',ice);
        }
      });
      oval(0,0,44,44,porcelain,pearl,2);
      eye(-16,-4,5);eye(16,-4,5);
      path('M-11 11Q0 22 11 11',null,ink,3);
      break;
    case 'clock':
    case 'wheel': {
      const wheel=kind==='wheel';
      oval(0,0,68,68,metal,pearl,2);
      oval(0,0,59,59,deep,ink);
      local(0,0,wheel?t*.68+.28*wave:0,()=>{
        for(let i=0;i<12;i++) {
          if(wheel && i%2===0) path('M0 0L0-57A57 57 0 0 1 28.5-49.36Z',ice,null);
          line(0,-54,0,-46,pearl,3);
          ctx.rotate(tau/12);
        }
      });
      if(wheel) {
        path('M-10-74H10L0-52Z',violet,pearl,2);
        star(0,0,.44,-t*.68);
      } else {
        local(0,0,t*.18,()=>line(0,0,0,-30,pearl,6));
        local(0,0,t*2.16,()=>line(0,0,0,-43,'#bceaff',3));
        oval(0,0,5,5,pearl);
      }
      break;
    }
    case 'bag':
      ctx.rotate(.1*wave);
      path('M-20-43V-55Q0-80 20-55V-43',null,metal,8);
      path('M-54 48V-13Q-55-53 0-53Q55-53 54-13V48Q54 61 37 61H-37Q-54 61-54 48Z',deep,edge,2);
      path('M-42 17Q0 6 42 17V51H-42Z',violet);
      line(-40,26,40,26,edge,3);
      gem(0,-20,17);
      break;
    case 'shapes':
      oval(-30,-20+wave*5,35,35,metal,edge,2);
      local(30,15,t*.3,()=>path('M-29-29H29V29H-29Z',violet));
      path('M-31 1-63 58H0Z',ice);
      break;
    case 'xylophone':
      for(let i=0;i<6;i++) {
        const x = -60+i*24, y = Math.sin(t*4-i*1.05);
        const h = 108-i*10;
        ctx.beginPath();
        ctx.roundRect(x-10,-h/2+5*y,20,h,6);
        draw(null,i%2 ? ice : violet,edge,1.5);
        oval(x,-h/2+5*y+10,3,3,ink);
      }
      local(56,67,.75+.21*wave,()=>{
        line(0,0,0,-92,metal,6);
        oval(0,-92,12,12,deep,pearl);
      });
      break;
    case 'gul':
      local(0,0,.16*wave,()=>{
        for(let i=0;i<8;i++){
          ctx.rotate(tau/8);
          oval(0,-36,18,30+wave*3,i%2 ? ice : violet,edge);
        }
      });
      oval(0,0,23,23,metal,pearl);
      gem(0,0,16);
      break;
    default:
      star(-16,7,1.19,-.19+wave*.06);
      star(44,-40+wave*6,.53,.24);
      star(50,42-wave*5,.34,-.26);
  }
  ctx.restore();
}

export function portalAnimator(section) {
  const scenes = new Map();
  const visible = new Set();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const lite = document.body.classList.contains('is-low-end') || window.matchMedia('(pointer: coarse)').matches;
  let active = null, running = false, request = 0, previous = 0;
  function paint(card,time=0) {
    const scene = scenes.get(card);
    if (!scene || card.hidden) return;
    if (!scene.ctx) {
      const size = lite ? 192 : 288;
      scene.canvas.width = scene.canvas.height = size;
      scene.ctx = scene.canvas.getContext('2d');
    }
    if (scene.ctx) paintPortal(scene.ctx,scene.item,time);
  }
  function tick(now) {
    if(now-previous>=48) {
      paint(active,now/1000);
      previous = now;
    }
    request=requestAnimationFrame(tick);
  }
  function sync() {
    const play = running && visible.has(active) && !active.hidden && !lite && !reduced.matches &&
      !document.hidden && !document.body.classList.contains('is-game-open');
    if(play && !request) request=requestAnimationFrame(tick);
    if(!play && request) {
      cancelAnimationFrame(request);
      request=0;
    }
  }
  function focus(event) {
    active=event.target.closest('.quest-portal');
    sync();
  }
  function blur(event) {
    if(active && !active.contains(event.relatedTarget)) {
      active=null;
      sync();
    }
  }
  const observer=typeof IntersectionObserver==='undefined' ? null : new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries) {
      const scene=scenes.get(target);
      if(isIntersecting && !target.hidden) {
        visible.add(target);
        paint(target);
      } else {
        visible.delete(target);
        if(scene?.ctx) {
          scene.canvas.width=scene.canvas.height=1;
          scene.ctx=null;
        }
      }
    }
    sync();
  },{root:section,rootMargin:'110px 0px'});
  return {
    add(card,item) {
      const canvas=card.querySelector('canvas');
      scenes.set(card,{canvas,item});
    },
    refresh() {
      if(!observer && running) scenes.forEach((scene,card)=>{
        if(!scene.ctx && !card.hidden) paint(card);
      });
      sync();
    },
    enter() {
      running=true;
      scenes.forEach((_,card)=>{
        if(observer) observer.observe(card);
        else {visible.add(card);paint(card);}
      });
      if(!lite) {
        for(const name of ['pointerover','focusin']) section.addEventListener(name,focus);
        for(const name of ['pointerout','focusout']) section.addEventListener(name,blur);
      }
      window.addEventListener('alif:gamemodal',sync);
      document.addEventListener('visibilitychange',sync);
      reduced.addEventListener?.('change',sync);
      sync();
    },
    leave() {
      running=false;
      active=null;
      observer?.disconnect();
      visible.clear();
      for(const name of ['pointerover','focusin']) section.removeEventListener(name,focus);
      for(const name of ['pointerout','focusout']) section.removeEventListener(name,blur);
      window.removeEventListener('alif:gamemodal',sync);
      document.removeEventListener('visibilitychange',sync);
      reduced.removeEventListener?.('change',sync);
      sync();
    }
  };
}
