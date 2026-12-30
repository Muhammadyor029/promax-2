import { paintPortalFigure } from './portal-art.js';
import { isDayMode } from './theme.ts';

let valley;
let crest;
let plate;

export function loadPortalLandscape(refresh) {
  function load(src) {
    const image = new Image();
    image.onload = () => {
      plate = null;
      refresh();
    };
    image.src = src;
    return image;
  }
  valley = load('/assets/vesna-winter-valley.svg');
  crest = load('/assets/vesna-frost-crest.svg');
}

function background(w, h, day) {
  if (plate && plate.w === w && plate.h === h && plate.day === day) return plate.image;
  const surface = document.createElement('canvas');
  surface.width = w;
  surface.height = h;
  const ctx = surface.getContext('2d');
  const radius = h * .13;
  const rim = h * .05;
  const inset = rim + h * .016;
  function outline(d) {
    ctx.beginPath();
    ctx.roundRect(d,d,w-2*d,h-2*d,radius-d);
  }
  const silver = ctx.createLinearGradient(0,0,w,h);
  ['#8998ca','#fff','#d6deff','#807cb6','#e7eeff','#fff','#998fc9','#655f99','#f5faff','#b5c5ec','#f6fbff']
    .forEach((color,i) => silver.addColorStop(i / 10,color));
  outline(0);
  ctx.fillStyle = silver;
  ctx.fill();
  outline(rim);
  ctx.fillStyle = '#292959';
  ctx.fill();
  outline(rim + h * .006);
  ctx.fillStyle = '#dfebff';
  ctx.fill();
  ctx.save();
  outline(inset);
  ctx.clip();
  ctx.fillStyle = '#7679bc';
  ctx.fillRect(0,0,w,h);
  if (valley?.naturalWidth) ctx.drawImage(valley,inset,inset,w-2*inset,h-2*inset);
  const shade = ctx.createLinearGradient(0,0,w,h*.18);
  shade.addColorStop(0,day ? '#f6faff' : '#161742');
  shade.addColorStop(.31,day ? '#eeefffe6' : '#262457d9');
  shade.addColorStop(.48,day ? '#e0e6ffb5' : '#312e6dba');
  shade.addColorStop(.72,'transparent');
  ctx.fillStyle = shade;
  ctx.fillRect(0,0,w,h);
  ctx.restore();
  if (crest?.naturalWidth) {
    const crestW = w * .32;
    ctx.drawImage(crest,(w-crestW)/2,0,crestW,crestW*46/240);
  }
  plate = { w,h,day,image: ctx.canvas };
  return plate.image;
}

export function drawEduCardFrame(ctx,w,h,item,time=0,active=0) {
  const day = isDayMode();
  ctx.clearRect(0,0,w,h);
  ctx.drawImage(background(w,h,day),0,0);
  ctx.save();
  const size = Math.min(w*.44,h*.85) * (1 + active*.04);
  paintPortalFigure(ctx,item,time,w*.748-size/2,(h-size)/2,size);
  const x = w*.085;
  const width = w*.46;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = day ? '#454783' : '#d8e8ff';
  ctx.font = '800 ' + h*.082 + 'px Nunito,sans-serif';
  ctx.fillText(item.category,x,h*.21,width);
  ctx.font = '900 ' + h*.14 + 'px Nunito,sans-serif';
  ctx.fillStyle = day ? '#242654' : '#fff';
  const words = item.title.split(' ');
  let lines = [item.title];
  if (words.length > 1 && ctx.measureText(item.title).width > width) {
    let best = Infinity;
    for (let i=1; i<words.length; i++) {
      const pair = [words.slice(0,i).join(' '),words.slice(i).join(' ')];
      const longest = Math.max(...pair.map(line => ctx.measureText(line).width));
      if (longest < best) {
        best = longest;
        lines = pair;
      }
    }
  }
  lines.forEach((line,i) => ctx.fillText(line,x,h*(.49 + (i-(lines.length-1)/2)*.154),width));
  ctx.fillStyle = day ? '#41437d' : '#e3e4ff';
  ctx.font = '750 ' + h*.087 + 'px Nunito,sans-serif';
  ctx.fillText(item.subGlyph,x,h*.766,width);
  ctx.restore();
}
