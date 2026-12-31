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
  return `<svg viewBox="0 0 112 124" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="qirov-feathers" x2=".8" y2="1"><stop stop-color="#545880"/><stop offset=".5" stop-color="#353759"/><stop offset="1" stop-color="#24273f"/></linearGradient>
      <linearGradient id="qirov-down" x2=".3" y2="1"><stop stop-color="#fffaf0"/><stop offset=".7" stop-color="#f8eff3"/><stop offset="1" stop-color="#cfcae2"/></linearGradient>
    </defs>
    <ellipse cx="56" cy="116" rx="33" ry="4" fill="#19162d" opacity=".24"/>
    <g stroke="#aaa1c1" stroke-width="2" stroke-linejoin="round">
      <path fill="#e6a06b" d="M37 104q-9 2-12 10 10 4 23-1l4-7Zm28 1 11-1q10 3 13 10-10 4-24-1Z"/>
      <path fill="url(#qirov-feathers)" d="M32 58C20 61 10 79 9 91c9 2 23-9 29-22Zm46 2q11 1 19-16 8 3 4 16-4 16-22 21Z"/>
      <path fill="url(#qirov-feathers)" d="M23 51c0-20 13-32 33-32s35 14 35 34c0 13 6 25 4 39-3 17-18 22-38 22S19 107 18 91c-1-12 5-25 5-40Z"/>
    </g>
    <path fill="url(#qirov-down)" d="M30 55c0-10 7-16 15-16 6 0 10 4 13 8 4-6 9-9 15-8 8 1 13 7 13 17 0 8-4 13-8 16 6 5 11 14 10 21-2 12-16 16-30 16s-30-5-31-17c-1-7 3-15 10-20-4-4-7-9-7-17Z"/>
    <g fill="#dca6aa" opacity=".69"><ellipse cx="38" cy="64" rx="5.5" ry="2.6"/><ellipse cx="79" cy="64" rx="5.5" ry="2.6"/></g>
    <g class="m-eye"><ellipse cx="45" cy="56" rx="4" ry="5.6" fill="#292840"/><circle cx="46" cy="54" r="1.25" fill="white"/></g>
    <g class="m-eye"><ellipse cx="70" cy="56" rx="4" ry="5.6" fill="#292840"/><circle cx="71" cy="54" r="1.25" fill="white"/></g>
    <path fill="#d38a65" d="M50 62q7-7 15 0-2 7-8 8-4-2-7-8Z"/><path fill="#f5b478" d="M50 62q7-7 15 0l-8 2Z"/>
    <path d="M29 75q27 11 55-1l1 7q-28 13-57 1Z" fill="#7b76b0"/><path d="m72 81 8-2 4 13-6-1-3 3Z" fill="#a69ad2"/>
    <path fill="#fff1cb" d="m57 76 2 4 4 1-4 2-2 4-2-4-4-2 4-1Z"/>
    ${wardrobes[season]}
  </svg>`;
}
