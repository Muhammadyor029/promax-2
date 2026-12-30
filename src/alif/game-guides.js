import { drawIllustration } from './edu-art.js';

const hints = {
  'snow-trail': 'Quyon yonidagi yorug‘ katakni bos. Qor parchalarini yig‘ib, sabziga yetib bor. Adashsang, «Yo‘l ko‘rsat» tugmasini bos.',
  'picture-hunt': 'Harf so‘zning boshida, o‘rtasida yoki oxirida kelishi mumkin. Uchta kartani toping.',
  'letter-trace': 'Qalamni harfning yorug‘ izi bo‘ylab yurgizing. 100% ga yetgach, keyingi harfga o‘ting.',
  'duck-pond': 'Ikki nuqtaga e’tibor bering. Ö harfi so‘zning o‘rtasida ham keladi.',
  'flashlight-hunt': 'Barmog‘ingizni surib, kartalarni yoriting. Kerakli rasmni alohida bosing.',
  'alphabet-board': 'Savoldagi belgini jadvaldan toping. Katta va kichik harflar yonma-yon turadi.',
  'xylophone-notes': 'Rasmdagi narsani ovoz chiqarib ayting. Bo‘sh joyda qaysi unli eshitiladi?',
  'balloon-pop': 'So‘zni sekin o‘qing. Bo‘sh joyga mos belgili sharni bosing.',
  'word-builder': 'Rasm nomini ayting va birinchi tovushdan boshlang. Oxirgi harfni o‘chirish mumkin.',
  'apple-basket': 'Har birini bir marta bosing. Ortiqcha tanlasangiz, savatdagi narsani yana bosing.',
  'frog-hops': 'Eng kichik sondan boshlang. Har sakrashda bir xil son qo‘shiladi.',
  'train-builder': 'Yonma-yon ikkita sonning farqini toping. Bo‘sh vagon ham shu qoidaga bo‘ysunadi.',
  'balance-scale': 'Ko‘proq olma turgan palla pastga tushadi. Belgining ochiq tomoni katta songa qaraydi.',
  'lion-feeder': 'Olmalarni sanab, hammasini sherga bering. So‘ng jami nechta ekanini tanlang.',
  'bubble-math': 'Ikki guruhni alohida sanang. Birinchi guruhni o‘nga to‘ldirib, qolganini qo‘shing.',
  'rocket-shooter': 'Avval amal belgisiga qarang. Hisoblab bo‘lgach, javob yozilgan toshni bosing.',
  'magic-zap': 'Sh → Ş, Ch → Ç, O‘ → Ö, G‘ → Ğ. Tutuq belgisi alohida yoziladi.',
  'memory-art': 'Bir kartani oching va joyini eslab qoling. Keyin unga mos ikkinchi kartani izlang.',
  'shadow-match': 'Avval burchaklarini sanang. Egri chiziqlariga ham qarang.',
  'pattern-next': 'Takrorlanayotgan bo‘lakni toping. Sonlarda ikki qo‘shni sonning farqini tekshiring.',
  'color-mixer': 'Bo‘yoqlarni aralashtirayotganingizni tasavvur qiling. Oq rang bo‘yoqni ochartiradi.',
  'syllable-clap': 'So‘zni bo‘lib ayting. Har bir unli tovushga bir marta chapak chaling.',
  'vowel-sort': 'A, E, I, O, U va Ö unli. Tutuq belgisi tovush bildirmaydi.',
  'opposite-words': 'Masalan, uzoq so‘zining aksi yaqin. Siz ham teskari ma’noni izlang.',
  'clock-time': 'Uzun mil 12 da bo‘lsa aniq soat, 6 da bo‘lsa yarim soat. Qisqa mil qaysi sondan o‘tdi?',
  'first-letter': 'Rasmdagi so‘zni sekin ayting. Qaysi tovushni birinchi eshitdingiz?',
  'name-wheel': 'Kamida ikki xil ism yozing. Har bir ismga bittadan teng bo‘lak ajratiladi.',
  'pvp-duel': 'Har kim o‘z tomonida javob beradi. Birinchi to‘g‘ri javobga bitta yulduz beriladi.'
};

