import { forGrade } from './game-grades.js';

export const topics = {
  count: { label: 'sonlarni sanash', terms: 'sana raqam son tartib', ids: [10, 12, 11, 13, 34], tip: 'Har buyumni bitta marta sanab, barmog‘ing bilan ko‘rsat. Oxirgi aytgan soning jami nechta ekanini bildiradi.' },
  add: { label: 'qo‘shish', terms: 'qosh qo shish jami yigindi plyus plus', ids: [15, 16, 17, 21, 37, 46], tip: '7 + 5 ni yechishda 5 ni 3 va 2 ga ajrat. 7 + 3 = 10, keyin 10 + 2 = 12.' },
  subtract: { label: 'ayirish', terms: 'ayir minus kamay qolgan ayirma', ids: [18, 19, 20, 21, 37], tip: '13 dan 5 ni ayirish uchun avval 3 ni ayirib 10 ga tush, keyin qolgan 2 ni ayir.' },
  multiply: { label: 'ko‘paytirish', terms: 'kopayt karra jadval', ids: [49], tip: '3 × 4 ni uchta qator deb tasavvur qil. Har qatorda to‘rttadan bo‘lsa, 4 + 4 + 4 = 12.' },
  divide: { label: 'bo‘lish', terms: 'taqsimla taqsimot bolin boluv bolish', ids: [], tip: '12 yulduzni 3 ta teng guruhga bittadan tarqat. Har guruhda 4 tadan qoladi, demak 12 ÷ 3 = 4.' },
  fraction: { label: 'kasrlar', terms: 'kasr ulush yarim pirog', ids: [53], tip: 'Pirogni to‘rtta teng bo‘lakka bo‘lsang, bitta bo‘lagi ¼, ikki bo‘lagi esa ½ bo‘ladi.' },
  measure: { label: 'o‘lchash', terms: 'olch uzunlik santimetr birlik chizgich perimetr litr', ids: [56, 61, 52], tip: 'Chizg‘ichni buyumning boshiga 0 dan qo‘y. Buyumning uchi qaysi chiziqqa yetganini o‘qi.' },
  time: { label: 'vaqt', terms: 'vaqt soat daqiqa taqvim kalendar', ids: [31, 60], tip: 'Uzun strelka 12 ni ko‘rsatsa, qisqa strelka aniq soatni bildiradi. U 6 ni ko‘rsatsa, yarim soat o‘tgan bo‘ladi.' },
  shapes: { label: 'shakllar', terms: 'shakl kvadrat geometriya doira uchburchak tomon soya simmetriya', ids: [25, 43, 61, 26], tip: 'Shaklni aylantirsang ham burchaklari soni o‘zgarmaydi. Uchburchakni uchta burchagidan tani.' },
  letters: { label: 'harflar', terms: 'harf alifbo yoz tovush unli undosh tutuq', ids: [2, 1, 3, 4, 22, 29, 32, 35, 38, 55], tip: 'Bitta harfni tanla. Uni ayt, havoda barmog‘ing bilan chiz va shu harf bilan boshlanadigan so‘z top.' },
  words: { label: 'o‘qish', terms: 'oqi soz bogin mano gap lugat onatili', ids: [8, 9, 28, 30, 39, 47, 54, 59], tip: 'So‘zni sekin ayt va bo‘g‘inlarga ajrat. Masalan, «ki-tob» uchun ikki marta qarsak chal.' },
  logic: { label: 'mantiq', terms: 'mantiq xotira jumboq naqsh ketma yol labirint', ids: [23, 26, 42, 44, 48, 51, 58], tip: 'Avval nima takrorlanayotganini top. Masalan, qizil, ko‘k, qizil, ko‘k qatorida navbat yana qizilniki.' },
  probability: { label: 'ehtimol va diagramma', terms: 'ehtimol diagramma nisbat malumot', ids: [62, 57], tip: 'Xaltada 3 ta ko‘k va 1 ta oltin don bo‘lsa, ko‘k don chiqishi ehtimoli kattaroq.' },
  together: { label: 'ikki kishilik o‘yinlar', terms: 'ikki kish sherik duel pvp musobaqa dost birga', ids: [5, 40, 24], tip: 'Avval bir-biringga qoidani tushuntiring. Har safar o‘yin tugagach, navbatni almashtiring.' },
  math: { label: 'matematika', terms: 'matem hisob arifmetik misol', categories: ['Matematika', 'Raqamlar', 'Qöşiş', 'Ayiriş'], tip: 'Misolni avval rasm yoki buyumlar bilan bajar. Keyin xuddi shu amallarni sonlar bilan yoz.' },
};

const stop = new Set('menga mos uchun oid kerak kerek keragi tavsiya bering ber top toping qanday qanaqa qaysi bormi bitta bilan boyicha ekan oyin oyinlar oynash oynayman sinf sinfga sinfman birinchi ikkinchi uchinchi tortinchi men iltimos shu yaxshiroq yaxshisi qirov orgat organ mashq mavzu mavzuni maslahat qilsam qilsak boladi bilmayman ayt ayting haqida olaman mosroq tushunmoqchiman tushunsam'.split(' '));
const gradeWords = ['bir', 'ikki', 'uch', 'tort'];
const sensitive = /[\w.+-]+@[\w.-]+\.[a-z]{2,}|\+?\d(?:[\s().-]*\d){6}/iu;
export const hasPrivateDetails = value => sensitive.test(value);

