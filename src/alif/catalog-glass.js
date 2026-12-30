function refractionMap(bottom) {
  const strip = document.createElement('canvas');
  strip.width = 4;
  strip.height = 256;
  const ctx = strip.getContext('2d');
  if (!ctx) return null;
  const pixels = ctx.createImageData(strip.width, strip.height);
  for (let y = 0; y < strip.height; y++) {
    const t = (bottom ? y : 255 - y) / 255;
    const sag = 1 - Math.sqrt(1 - t * t);
    const green = 127.5 * (1 + (bottom ? -sag : sag));
    for (let x = 0; x < strip.width; x++) {
      pixels.data.set([128, green, 0, 255], 4 * (y * strip.width + x));
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return ctx.canvas.toDataURL('image/png');
}

function glassFilter(side, map, simple) {
  const channels = simple ? [1] : [.978, 1, 1.022];
  const layers = channels.map((factor, i) => {
    const pick = [0, 1, 2].map(j => j === i ? 1 : 0);
    const split = `<feColorMatrix values="${pick[0]} 0 0 0 0  0 ${pick[1]} 0 0 0  0 0 ${pick[2]} 0 0  0 0 0 1 0" result="band${i}"/>`;
    return `<feDisplacementMap in="SourceGraphic" in2="curve" xChannelSelector="R" yChannelSelector="G" data-gain="${factor}"/>${simple ? '' : split}`;
  }).join('');
  const merge = simple ? '' : `
    <feBlend in="band0" in2="band1" mode="screen" result="pair"/>
    <feBlend in="pair" in2="band2" mode="screen"/>`;
  return `<filter id="quest-glass-${side}" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feImage href="${map}" x="0" y="0" preserveAspectRatio="none" result="sag"/>
    <feColorMatrix in="sag" values="0 0 0 0 .5  0 1 0 0 0  0 0 0 0 .5  0 0 0 0 1" result="curve"/>
    ${layers}${merge}
  </filter>`;
}

export function catalogGlass(section) {
  const holder = document.createElement('div');
  holder.className = 'quest-glass';
  holder.setAttribute('aria-hidden', 'true');
  holder.innerHTML = '<div class="quest-glass-top"></div><div class="quest-glass-bottom"></div>';
  section.append(holder);
  const top = holder.firstElementChild;
  const simple = document.body.classList.contains('is-low-end') || window.innerWidth >= 1440;
  let observer;
  const gains = [];
  function resize() {
    const { width, height } = top.getBoundingClientRect();
    if (!height) return;
    for (const image of holder.querySelectorAll('[result="sag"]')) {
      image.setAttribute('width', String(width));
      image.setAttribute('height', String(height));
    }
    const scale = height * 2;
    for (const node of gains) node.setAttribute('scale', String(scale * Number(node.getAttribute('data-gain'))));
  }

  function prepare() {
    if (window.matchMedia?.('(pointer: coarse), (prefers-reduced-motion: reduce)').matches || gains.length || !window.CSS?.supports('backdrop-filter', 'url(#quest-glass-top)')) return;
    const upper = refractionMap(false);
    const lower = refractionMap(true);
    if (!upper || !lower) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.innerHTML = `<defs>${glassFilter('top', upper, simple)}${glassFilter('bottom', lower, simple)}</defs>`;
    holder.append(svg);
    gains.push(...svg.querySelectorAll('[data-gain]'));
    holder.classList.add('has-refraction');
  }

  return {
    enter() {
      prepare();
      if (!gains.length) return;
      resize();
      if (window.ResizeObserver) {
        observer = new window.ResizeObserver(resize);
        observer.observe(top);
      } else window.addEventListener('resize', resize);
    },
    leave() {
      observer?.disconnect();
      window.removeEventListener('resize', resize);
    }
  };
}