export function hintForGame(type, cfg = {}) {
  if (type === 'balance-scale' && cfg.mode === 'maketen') return 'O‘ng palladagi sonni o‘ngacha sanab to‘ldiring. Nechta yetishmadi?';
  if (type === 'apple-basket' && cfg.max === 20) return 'Qutida o‘nta yulduz bor. Berilgan sondan 10 ni ayirib, qolganini qo‘shing.';
  if (type === 'bubble-math' && cfg.mode === 'sub') return 'Minusdan keyingi son nechta pufakni yorishni ko‘rsatadi. Qolganlarini sanang.';
  if (type === 'balloon-pop' && cfg.mode === 'tutuq') return 'Aʼlo va maʼno kabi so‘zlarda tutuq belgisi bor. U kichik vergulga o‘xshaydi.';
  return hints[type] || 'So‘zni ovoz chiqarib ayting va so‘ralgan harfga e’tibor bering.';
}

const symbols = {
  'ŞAHAR':'🏙️', 'ŞAMOL':'🌬️', 'ŞIRIN':'🍬', 'QUŞ':'🐦', 'ŞOLI':'🌾', 'ŞAM':'🕯️',
  'ÇANA':'🛷', 'ÇIROQ':'💡', 'ÇUMOLI':'🐜', 'QUŞÇA':'🐦', 'KEÇA':'🌙', 'KÖPÇIK':'🛏️',
  'ÖLÇOV':'📏', 'GULÇA':'🌸', 'LOLA':'🌷', 'ĞOZ':'🪿', 'NON':'🍞', 'BOĞ':'🌳',
  'ĞALLA':'🌾', 'ĞOR':'⛰️', 'JILĞA':'🏞️', 'ÖRMON':'🌲', 'JÖJA':'🐥', 'ÖT':'🌿',
  'QÖŞIQ':'🎵', 'EŞIK':'🚪', 'QOR':'❄️', 'QALAM':'✏️', 'SUMKA':'🎒', 'MAKTAB':'🏫',
  'SOAT':'🕒', 'DAFTAR':'📓', 'RASM':'🖼️', 'DARS':'👩‍🏫', 'KAPALAK':'🦋', 'ZEBRA':'🦓',
  'BOLA':'🧒', 'FIL':'🐘', 'HAVO':'🌤️', 'XAT':'✉️', 'TÖRT':'4', 'ŞAR':'🎈',
  'GUL':'🌼', 'MEʼMOR':'🏗️', 'SANʼAT':'🎨', 'EʼLON':'📢', 'ARI':'🐝', 'UZUM':'🍇'
};

export function drawWord(ctx, word, art, x, y, size, time, accent) {
  if (word.toUpperCase() === 'ANOR') {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 100, size / 100);
    const paint = ctx.createRadialGradient(-14, -9, 3, 0, 7, 39);
    paint.addColorStop(0, '#ff8880');
    paint.addColorStop(0.58, '#e0334a');
    paint.addColorStop(1, '#a01946');
    ctx.fillStyle = '#be2041';
    ctx.beginPath();
    ctx.moveTo(-8, -21);
    ctx.lineTo(-15, -42);
    ctx.lineTo(-4, -36);
    ctx.lineTo(0, -47);
    ctx.lineTo(7, -35);
    ctx.lineTo(14, -42);
    ctx.lineTo(9, -21);
    ctx.fill();
    ctx.fillStyle = paint;
    ctx.beginPath();
    ctx.ellipse(0, 6, 36, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  const symbol = symbols[word.toUpperCase()];
  if (!symbol) return drawIllustration(ctx, art, x, y, size, time, accent);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#7c58cb';
  ctx.font = `${Math.round(size * 0.78)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
  ctx.fillText(symbol, x, y, size);
  ctx.restore();
}
