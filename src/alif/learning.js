const rows = [
  [1,'Sh tovushi','Bu o‘yinda sh tovushini Ş bilan yozamiz. Sharf → Şarf.','Qaysi so‘z oxirida sh eshitiladi?','qush','qor','choy','Qush so‘zi q, u, sh tovushlaridan tuzilgan. O‘yinda u quş deb yoziladi.'],
  [2,'Harf shakli','Bosh harf va kichik harf bir tovushni bildirishi mumkin. Masalan, B va b.','Qaysi juftlik bir harfning ikki ko‘rinishi?','D va d','D va b','D va p','D bosh harf, d esa uning kichik shakli. Kichik d ning tayoqchasi o‘ngda.'],
  [3,'O va O‘','O‘yinda Ö belgisi o‘ tovushini bildiradi. O‘t va ot ikki xil so‘z.','Qaysi so‘zda o‘ eshitiladi?','ko‘l','olma','tom','Ko‘l so‘zining o‘rtasida o‘ bor. O‘yinda köl deb yozamiz.'],
  [4,'G va G‘','O‘yinda g‘ ni Ğ bilan yozamiz. G‘oz → Ğoz.','Qaysi so‘zda g‘ tovushi bor?','yomg‘ir','gul','gilam','Yomg‘ir so‘zida g‘ o‘rtada keladi. Gul va gilam esa g bilan boshlanadi.'],
  [5,'Alifbo tartibi','Alifboda har bir harfning o‘z o‘rni bor. A, B, D ketma-ket keladi.','D, E, … Qaysi harf keyingi?','F','B','G','D, E, F, G deb aytib ko‘r. E dan keyin F keladi.'],
  [6,'Unli tovush','Unlini cho‘zib aytish mumkin. Masalan, non so‘zida o tovushi bor.','Gul so‘zida qaysi unli bor?','U','G','L','Gul so‘zini cho‘zib aytsang, u tovushi eshitiladi.'],
  [7,'Yetishmagan harf','So‘zni sekin ayt. Bo‘sh joy boshida ham, o‘rtasida ham bo‘lishi mumkin.','Osmondan yog‘adi. Q_R so‘zida qaysi harf yo‘q?','O','A','I','Q, o, r tovushlarini qo‘shib o‘qisang, qor bo‘ladi.'],
  [8,'So‘z tuzish','Harflar tartibi ma’noni o‘zgartiradi. Olma va olam so‘zlarini solishtir.','N, O, N harflaridan qaysi taom nomi chiqadi?','NON','NOM','ONA','Non so‘zining boshida ham, oxirida ham N bor.'],
  [9,'Harf tartibi','Bir xil harflarni boshqa tartibda yozsak, yangi so‘z hosil bo‘lishi mumkin.','A, N, O, R harflaridan qaysi meva nomi chiqadi?','ANOR','ORAN','NORA','Anor a bilan boshlanib, r bilan tugaydi. A va o orasida n turadi.'],
  [10,'Birma-bir sanash','Har bir olmani faqat bir marta sana. Oxirgi son jami miqdorni bildiradi.','● ● ●  ● ●  Jami nechta nuqta bor?','5','4','6','Avval 3 ta, keyin yana 2 ta nuqta bor. 3 + 2 = 5.'],
  [11,'O‘nlik va birlik','10 birlik bir o‘nlik bo‘ladi. 13 soni bir o‘nlik va uch birlikdan iborat.','1 o‘nlik va 7 birlik qaysi son?','17','71','8','Bir o‘nlik 10 ga teng. 10 + 7 = 17.'],
  [12,'Navbatdagi son','Oldinga bir qadam yursang, son bittaga ortadi. 4 dan keyin 5 keladi.','7, 8, … Keyingi sonni top.','9','7','10','8 ga 1 qo‘shamiz. 8 + 1 = 9.'],
  [13,'Teng qadamlar','Ketma-ketlikdagi qo‘shni sonlarni solishtir. 2, 4, 6 qatorida qadam 2 ga teng.','3, 6, 9, … Keyingi vagon raqami necha?','12','10','15','6 − 3 = 3 va 9 − 6 = 3. Shu sabab 9 ga ham 3 qo‘shamiz.'],
  [14,'Sonlarni taqqoslash','Belgining ochiq tomoni katta songa qaraydi. Masalan, 8 > 3.','4 va 7 orasiga qaysi belgini qo‘yamiz?','<','>','=','4 kichik, 7 katta. Belgining ochiq tomoni 7 ga qaraydi. 4 < 7.'],
  [15,'Guruhlarni qo‘shish','Ikkita guruhni birlashtirsang, jami miqdorni topasan. 2 + 3 = 5.','Sherda 4 ta olma bor. Yana 2 ta bersang, nechta bo‘ladi?','6','2','5','4 dan boshlab yana ikki qadam sanaymiz. 5, 6.'],
  [16,'O‘nlikdan o‘tish','8 + 5 ni hisoblash uchun 5 ni 2 va 3 ga ajrat. 8 + 2 + 3 = 13.','9 + 4 ni hisobla.','13','12','14','4 ni 1 va 3 ga ajratamiz. 9 + 1 = 10, yana 3 qo‘shsak 13.'],
  [17,'Ikki xonali sonlar','Avval o‘nliklarni, so‘ng birliklarni qo‘sh. 12 + 15 = 20 + 7.','23 + 14 nechaga teng?','37','27','47','20 + 10 = 30 va 3 + 4 = 7. Jami 37.'],
  [18,'O‘nga to‘ldirish','Ikki sonning yig‘indisini 10 ga yetkaz. Masalan, 6 + 4 = 10.','7 + □ = 10. Katakda qaysi son turadi?','3','4','2','7 dan keyin 8, 9, 10 deb uch qadam sanaymiz.'],
  [19,'Ayirish','Bir qismini olib tashlasak, qolganini ayirish orqali topamiz. 5 − 2 = 3.','8 ta pufakdan 3 tasi yorildi. Nechtasi qoldi?','5','11','6','8 dan uch qadam ortga sanaymiz. 7, 6, 5.'],
  [20,'O‘nlik orqali ayirish','13 − 5 da avval 3 ni ayir. 10 dan qolgan 2 ni ayirsang, 8 qoladi.','14 − 6 ni hisobla.','8','9','10','6 ni 4 va 2 ga bo‘lamiz. 14 − 4 = 10, 10 − 2 = 8.'],
  [21,'Amallar tartibi','Faqat qo‘shish va ayirish bo‘lsa, qavssiz misolni chapdan o‘ngga yech.','15 − 4 + 2 nechaga teng?','13','9','21','Avval 15 − 4 = 11. Keyin 11 + 2 = 13.'],
  [22,'Yozuvni solishtirish','O‘yinda sh → Ş, ch → Ç, o‘ → Ö, g‘ → Ğ. Bu belgilar o‘yin yozuviga xos.','O‘yindagi ÇÖL odatiy yozuvda qanday yoziladi?','Cho‘l','Sho‘l','Chol','Ç o‘rniga Ch, Ö o‘rniga o‘ yozamiz. Cho‘l hosil bo‘ladi.'],
  [23,'Juftlik','Bir rasm va unga mos yozuv bir juft bo‘ladi. Har juftda 2 ta karta bor.','6 ta kartani juftlasang, nechta juft bo‘ladi?','3','6','2','Kartalarni ikkitadan ajratamiz. 2 + 2 + 2 = 6.'],
  [24,'Javobni tekshirish','Qo‘shishni ayirish bilan tekshir. 3 + 5 = 8 bo‘lsa, 8 − 5 = 3.','6 + 2 = 8 ni qaysi misol tekshiradi?','8 − 2 = 6','8 + 2 = 6','6 − 2 = 8','Jami miqdordan qo‘shilgan qismini ayirsak, dastlabki son qoladi.'],
  [25,'Shakl va burchak','Uchburchakning 3 ta burchagi bor. Aylanada burchak yo‘q.','Kvadratning nechta burchagi bor?','4','3','0','Kvadratning to‘rtta tomoni to‘rtta burchakda tutashadi.'],
  [26,'Takroriy naqsh','Eng kichik takrorlanuvchi bo‘lakni top. ▲ ● ▲ ● qatorida ▲ ● takrorlanadi.','■ ● ● ■ ● ● … Keyingi shakl qaysi?','■','●','▲','Har uchta shakldan keyin bo‘lak boshidan boshlanadi.'],
  [27,'Bo‘yoqlar','Bo‘yoqqa oq rang qo‘shilsa, uning tusi ochiladi. Masalan, qizilga oq qo‘shsak pushti hosil bo‘ladi.','Ko‘k bo‘yoqqa oq bo‘yoq qo‘shsak, qanday tus chiqadi?','Havorang','Qora','To‘q ko‘k','Oq bo‘yoq ko‘kni ochartiradi. Natijada havorang hosil bo‘ladi.'],
  [28,'Bo‘g‘in','Har bo‘g‘inda bitta unli tovush bor. Ol-ma so‘zida ikkita unli va ikki bo‘g‘in bor.','Kapalak so‘zida nechta bo‘g‘in bor?','3','2','4','Ka-pa-lak. Uchta a eshitiladi. Uch marta chapak chal.'],
  [29,'Unli va undosh','A, E, I, O, U, O‘ unli tovushlar. O‘yinda O‘ ni Ö bilan yozamiz.','Qaysi qatorda faqat unlilar bor?','A, I, U','O, L, A','K, E, L','A, I va U unli. L va K undosh tovushlarni bildiradi.'],
  [30,'Zid ma’no','Zid ma’noli so‘zlar bir-biriga qarama-qarshi belgi bildiradi. Issiq va sovuq bunga misol.','Baland so‘zining aksi nima?','Past','Uzun','Katta','Baland daraxt va past butani tasavvur qil. Ularning bo‘yi farq qiladi.'],
  [31,'Soatni o‘qish','Uzun mil daqiqani ko‘rsatadi. U 6 da tursa, 30 daqiqa o‘tgan bo‘ladi.','Qisqa mil 3 bilan 4 orasida, uzun mil 6 da. Soat necha?','03:30','06:03','04:30','Soat 3 dan o‘tgan. Uzun mil 6 da, demak yarim soat o‘tgan.'],
  [32,'Ch tovushi','O‘yinda ch tovushi Ç bilan yoziladi. Chana → Çana.','Qaysi so‘z oxirida ch eshitiladi?','soch','sham','qosh','Soch so‘zi s, o, ch tovushlaridan tuzilgan. O‘yinda soç deb yoziladi.'],
  [33,'Ikki nuqta','O‘yinda Ö harfi o‘ tovushini bildiradi. O‘n va un so‘zlarining boshidagi tovushlarni solishtir.','O‘yindagi KÖZ qaysi so‘z?','Ko‘z','Kuz','Qiz','Ö ni o‘ deb o‘qi. Ko‘z bilan atrofni ko‘ramiz.'],
  [34,'Beshtalab sanash','Har sakrashda 5 qo‘shiladi. Ikki sakrash 10 qadamga teng.','10 dan boshlab 3 marta beshtadan sakra. Qayerga tushasan?','25','15','20','10 → 15 → 20 → 25. Uch sakrashda 15 qadam yurding.'],
  [35,'Tutuq belgisi','Maʼno so‘zida ʼ belgisi a dan keyin keladi. Uni o‘qiganda a biroz cho‘ziladi.','Tutuq belgisi qaysi so‘zda to‘g‘ri qo‘yilgan?','taʼlim','talʼim','tʼalim','Taʼlim so‘zida tutuq belgisi a bilan l orasida yoziladi.'],
  [36,'Buyumning vazifasi','Buyumlarni vazifasiga qarab ajratamiz. Qalam bilan yozamiz, kitobdan o‘qiymiz.','To‘g‘ri chiziq chizishga nima yordam beradi?','Chizg‘ich','Sumka','Soat','Chizg‘ichning tekis qirrasi bo‘ylab qalam yurgizsak, to‘g‘ri chiziq chiqadi.'],
  [37,'Xatoni aniqlash','Javobni boshqa usulda tekshir. 7 − 2 = 5, chunki 5 + 2 = 7.','Qaysi misolda xato bor?','8 − 3 = 6','2 + 4 = 6','9 − 4 = 5','8 − 3 = 5. Buni 5 + 3 = 8 orqali tekshiramiz.'],
  [38,'Bosh harf','So‘zning boshidagi tovushni ajrat. Masalan, non va nok N bilan boshlanadi.','Qaysi ikki so‘z bir xil harf bilan boshlanadi?','Baliq va bola','Gul va ko‘l','Quyon va olma','Baliq va bola so‘zlarining birinchi harfi B.'],
  [39,'Birinchi tovush','So‘zni aytib, birinchi tovushini eshit. Daraxt so‘zida birinchi tovush d.','_alam bilan yozamiz. Qaysi harf tushib qolgan?','Q','K','G','Qalam so‘zi q tovushi bilan boshlanadi.'],
  [40,'Ketma-ket bajarish','Har bir bekatda oldingi natijadan davom et. Masalan, 2 qadam va yana 3 qadam jami 5 qadam.','3 bekatning 2 tasidan o‘tding. Yana nechtasi qoldi?','1','2','3','Jami bekatlardan o‘tilganlarini ayiramiz. 3 − 2 = 1.'],
  [41,'Teng imkoniyat','Har ismga bitta teng bo‘lak tegadi. Ismlar ko‘paysa, bitta ismning chiqish imkoniyati kamayadi.','4 ta teng bo‘lakdan bittasi ko‘k. Ko‘kka tushish imkoniyati qancha?','1/4','1/2','4/4','Ko‘k bo‘lak bitta, jami bo‘laklar to‘rtta. Imkoniyat 1/4.'],
  [42,'Yo‘lni rejalash','Bir yurishda yonma-yon katakka o‘tasan. Avval to‘siqlarni topib, keyin yo‘lni rejalashtir.','Ikki katak o‘ngga, bir katak tepaga yursang, jami necha qadam bo‘ladi?','3','1','2','Yo‘nalish o‘zgarsa ham har bir yurish bitta qadam. 2 + 1 = 3.'],
  [43,'Ko‘zgu aksi','Tik chiziqning ikki tomonida mos kataklar bir balandlikda, chiziqdan teng uzoqlikda turadi.','Chapdagi yulduz chiziqdan ikkinchi katakda. Aksi o‘ngda nechanchi katakda?','Ikkinchi','Birinchi','Uchinchi','Aksda tomon o‘zgaradi, chiziqqacha bo‘lgan masofa saqlanadi.'],
  [44,'Qator va ustun','Qatorni yuqoridan pastga, ustunni chapdan o‘ngga sanaymiz. Joyni ikki son bilan aytish mumkin.','Yuqori chap katakdan bir katak pastga tush. Qaysi qatordasan?','2-qator','1-qator','3-qator','Yuqori qator birinchi. Pastga bir katak yursang, ikkinchi qatorga tushasan.'],
  [45,'Balandlikni solishtirish','Archalarning tagini bir chiziqqa qo‘y. Uchi yuqoriroq turgan archa balandroq.','3, 7 va 5 metrli archalarni pastdan balandga ter.','3, 5, 7','7, 5, 3','5, 3, 7','3 eng kichik, 7 eng katta. 5 ularning orasida.'],
  [46,'Xarid va qaytim','Qaytimni topish uchun bergan pulingdan narxni ayir. 10 − 6 = 4.','Kitob 7 tanga. 10 tanga berding. Qaytim necha tanga?','3','7','17','7 tangaga yana 3 qo‘shsak, 10 bo‘ladi. Qaytim 3 tanga.'],
  [47,'O‘qish yo‘nalishi','So‘zni topish uchun birinchi harfdan boshla. Harflarni tartib bilan yonma-yon yoki pastga qarab o‘qi.','K, I, T, O, B harflarining uchinchisi qaysi?','T','I','O','Chapdan sanaymiz. K birinchi, I ikkinchi, T uchinchi.'],
  [48,'Chorak burilish','To‘rtta chorak burilish bitta to‘liq aylana bo‘ladi. Har bosishda quvur 90° buriladi.','Ikki marta chorak burilish necha daraja?','180°','90°','360°','90° + 90° = 180°. Bu yarim aylana.'],
  [49,'To‘g‘ri to‘rtburchak yuzi','Kataklar sonini topish uchun qatorlar sonini ustunlar soniga ko‘paytir.','4 qatorda 3 tadan archa bor. Jami nechta archa?','12','7','9','3 + 3 + 3 + 3 = 12. Qisqa yozuvi 4 × 3 = 12.'],
  [50,'Bir chiziqda chizish','Oraliq nuqtaga bir chiziqdan kirib, boshqasidan chiqasan. Kirish va chiqish juft bo‘ladi.','Bir nuqtadan 3 ta chiziq chiqadi. Hammasini juftlash uchun yana nechta kerak?','1','2','0','3 ta chiziqdan bittasi juftsiz qoladi. Yana bittasi bilan ikki juft hosil bo‘ladi.'],
  [51,'Teskari amal','Bir xil tugmani ikki marta bossang, o‘zgargan chiroqlar avvalgi holatiga qaytadi.','O‘chiq chiroq 3 marta almashdi. Hozir qanday?','Yoniq','O‘chiq','Bilmaymiz','Birinchi safar yonadi, keyin o‘chadi, uchinchi safar yana yonadi.'],
  [52,'Suyuqlik hajmi','Idishdan idishga suv quysak, to‘kilmasa, jami suv miqdori o‘zgarmaydi.','7 litr suvdan bo‘sh 4 litrli idishni to‘ldirding. Birinchi idishda qancha qoldi?','3 litr','4 litr','11 litr','7 − 4 = 3. Ikki idishdagi suv jami 3 + 4 = 7 litr.'],
  [53,'Kasrlar','Bir butunni 12 teng bo‘lakka bo‘lsak, yarmi 6 ta, choragi 3 ta bo‘lak bo‘ladi.','12 bo‘lakli pirogning uchdan biri necha bo‘lak?','4','3','6','12 ni uchta teng guruhga ajratamiz. 12 ÷ 3 = 4. Demak, 1/3 = 4/12.'],
  [54,'Bir harf va yangi ma’no','Bir harfni o‘zgartirsak, ma’no o‘zgarishi mumkin. Gul → kul.','QOR so‘zining faqat birinchi harfini almashtir. Qaysi so‘z chiqadi?','BOR','BOL','QOL','Q o‘rniga B qo‘ydik. O va R o‘z joyida qoldi.'],
  [55,"Yangi harf shakllari","Sharf → Şarf, cho‘l → çöl, g‘isht → ğişt.","Qaysi yozuv QO‘SHIQ so‘ziga mos?","QÖŞIQ","QÖÇIQ","QOŞIQ","O‘ o‘rnida Ö, Sh o‘rnida Ş yoziladi. Qolgan harflar joyida turadi."],
  [56,"Uzunlikni o‘lchash","Boshlanish belgisi 2, oxiri 8 bo‘lsa, uzunlik 8 − 2 = 6 sm.","Ip 3 sm belgisidan 8 sm gacha yotibdi. Uzunligi qancha?","5 sm","8 sm","11 sm","Boshlanish belgisini oxirgi belgidan ayiramiz. 8 − 3 = 5 sm."],
  [57,"Kuzatuv va diagramma","Uchta kabutar qayd etilsa, kabutar ustuni 3 birlik bo‘ladi.","Kabutar ustuni 4, qarg‘a ustuni 2. Jami nechta qush?","6","2","8","Ikki tur sonini qo‘shamiz. 4 + 2 = 6 ta qush."],
  [58,"Buyruqlar ketma-ketligi","Robot har buyruqda bitta katak yuradi. Ikki marta → ikki katak o‘ngga olib boradi.","Robot markazdan ↑, →, ↓ yurdi. U markazning qayerida?","O‘ngida","Chapida","Tepasida","Yuqoriga va pastga qadamlar bir-birini qoplaydi. Bitta o‘ngga qadam qoladi."]
];

