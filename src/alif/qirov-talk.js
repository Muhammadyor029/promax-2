import { searchText } from './qirov-search.js';

export const conversationTopics = {
  chatSky: {
    prompt: 'Nega kunduzi osmon ko‘k ko‘rinadi? Havo yorug‘likning ko‘k qismini ko‘proq sochishini oddiy tilda tushuntir.',
    match: /\bosmon\w*/,
    replies: [
      'Quyosh nuri turli ranglardan iborat. Havo ko‘k nurni boshqa ranglardan ko‘proq sochadi. Shuning uchun kunduz osmon bizga ko‘k ko‘rinadi.',
      'Quyosh botayotganda nur havoda uzoqroq yo‘l bosadi. Ko‘k nurning ko‘pi sochilib ketadi va bizga qizil, to‘q sariq ranglar ko‘proq ko‘rinadi.'
    ],
    next: ['Yana tushuntir', 'Yomg‘ir qanday yog‘adi?']
  },
  chatRainbow: {
    prompt: 'Kamalak tomchilarda qanday hosil bo‘ladi? Bolaga sodda tushuntir.',
    match: /\bkamalak\w*/,
    replies: [
      'Quyosh nuri yomg‘ir tomchisiga kirganda egiladi va ranglarga ajraladi. Ko‘p tomchidan shu ranglar ko‘zimizga tushsa, kamalakni ko‘ramiz.',
      'Kamalakni izlayotganda Quyosh orqangda, tomchilar oldingda bo‘ladi.'
    ],
    next: ['Yana tushuntir', 'Osmon nega ko‘k?']
  },
  chatRain: {
    prompt: 'Yomg‘ir va bulutdagi suv aylanishini oddiy qilib tushuntir.',
    match: /\b(?:yomgir\w*|bulut\w*|yogin\w*)/,
    replies: [
      'Quyosh suvni isitadi va uning bir qismi bug‘ga aylanadi. Yuqorida bug‘ soviganda mayda tomchilar paydo bo‘ladi. Ular og‘irlashganda yomg‘ir bo‘lib tushadi.',
      'Yomg‘ir yerni ho‘llaydi. Suvning bir qismi tuproqqa singadi, bir qismi daryolarga oqadi. Keyin Quyosh suvni yana isitadi.'
    ],
    next: ['Qor qanday hosil bo‘ladi?', 'Osmon nega ko‘k?']
  },
  chatSnow: {
    prompt: 'Qor bulutlarda qanday hosil bo‘lishini tushuntir.',
    match: /\b(?:qor|qorparcha|muz|qish)(?:lar|ni|da|ning|dan)?\b/,
    replies: [
      'Bulut ichida juda sovuq bo‘lsa, suv bug‘i kichik muz kristallariga aylanadi. Ular birlashib qor parchalarini hosil qiladi.',
      'Qor parchasi yerga yetguncha iliq havo qatlamidan o‘tsa, erib yomg‘ir tomchisiga aylanishi mumkin.'
    ],
    next: ['Yana tushuntir', 'Pingvinlar ucha oladimi?']
  },
  chatPenguin: {
    prompt: 'Pingvinlar nega ucha olmaydi va suvda qanotlaridan qanday foydalanadi? Bolaga sodda tushuntir.',
    match: /\b(?:pingvin\w*|penguin\w*|pingfin\w*)/,
    replies: [
      'Pingvinlar osmonda ucholmaydi, lekin suvda zo‘r suzadi. Ularning qanotlari suvda eshkakdek ishlaydi.',
      'Imperator pingvinlari juda sovuqda bir-biriga yaqin turib isinadi. Chetda turganlari ham navbati kelganda o‘rtaga o‘tadi.'
    ],
    next: ['Yana tushuntir', 'Hayvonlar haqida fakt ayt']
  },
  chatAnimals: {
    prompt: 'Hayvonlar haqida boshlang‘ich sinf bolasiga bitta ishonchli, keng ma’lum fakt ayt va uni sodda izohla.',
    match: /\b(?:hayvon\w*|jonivor\w*|fil|qush\w*|mushuk\w*|kuchuk\w*|baliq\w*|asalari\w*)/,
    replies: [
      'Fil tumshug‘i bilan narsalarni ushlaydi, suv tortadi va hid sezadi. Tumshug‘i bir necha ishni bajaradigan egiluvchan qo‘lga o‘xshaydi.',
      'Asalari boshqa arilarga gul qayerda ekanini uyasida maxsus raqs bilan bildirishi mumkin.'
    ],
    next: ['Pingvinlar ucha oladimi?', 'Qiziqarli fakt ayt']
  },
  chatMoon: {
    prompt: 'Oy nega yaltiraydi va shakli nega o‘zgargandek ko‘rinadi? Ikki sodda, aniq gap.',
    match: /\b(?:oy|oyning|oyga|oyni|oyda)\b/,
    replies: [
      'Oy o‘zi yorug‘lik chiqarmaydi. U Quyosh nurini qaytaradi, biz esa uning yoritilgan qismini ko‘ramiz.',
      'Oy Yer atrofida aylanadi. Shu paytda uning yoritilgan qismini turli burchaklardan ko‘ramiz, shuning uchun Oy shakli o‘zgargandek tuyuladi.'
    ],
    next: ['Yana tushuntir', 'Kosmos haqida ayt']
  },
  chatSpace: {
    prompt: 'Kosmos haqida boshlang‘ich sinf bolasiga bitta ishonchli, keng ma’lum fakt ayt va uni sodda izohla.',
    match: /\b(?:kosmos\w*|sayyora\w*|quyosh\w*|yulduz\w*|koinot\w*)/,
    replies: [
      'Quyosh ham yulduz. U Yerga boshqa yulduzlardan ancha yaqin, shuning uchun bizga kattaroq va yorqinroq ko‘rinadi.',
      'Sayyoralar Quyosh atrofida aylanadi. Yer o‘z yo‘lini bir marta aylanib chiqishi uchun taxminan bir yil ketadi.'
    ],
    next: ['Oy nega yorug‘?', 'Yana tushuntir']
  },
  chatPlants: {
    prompt: 'O‘simliklar qanday o‘sadi? Quyosh, suv va havoning rolini ikki sodda gapda tushuntir.',
    match: /\b(?:osimlik\w*|daraxt\w*|urug\w*|gul\w*|barg\w*)/,
    replies: [
      'O‘simlik suv va quyosh nuridan foydalanib o‘sadi. Yashil bargda quyosh nuri yordamida o‘simlikka kerakli oziq hosil bo‘ladi.',
      'Urug‘ unib chiqqanda ildizi suv oladi. Nihol yuqoriga qarab o‘sib, barglari yorug‘likka chiqadi.'
    ],
    next: ['Yana tushuntir', 'Yomg‘ir qanday yog‘adi?']
  },
  chatEarth: {
    prompt: 'Yerning aylanishi tufayli kunduz va tun qanday almashishini bolaga ikki sodda gapda tushuntir.',
    match: /\b(?:tun\w*|kunduz\w*|yer\w*)\b/,
    replies: [
      'Yer o‘z o‘qi atrofida aylanadi. Quyoshga qaragan tomonda kunduz, orqa tomonda esa tun bo‘ladi.',
      'Chiroq va koptok bilan tasavvur qil: chiroq yonib tursa, koptokning faqat bir tomoni yorishadi. Uni aylantirsang, yorishgan joy ham almashadi.'
    ],
    next: ['Oy nega yorug‘?', 'Osmon nega ko‘k?']
  },
  chatStudy: {
    prompt: 'Boshlang‘ich sinf bolasiga uy vazifasini kichik qadamlarga bo‘lib boshlash uchun bitta aniq usul ayt.',
    match: /\b(?:uy vazifa\w*|dars qilish\w*|dars tayyorla\w*|diqqat\w*)/,
    replies: [
      'Avval eng kichik vazifani tanla. Masalan, bitta misolni yech yoki bitta xatboshini o‘qi. Keyin navbatdagi qadam ancha oson bo‘ladi.',
      'Bitta ishni tugatguncha faqat o‘shanga e’tibor ber. Tayyor bo‘lgach, ro‘yxatda belgilab qo‘y.'
    ],
    next: ['Yana tushuntir', 'O‘yin topib ber']
  },
  chatStory: {
    prompt: 'Bir qorli tongda Qirov ismli pingvin topgan muz yulduzchasi haqida quvnoq ikki yoki uch gaplik bolalar ertagini yoz. Bu uydirma ekani kayfiyatidan sezilsin.',
    match: /\b(?:ertak\w*|hikoya\w*)/,
    replies: [
      'Bir kuni Qirov qor ustidan yaltiragan muz yulduzchasini topibdi. Uni darchaga qo‘yishi bilan xonada mitti kamalak paydo bo‘libdi. Shundan beri u qorli tonglarni yanada yaxshi ko‘rarkan.',
      'Qirov bu safar qor ustida bir qator g‘alati izlarni ko‘ribdi. Izlar uning o‘z etiklaridan qolganini payqab, o‘zi ham kulib yuboribdi.'
    ],
    next: ['Yana ertak ayt', 'Topishmoq ayt']
  },
  chatFact: {
    prompt: 'Suv, tabiat, o‘simliklar yoki hayvonlar haqida bolalar uchun qiziqarli va keng ma’lum bo‘lgan bitta rost faktni sodda misol bilan ayt.',
    match: /\b(?:fakt\w*|qiziq narsa|qiziqarli narsa|bilmagan narsa)\b/,
    replies: [
      'Qiziq fakt: suv muzlaganda ko‘proq joy egallaydi. Muz suv yuzida suzishining sabablaridan biri shu.',
      'Kapalak qushlar kabi qanot qoqadi, lekin u hasharot. Uning uch juft oyog‘i bor.'
    ],
    next: ['Yana fakt ayt', 'Ertak ayt']
  }
};

