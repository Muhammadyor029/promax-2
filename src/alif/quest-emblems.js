const drawings = {
  sphere: '<circle cx="24" cy="24" r="11"/><ellipse cx="24" cy="24" rx="6" ry="11" transform="rotate(34 24 24)"/><path d="M13 24h22"/>',
  letters: '<path d="M16 31l8-16 8 16M19 26h10M12 31h8m8 0h8"/>',
  numbers: '<path d="M15 17h18M15 24h18M15 31h18M20 14v6m9 1v6m-7 1v6"/><circle class="quest-knob" cx="20" cy="17" r="2.5"/><circle class="quest-knob" cx="29" cy="24" r="2.5"/><circle class="quest-knob" cx="22" cy="31" r="2.5"/>',
  math: '<path d="M15 20h18m-9-7v14m-7 4h14m-11 5h8"/>',
  memory: '<path d="M24 15l8 9-8 9-8-9zm-8 2-5 7 5 7m16-14 5 7-5 7"/>',
  logic: '<path d="M24 14v20m-10-10h20m-17-7 14 14m0-14L17 31"/><circle cx="24" cy="24" r="8"/>',
  drawing: '<path d="M16 33l3-8 12-12 4 4-12 12zm3-8 4 4m-8 7h16"/>',
  words: '<path d="M24 19q-4-5-11-3v14q7-2 11 3 4-5 11-3V16q-7-2-11 3zm0 0v14"/>',
  special: '<path d="M24 12l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/>',
  games: '<path d="M16 18l8-5 8 5v12l-8 5-8-5zm0 0 8 5 8-5m-8 5v12"/>',
  duel: '<path d="M15 14l3 1 16 16-3 3-16-16zm18 0-3 1-6 6m-3 6-7 7m15-4 4-4M14 28l6 6"/>',
  guide: '<path d="M24 13v22m-9-14 9-8 9 8-9 14zm0 0h18"/><circle cx="24" cy="21" r="2"/>',
  language: '<circle cx="24" cy="24" r="10"/><ellipse cx="24" cy="24" rx="5" ry="10"/><path d="M14 24h20m-18-5h16m-16 10h16"/>',
  settings: '<path d="M14 18h20m-20 12h20"/><circle cx="21" cy="18" r="3" class="quest-knob"/><circle cx="28" cy="30" r="3" class="quest-knob"/>',
  close: '<path d="M17 17l14 14m0-14L17 31"/>',
  next: '<path d="M14 24h20m-8-7 8 7-8 7"/>',
  search: '<circle cx="22" cy="22" r="7"/><path d="M27 27l7 7"/>'
};

const dockSymbols = {
  sphere: '<circle cx="12" cy="12" r="7"/><path d="M3 14c-2 3 2 4 10 1s11-7 8-8"/><circle cx="19" cy="5" r="1" fill="currentColor" stroke="none"/>',
  games: '<path d="M8 7h8c2.4 0 3.6 2 4.2 4.4l1 4.6c.6 2.7-1.7 4-3.5 2.3L15 15.8H9l-2.7 2.5C4.5 20 2.2 18.7 2.8 16l1-4.6C4.4 9 5.6 7 8 7Z"/><path d="M8 9.8v4m-2-2h4"/><circle cx="15.3" cy="12.3" r="1" fill="currentColor" stroke="none"/><circle cx="18" cy="10.3" r="1" fill="currentColor" stroke="none"/>',
  letters: '<path d="M12 6.3C9.6 4.6 5.8 4.4 2.8 5v13c3.4-.6 6.2-.3 9.2 1.5 3-1.8 5.8-2.1 9.2-1.5V5c-3-.6-6.8-.4-9.2 1.3Zm0 0v13M5.7 9l3.4.6m6.5-.6 2.7-.5"/>',
  math: '<rect x="4.7" y="2.6" width="14.6" height="18.8" rx="3"/><path d="M8 7.5h8M8 13h4m-2-2v4m4.5-2h1.8m-1.8 4h1.8"/>',
  guide: '<circle cx="12" cy="12" r="9"/><path d="m16.2 7.8-2.5 5.9-5.9 2.5 2.5-5.9Z"/><circle cx="12" cy="12" r=".9" fill="currentColor" stroke="none"/>',
  language: '<circle cx="12" cy="12" r="8.6"/><ellipse cx="12" cy="12" rx="3.8" ry="8.6"/><path d="M3.8 12h16.4"/>',
  settings: '<path d="M3.5 7h5m5 0h7m-17 10h10m5 0h2"/><circle cx="11" cy="7" r="2.3"/><circle cx="16" cy="17" r="2.3"/>'
};

function dockEmblem(kind) {
  return '<svg class="dock-symbol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + dockSymbols[kind] + '</svg>';
}

export function emblem(kind = 'special') {
  return '<svg class="quest-emblem" viewBox="0 0 48 48" aria-hidden="true" focusable="false">'
    + '<path class="quest-case" d="M24 2 34 9 39 9 39 14 46 24 39 34 39 39 34 39 24 46 14 39 9 39 9 34 2 24 9 14 9 9 14 9Z"/>'
    + '<path class="quest-inlay" d="M24 5 43 24 24 43 5 24ZM24 2v7m0 30v7M2 24h7m30 0h7"/>'
    + '<path class="quest-flare" d="M24 0 25.1 3.9 29 5 25.1 6.1 24 10 22.9 6.1 19 5 22.9 3.9ZM43 9l.6 2.4 2.4.6-2.4.6L43 15l-.6-2.4-2.4-.6 2.4-.6Z"/>'
    + '<g class="quest-mark">' + (Object.hasOwn(drawings, kind) ? drawings[kind] : drawings.special) + '</g></svg>';
}

export function mountQuestEmblems() {
  if (!document.getElementById('vesna-quest-metals')) {
    document.body.insertAdjacentHTML('afterbegin', '<svg id="vesna-quest-metals" class="quest-svg-defs" width="0" height="0" aria-hidden="true"><defs>'
      + '<linearGradient id="vesna-silver" x1="0" x2=".86" y1="0" y2="1"><stop stop-color="#7d84a2"/><stop offset=".23" stop-color="#fffcff"/><stop offset=".52" stop-color="#8a93b1"/><stop offset=".78" stop-color="#edf5ff"/><stop offset="1" stop-color="#5e6485"/></linearGradient>'
      + '<linearGradient id="vesna-crystal" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#595284"/><stop offset=".36" stop-color="#27234d"/><stop offset=".7" stop-color="#1e223b"/><stop offset="1" stop-color="#474269"/></linearGradient>'
      + '<linearGradient id="vesna-crystal-day" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#fffdff"/><stop offset=".44" stop-color="#e6defb"/><stop offset=".72" stop-color="#c8d1ec"/><stop offset="1" stop-color="#f7f1ff"/></linearGradient>'
      + '</defs></svg>');
  }
  document.querySelectorAll('[data-quest-emblem]').forEach(element => {
    if (element.querySelector(':scope > .quest-emblem, :scope > .dock-symbol')) return;
    const kind = element.dataset.questEmblem;
    const inDock = element.closest('#dock') && Object.hasOwn(dockSymbols, kind);
    element.insertAdjacentHTML('afterbegin', inDock ? dockEmblem(kind) : emblem(kind));
  });
  document.addEventListener('visibilitychange', () => {
    document.documentElement.classList.toggle('quest-paused', document.hidden);
  });
}