export const lessons = new Map(rows.map(([id,topic,example,question,answer,b,c,reason])=>
  [id,{topic,example,question,answer,choices:[answer,b,c],reason}]
));

export function practiceFor(id,turn=0) {
  const base=lessons.get(id);
  if(!base) return;
  if(!turn) return base;
  const unit=2+turn%5;
  const large=7+turn%3;
  const beyond=1+turn%3;
  function task(question,answer,reason) {
    return {...base,question,answer:String(answer),choices:[answer,answer-1,answer+1].map(String),reason};
  }
  switch(id) {
    case 10:
      return task('● '.repeat(unit)+'  ● ●  Jami nechta nuqta bor?',unit+2,`${unit} ta va yana 2 ta nuqta. ${unit} + 2 = ${unit+2}.`);
    case 11:
      return task(`1 o‘nlik va ${unit} birlik qaysi son?`,10+unit,`Bir o‘nlik 10 ga teng. 10 + ${unit} = ${10+unit}.`);
    case 12:
      return task(`${unit}, ${unit+1}, … Keyingi sonni top.`,unit+2,`Har safar bir qo‘shamiz. ${unit+1} + 1 = ${unit+2}.`);
    case 13:
      return task(`${unit}, ${unit*2}, ${unit*3}, … Keyingi son qaysi?`,unit*4,`Qadam ${unit} ga teng. ${unit*3} + ${unit} = ${unit*4}.`);
    case 15:
      return task(`Sherda ${unit} ta olma bor. Yana 3 ta bersang, jami nechta bo‘ladi?`,unit+3,`${unit} dan uchta oldinga sanaymiz. ${unit+1}, ${unit+2}, ${unit+3}.`);
    case 16:
      return task(`8 + ${unit+1} ni hisobla.`,9+unit,`8 ga avval 2 qo‘shib 10 hosil qilamiz. Yana ${unit-1} qo‘shsak, ${unit+9} bo‘ladi.`);
    case 17:
      return task(`${20+unit} + 13 nechaga teng?`,33+unit,`20 + 10 = 30 va ${unit} + 3 = ${unit+3}. Jami ${unit+33}.`);
    case 18:
      return task(`${unit} + □ = 10. Katakka qaysi sonni yozamiz?`,10-unit,`10 − ${unit} = ${10-unit}. Tekshiramiz. ${unit} + ${10-unit} = 10.`);
    case 19:
      return task(`${large} ta pufakdan ${unit} tasi yorildi. Nechtasi qoldi?`,large-unit,`Jami pufaklardan yorilganlarini ayiramiz. ${large} − ${unit} = ${large-unit}.`);
    case 20:
      return task(`${10+unit} − ${unit+beyond} ni hisobla.`,10-beyond,`Avval ${unit} ni ayirsak, 10 qoladi. Yana ${beyond} ni ayirsak, ${10-beyond} qoladi.`);
    case 21:
      return task(`${10+large} − ${unit} + 3 ni hisobla.`,13+large-unit,`${10+large} − ${unit} = ${10+large-unit}. Endi 3 ni qo‘shib ${13+large-unit} ni olamiz.`);
    case 34:
      return task(`5 dan boshlab ${unit} marta beshtadan sakra. Qaysi songa tushasan?`,5+unit*5,`${unit} marta beshtadan ${unit*5} bo‘ladi. Dastlabki 5 ni ham qo‘shsak, ${unit*5+5}.`);
    case 46:
      return task(`Daftar ${large} tanga. 10 tanga bersang, qancha qaytim olasan?`,10-large,`10 − ${large} = ${10-large}. Qaytim ${10-large} tanga.`);
    case 49:
      return task(`${unit} qatorning har birida 5 tadan archa bor. Jami nechta?`,unit*5,`Qatorlar sonini har qatordagi archalar soniga ko‘paytiramiz. ${unit} × 5 = ${unit*5}.`);
    case 52:
      return task(`9 litr suvdan ${unit} litr quyding. Necha litr qoldi?`,9-unit,`9 − ${unit} = ${9-unit}. Qolgan suv bilan quyilgan suv jami 9 litr.`);
    case 53: {
      const parts=[3,4,2,6][turn%4];
      return task(`Pirog 12 teng bo‘lakka bo‘lingan. 1/${parts} qismida nechta bo‘lak bor?`,12/parts,`12 ni ${parts} ta teng guruhga ajratamiz. 12 ÷ ${parts} = ${12/parts}.`);
    }
    default: return base;
  }
}