const common = ['Qiziqarli fakt ayt', 'Topishmoq ayt', 'O‘yin topib ber'];
const riddles = [
  { question: 'Topishmoq: Yaproqlari bor, daraxt emas. Ichida hikoyalari bor. Bu nima?', answer: 'kitob', hint: 'Uni ochib o‘qish mumkin.' },
  { question: 'Topishmoq: Qo‘llari bor, lekin qarsak chalmaydi. Vaqtni ko‘rsatadi. Bu nima?', answer: 'soat', hint: 'Uning qo‘llarini strelka deb ham aytamiz.' },
  { question: 'Topishmoq: Qishda osmondan tushadi, kaftingda erib ketadi. Bu nima?', answer: 'qor', hint: 'U odatda oq bo‘ladi.' }
];

function arithmetic(raw) {
  const expression = raw.toLowerCase().trim()
    .replace(/^(?:qirov[,:]?\s+)?(?:hisobla(?:b ber)?\s*[:\-]?\s*)?/, '')
    .replace(/\s*(?:qancha|necha(?:ga teng)?|hisobla(?:b ber)?|tengmi)?[?!.=\s]*$/, '');
  const input = expression.match(/^(\d{1,3})\s*([+−\-×*x÷/:])\s*(\d{1,3})$/);
  if (!input) return null;
  const [, first, sign, second] = input;
  const a = Number(first);
  const b = Number(second);
  if (sign === '+') return `${a} + ${b} = ${a + b}.`;
  if (sign === '-' || sign === '−') return `${a} − ${b} = ${a - b}.`;
  if ('×*x'.includes(sign)) return `${a} × ${b} = ${a * b}.`;
  if (!b) return 'Nolga bo‘lishning natijasi aniqlanmaydi.';
  const quotient = Math.floor(a / b);
  return `${a} ÷ ${b} = ${quotient}${a % b ? `, qoldiq ${a % b}` : ''}.`;
}

