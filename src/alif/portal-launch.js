const duration = 2000;

function makeLight() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'portal-run');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.setProperty('--travel', duration + 'ms');
  for (const length of [0, 17, 10, 5, 1.4, .15]) {
    const band = document.createElementNS(ns, 'rect');
    band.setAttribute('width', '100%');
    band.setAttribute('height', '100%');
    band.setAttribute('pathLength', '100');
    if (length) {
      band.setAttribute('stroke-dasharray', length + ' ' + (50 - length));
      band.style.setProperty('--tail', String(length));
    }
    svg.append(band);
  }
  return svg;
}

export function createPortalLaunch() {
  let pending = null;
  function cancel() {
    if (!pending) return;
    const { target, light, timer } = pending;
    pending = null;
    window.clearTimeout(timer);
    target.classList.remove('is-launching');
    target.removeAttribute('aria-busy');
    light.remove();
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('pagehide', cancel);
    document.removeEventListener('visibilitychange', onVisibility);
  }
  function onKey(event) {
    if (event.key === 'Escape') cancel();
  }
  function onVisibility() {
    if (document.hidden) cancel();
  }
  function start(target, open) {
    if (pending) return;
    const light = makeLight();
    target.append(light);
    target.classList.add('is-launching');
    target.setAttribute('aria-busy', 'true');
    const timer = window.setTimeout(() => {
      cancel();
      if (target.isConnected && !document.hidden) open();
    }, duration);
    pending = { target, light, timer };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pagehide', cancel);
    document.addEventListener('visibilitychange', onVisibility);
  }
  return { start, cancel, get light() { return pending?.light; } };
}