export function searchText(value) {
  return String(value ?? '').toLowerCase()
    .replace(/ш/g, 'sh').replace(/ч/g, 'ch').replace(/ў/g, 'o').replace(/ғ/g, 'g')
    .replace(/[‘’ʻʼ`']/g, '').replace(/ş/g, 'sh').replace(/ç/g, 'ch')
    .normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

function gameWords(value) {
  return searchText(value).split(' ').filter(word => word.length > 2 && !stop.has(word) && !/^(?:\d+|oyin\w*|oyna\w*|sinf\w*|kerak\w*|kerek\w*|maslahat\w*|mavzu\w*|tavsiya\w*|mashq\w*|orgat\w*|organ\w*|tushuntir\w*)$/.test(word));
}

function overlaps(token, word) {
  return token === word || (Math.min(token.length, word.length) >= 3 &&
    Math.abs(token.length - word.length) <= 6 && (token.startsWith(word) || word.startsWith(token)));
}

export function readRequest(question, previous = {}, modelTopic) {
  const text = searchText(question);
  const gradeMatch = text.match(/\b([1-4])\s*(?:chi\s*)?sinf|\bsinf\s*([1-4])\b/);
  const ordinal = text.match(/\b(bir|ikki|uch|tort)inchi\s+sinf/);
  const grade = Number(gradeMatch?.[1] || gradeMatch?.[2]) || (ordinal ? gradeWords.indexOf(ordinal[1]) + 1 : 0);
  const letter = text.match(/\b(sh|ch|o|g)\s+harf/)?.[1];
  const tokens = gameWords(text.replace(/\b(?:[1-4]|birinchi|ikkinchi|uchinchi|tortinchi)\s*(?:chi\s*)?sinf\w*/g, ''));
  const hint = /\b(?:maslahat\w*|qanday|qanaqa|tushuntir\w*|organ\w*|yordam\w*|orgat\w*|yech\w*|qoida\w*)\b/.test(text);
  const asksGame = /\b(?:oyin\w*|oyna\w*|topib|tavsiya\w*)\b/.test(text);
  const direct = Object.entries(topics)
    .map(([id, topic]) => [id, topic.terms.split(' ').filter(term => tokens.some(token => overlaps(token, term))).length])
    .filter(([, score]) => score)
    .sort(([first, a], [second, b]) => b - a || Number(first === 'math') - Number(second === 'math'))[0]?.[0];
  const allowedTopic = Object.hasOwn(topics, modelTopic ?? '') ? modelTopic : null;
  return {
    grade: grade || previous.grade || 0,
    explicitGrade: Boolean(grade),
    letter,
    topic: direct || allowedTopic || (hint && !tokens.length ? previous.topic : null),
    direct,
    hint,
    tokens,
    asksGame
  };
}

export function replyFor(request, items) {
  const { grade, explicitGrade, topic, hint, tokens, asksGame, letter } = request;
  const letterGames = { sh: [1], ch: [32], o: [3, 33], g: [4] };
  const eligible = items.filter(item => forGrade(item, grade) && item.gameType !== 'name-wheel');
  const subject = topics[topic];
  const ranked = eligible.map(item => {
    const title = gameWords(item.title);
    const detail = gameWords(`${item.desc} ${item.subGlyph}`);
    const index = subject?.ids?.indexOf(item.id) ?? -1;
    const match = tokens.reduce((total, token) => total + (title.some(word => overlaps(token, word)) ? 7 :
      detail.some(word => overlaps(token, word)) ? 2 : 0), 0);
    if (subject?.ids?.length && index === -1 && match < 7) return { item, score: 0 };
    const letterScore = letterGames[letter]?.includes(item.id) ? 25 : 0;
    return { item, score: letterScore + match + (index >= 0 ? 15 - index : 0) + (subject?.categories?.includes(item.category) ? 8 : 0) };
  }).filter(entry => entry.score > 0).sort((a, b) => b.score - a.score);
  let games = ranked.slice(0, 3).map(entry => entry.item);

  if (!games.length && !subject && grade && !tokens.length && (explicitGrade || asksGame)) {
    games = eligible.filter(item => item.grade === grade).slice(0, 3);
  }
  if (!hint && !asksGame && !explicitGrade && !tokens.length) {
    return { text: 'Salom! Qaysi sinf yoki mavzu uchun o‘yin qidiramiz? Masalan, «3-sinf uchun ko‘paytirish».', games: [] };
  }
  if (games.length) {
    const intro = grade ? `${grade}-sinfga mos o‘yinlar.` : 'Katalogdan mana shu o‘yinlarni topdim.';
    return { text: hint && subject ? subject.tip : intro, games };
  }
  if (subject) {
    const note = grade ? `${grade}-sinf katalogida bu mavzuga mos o‘yin topilmadi.` : 'Katalogda bu mavzuga mos o‘yin topilmadi.';
    return { text: `${subject.tip}\n\n${note}`, games: [] };
  }
  if (hint && !tokens.length) {
    return { text: 'Bitta mavzu tanla va avval oson mashqdan boshla. Xato qilsang, qaysi qadamda adashganingni topib, qayta urin. Maslahatni aniqroq qilish uchun mavzuni ayt.', games: [] };
  }
  return { text: 'Bu so‘rovga aniq mos o‘yin topmadim. Sinf bilan birga mavzuni yozib ko‘r. Masalan, «4-sinf uchun kasrlar» yoki «harf yozishni mashq qilmoqchiman».', games: [] };
}