export function chatReply(raw, memory = {}) {
  const text = searchText(raw).replace(/\s+(?:bro|dostim|qirov)$/g, '');
  const quick = (reply, next = common) => ({ text: reply, next });
  const solution = arithmetic(raw);
  if (solution) return quick(solution, ['Ko‘paytirishni qanday o‘rganaman?', 'Qiziqarli fakt ayt']);
  if (/^(?:salom(?: hammaga)?|assalomu alaykum|hey|hi)(?: qirov)?$/.test(text)) {
    return quick('Salom! Men Qirovman. Xohlasang biroz gaplashamiz, topishmoq aytaman yoki birga o‘yin topamiz.');
  }
  if (/^(?:(?:salom|qirov) )?(?:qalay|qalesan|qalaysan|qandaysan|nima gap|ishlar qalay|yaxshimisan|tinchmisan)(?: sen)?$/.test(text)) {
    return quick('Yaxshi, rahmat! Bugun topishmoq aytgim yoki qiziq bir narsa haqida gaplashgim kelyapti. Qaysini tanlaymiz?');
  }
  if (/^(?:sen kimsan|kimsan|sening isming nima|isming nima|nima qila olasan|sen robotmisan)$/.test(text)) {
    return quick('Men Qirov, VESNA’ning suhbatdosh pingviniman. Savollarga javob beraman, topishmoq aytaman va mavzuga mos o‘yin topaman.');
  }
  if (/^(?:rahmat|raxmat|katta rahmat|zor|ajoyib|tushundim|yaxshi|men ham yaxshiman)$/.test(text)) {
    return quick('Arzimaydi! Xohlasang suhbatni davom ettiramiz.');
  }
  if (/^(?:xayr|hayr|korishguncha|salomat bol|keyin gaplashamiz)$/.test(text)) {
    return quick('Ko‘rishguncha! Yana kelganingda suhbatlashamiz.');
  }
  if (/\b(?:zerikdim|kayfiyatim yoq|kayfiyatim yomon|xafa boldim|men xafaman)\b/.test(text)) {
    return quick('Bir oz dam olib, yoqtirgan mashg‘ulotingni qilib ko‘r. Xafa bo‘lsang, yoningdagi ishonchli katta odamga ham aytishing mumkin. Xohlasang topishmoq aytaman.');
  }
  if (/^(?:gaplashaylik|suhbatlashaylik|suhbatlashamizmi|gaplashamizmi|men bilan gaplash|biror narsa ayt)(?: qirov)?$/.test(text)) {
    return quick('Albatta! Tabiat, kosmos yoki hayvonlar haqida gaplashsak bo‘ladi. Sen nimaga qiziqasan?');
  }

  const puzzle = riddles[memory.riddle];
  if (puzzle && (text === puzzle.answer || text === 'bu ' + puzzle.answer)) {
    memory.riddle = undefined;
    return quick(`Topding! Javobi — ${puzzle.answer}.`, ['Yana topishmoq ayt', 'Qiziqarli fakt ayt']);
  }
  if (puzzle && /^(?:javob\w*|bilmayman|topolmadim|ayt)\b/.test(text)) {
    memory.riddle = undefined;
    return quick(`Javobi — ${puzzle.answer}. ${puzzle.hint}`, ['Yana topishmoq ayt', 'Ertak ayt']);
  }
  if (puzzle && /^(?:ishora(?: ber)?|yordam|maslahat ber)$/.test(text)) {
    return quick(puzzle.hint, ['Javobini ayt', 'Yana topishmoq ayt']);
  }
  if (/\btopishmoq\w*\b/.test(text)) {
    memory.riddle = (memory.riddleCount ?? 0) % riddles.length;
    memory.riddleCount = (memory.riddleCount ?? 0) + 1;
    return quick(riddles[memory.riddle].question, ['Ishora ber', 'Javobini ayt']);
  }

  if (/\b(?:oyin\w*|oyna\w*|sinf\w*)\b/.test(text)) {
    if (/^oyin topib ber$/.test(text)) return quick('Qaysi sinf yoki mavzu kerak? Masalan, «1-sinf uchun harf o‘yini» deb yoz.', ['1-sinf uchun harf o‘yini', '4-sinf uchun kasrli o‘yin']);
    return null;
  }

  const repeated = /^yana\b/.test(text) || /^(?:nega|nima uchun|batafsil|davom et)$/.test(text);
  const domain = Object.entries(conversationTopics).find(([, entry]) =>
    entry.match.test(text)
  );
  const topic = domain?.[0] || (repeated ? memory.topic : null);
  if (topic) {
    const entry = conversationTopics[topic];
    const another = repeated && memory.topic === topic;
    const turn = another ? (memory.turn + 1) % entry.replies.length : 0;
    memory.topic = topic;
    memory.turn = turn;
    return { text: entry.replies[turn], next: entry.next, aiTopic: another ? null : topic };
  }

  if (puzzle && /^[a-z]{2,18}(?: [a-z]{2,18})?$/.test(text)) {
    return quick('Yaxshi urinish! Yana o‘ylab ko‘r. ' + puzzle.hint, ['Javobini ayt', 'Yana topishmoq ayt']);
  }
  return null;
}
