const wardrobes = {
  winter: `<path fill="#7265a6" d="M25 43c-3-13 4-29 19-34 17-6 34 2 42 19 3 6 6 11 6 19l-5-2q3 13-2 17-7-3-8-17l-41 1q-1 10-7 15-6-5-3-17Z"/>
    <path fill="#ab9bdb" d="M25 37C30 13 48 8 63 12c13 3 20 13 24 25-19-10-38-9-62 0Z"/>
    <path fill="none" stroke="#cec1ef" stroke-width="2" d="M37 30q3-13 12-17m0 14q3-11 8-14m6 14q1-6-2-13"/>
    <path fill="#ece6ff" d="M23 37q30-16 65-1l1 9q-33-12-65 2Z"/>
    <circle cx="48" cy="9" r="7" fill="#f5edff"/><path fill="#8c82bf" d="m68 32 4 2-1 8-5-2Z"/>`,
  spring: `<path fill="#8acbbe" d="M25 39c2-12 14-22 31-23 13-2 30 4 36 13-6 5-13 7-20 7-14-1-27 2-42 8Z"/>
    <path fill="#4d988e" d="M28 37q24-9 52-7l-1 7q-24-2-48 7Z"/>
    <g fill="#fff4e5" transform="translate(73 26)"><ellipse cy="-5" rx="3" ry="5"/><ellipse cx="5" rx="5" ry="3"/><ellipse cy="5" rx="3" ry="5"/><ellipse cx="-5" rx="5" ry="3"/><circle r="3.5" fill="#e9af65"/></g>`,
  summer: `<path fill="#69b9cd" d="M26 41c0-16 11-27 29-28 16-1 26 8 31 23l-10 5Z"/>
    <path fill="#bce7dc" d="M30 35q10-20 23-19-7 5-9 17Z"/>
    <path fill="#376b90" d="M44 34q30-9 54 4l6 4c-17 4-35-1-49-2l-27 5-3-5Z"/>
    <path fill="none" stroke="#d5f4ed" stroke-width="2.4" d="M57 35q23-4 41 5"/>`,
  autumn: `<path fill="#bf785a" d="M25 39c-1-11 5-22 18-26 8-2 16-1 21 2 13-3 25 4 29 12 2 6-2 11-11 12l-46 6Z"/>
    <path fill="#e4a175" d="M28 33q5-15 22-18-9 7-9 15Z"/>
    <path fill="#844f4e" d="M27 38q28-12 58-6l-2 8q-27-5-54 5Z"/>
    <path fill="#ffc98c" d="M71 26q2-13 15-14-1 11-15 14Z"/><path d="m69 29 12-12" stroke="#744650" stroke-width="1.7"/>`
};

export function seasonForMonth(month) {
  return ['winter','spring','summer','autumn'][Math.floor(((month + 1) % 12) / 3)];
}

export function penguinArt(season) {
  const eye = (x) => `<g class="m-eye" transform="translate(0 0)">
    <ellipse cx="${x}" cy="56" rx="6" ry="8.2" fill="#302d4a"/>
    <ellipse cx="${x}" cy="58" rx="4.4" ry="5" fill="#9182bc"/>
    <ellipse cx="${x}" cy="55" rx="3.5" ry="4.6" fill="#403b56"/>
    <circle cx="${x-2}" cy="52.3" r="2.25" fill="#fffcf3"/>
    <circle cx="${x+2.2}" cy="59" r="1" fill="#fff2f4"/></g>`;
  return `<svg viewBox="0 0 112 124" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="56" cy="116" rx="32" ry="3.5" fill="#241c38" opacity=".22"/>
    <g stroke="#39394f" stroke-width="1.8" stroke-linejoin="round">
      <path fill="#efa777" d="M39 105q-9 0-14 8 1 4 9 3l14-2 1-8Zm25 0 10-1q10 2 13 10-4 4-14 1l-9-2Z"/>
      <path fill="#616687" d="M28 62Q14 65 9 82q-3 10 4 8 10-3 19-18Zm54 0q14 4 19 16 5 12-3 11-13-4-20-18Z"/>
      <path fill="#505777" d="M19 55c-1-21 12-36 36-36 23 0 38 14 38 35 0 11 6 26 3 39-3 15-19 21-40 21S19 108 16 94c-3-14 4-27 3-39Z"/>
    </g>
    <path fill="#fff4e8" d="M25 57c0-12 7-19 17-19 6 0 10 4 14 9 5-6 10-9 16-9 11 0 17 9 16 21 0 9-4 14-9 18 6 6 9 12 7 20-3 10-16 14-31 14-17 0-29-5-31-16-1-8 3-14 9-19-5-3-8-9-8-19Z"/>
    <path fill="#eedfe3" d="M25 95q6 11 31 11 19 0 30-10-5 16-31 15-25 0-30-16Z"/>
    <g fill="#edaeb8"><ellipse cx="34" cy="65" rx="5.7" ry="2.7"/><ellipse cx="78" cy="65" rx="5.7" ry="2.7"/></g>
    ${eye(43)}${eye(69)}
    <path fill="#edaa7c" stroke="#ad745e" stroke-width="1.15" d="M50 64q6-5 12 0-2 5-6 6-4-1-6-6Z"/>
    <path d="m67 81 10-3 6 15-5-1-3 3Z" fill="#b6a2d3" stroke="#6b638c" stroke-width="1.4"/>
    <path d="M26 75q26 10 60-1l1 7q-30 13-62 1Z" fill="#a393c6" stroke="#655d83" stroke-width="1.5"/>
    <path fill="#ffe3ac" d="m55 78 1.7 2.8 3.1.5-2.3 2.1.5 3-3-1.4-2.8 1.4.4-3-2.2-2.1 3-.5Z"/>
    ${wardrobes[season] ?? wardrobes.winter}
  </svg>`;
}