const byMode = { 'letter-trace':2, 'balloon-pop':7, 'letter-lab':5 };

export function createLessonGuide(body) {
  let strip=body.parentElement.querySelector('.lesson-strip');
  if(!strip) {
    strip=document.createElement('div');
    strip.className='lesson-strip';
    strip.innerHTML='<strong></strong><span aria-live="polite"></span>';
    body.parentElement.insertBefore(strip,body);
  }
  const label=strip.querySelector('strong');
  const text=strip.querySelector('span');
  let current,lesson,hint;
  function tell(title,message,mode) {
    if(!lesson) return;
    strip.dataset.mode=mode;
    label.textContent=title;
    text.textContent=message;
  }
  function start(game,tip) {
    current=byMode[game.gameType] || game.id;
    lesson=lessons.get(current);
    hint=tip;
    strip.hidden=!lesson;
    if(!lesson) { label.textContent=''; text.textContent=''; return; }
    strip.dataset.lesson=String(current);
    tell(lesson.topic,lesson.example,'learn');
  }
  function retry(message) {
    if(!lesson) return;
    const tip=typeof message==='string' ? message : hint || lesson.example;
    tell('Birga o‘ylaymiz',text.textContent===tip?lesson.example:tip,'retry');
  }
  function success(message) {
    if(lesson) tell(lesson.topic,typeof message==='string'?message:lesson.example,'learn');
  }
  function odds(count) {
    if(count>=2) tell('Teng imkoniyat',count+' ta teng bo‘lak bor. Har bir ismning chiqish ehtimoli 1/'+count+'.','learn');
    else success();
  }
  function review(id=current,count=0,turn=0) {
    const target=practiceFor(id,turn);
    if(!target) return;
    let {question,answer,choices,reason,example}=target;
    if(id===41 && count===16) {
      question='Bitta ism olib tashlansa, qolgan har bir ismning chiqish ehtimoli qancha?';
      answer='1/15';
      choices=[answer,'1/16','1/17'];
      reason='16 − 1 = 15. Endi har bir ismga 15 ta teng bo‘lakdan bittasi tegadi.';
      example='Avval nechta ism qolishini hisobla. Har ismga bitta bo‘lak tegadi.';
    } else if(id===41 && count>=2) {
      question='Yana bitta yangi ism qo‘shilsa, bitta ismning chiqish ehtimoli qanday bo‘ladi?';
      answer='1/'+(count+1);
      choices=[answer,'1/'+count,'1/'+(count-1)];
      reason='Bo‘laklar soni '+count+' tadan '+(count+1)+' taga oshadi. Har ismga bittadan bo‘lak tegadi.';
      example='Jami ismlar soniga birni qo‘sh. Kasrning pastki soni jami bo‘laklarni bildiradi.';
    }
    const finish=body.querySelector('.edu-finish');
    const place=finish || body.querySelector('.edu-wheel-panel');
    if(!place) return;
    place.querySelector('.lesson-check')?.remove();
    if(finish) strip.hidden=true;
    const check=document.createElement('section');
    check.className='lesson-check';
    check.setAttribute('aria-label','Bilimingni sinab ko‘r');
    check.dataset.lesson=String(id);
    check.innerHTML='<small></small><h4></h4><div class="lesson-options"></div><p role="status"></p>';
    check.querySelector('small').textContent='O‘zingni sina · '+target.topic;
    check.querySelector('h4').textContent=question;
    const result=check.querySelector('p');
    const options=check.querySelector('.lesson-options');
    const order=[...choices];
    for(let i=order.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [order[i],order[j]]=[order[j],order[i]];
    }
    for(const choice of order) {
      const button=document.createElement('button');
      button.type='button';
      button.textContent=choice;
      button.addEventListener('click',()=>{
        if(check.dataset.state==='solved') return;
        if(choice!==answer) {
          check.dataset.state='retry';
          button.setAttribute('aria-invalid','true');
          result.textContent='Yana urinib ko‘r. '+example;
          return;
        }
        check.dataset.state='solved';
        button.classList.add('lesson-right');
        result.textContent='To‘g‘ri! '+reason;
        for(const sibling of options.children) {
          sibling.removeAttribute('aria-invalid');
          sibling.setAttribute('aria-disabled','true');
          if(sibling!==button) sibling.disabled=true;
        }
      });
      options.append(button);
    }
    place.insertBefore(check,place.querySelector('.edu-finish-actions,#edu-continue') || null);
  }
  return {start,retry,success,review,odds};
}
