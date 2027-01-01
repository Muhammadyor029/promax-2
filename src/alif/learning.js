const rows = [
  [1,'Sh tovushi','Bu o‘yinda sh tovushini Ş bilan yozamiz. Sharf → Şarf.','Qaysi so‘z oxirida sh eshitiladi?','qush','qor','choy','Qush so‘zi q, u, sh tovushlaridan tuzilgan. O‘yinda u quş deb yoziladi.'],
  [2,'Harf şakli','Boş harf va kiçik harf bir tovuşni bildirişi mumkin. Masalan, B va b.','Qaysi juftlik bir harfning ikki körinişi?','D va d','D va b','D va p','D boş harf, d esa uning kiçik şakli. Kiçik d ning tayoqçasi öngda.'],
  [3,'O va O‘','O‘yinda Ö belgisi o‘ tovushini bildiradi. O‘t va ot ikki xil so‘z.','Qaysi so‘zda o‘ eshitiladi?','ko‘l','olma','tom','Ko‘l so‘zining o‘rtasida o‘ bor. O‘yinda köl deb yozamiz.'],
  [4,'G va G‘','O‘yinda g‘ ni Ğ bilan yozamiz. G‘oz → Ğoz.','Qaysi so‘zda g‘ tovushi bor?','yomg‘ir','gul','gilam','Yomg‘ir so‘zida g‘ o‘rtada keladi. Gul va gilam esa g bilan boshlanadi.'],
  [5,'Alifbo tartibi','Alifboda har bir harfning öz örni bor. A, B, D ketma-ket keladi.','D, E, … Qaysi harf keyingi?','F','B','G','D, E, F, G deb aytib kör. E dan keyin F keladi.'],
  [6,'Unli tovuş','Unlini çözib aytiş mumkin. Masalan, non sözida o tovuşi bor.','Gul sözida qaysi unli bor?','U','G','L','Gul sözini çözib aytsang, u tovuşi eşitiladi.'],
  [7,'Yetişmagan harf','Sözni sekin ayt. Böş joy boşida ham, örtasida ham bölişi mumkin.','Osmondan yoğadi. Q_R sözida qaysi harf yöq?','O','A','I','Q, o, r tovuşlarini qöşib öqisang, qor böladi.'],
  [8,'Söz tuziş','Harflar tartibi ma’noni özgartiradi. Olma va olam sözlarini soliştir.','N, O, N harflaridan qaysi taom nomi çiqadi?','NON','NOM','ONA','Non sözining boşida ham, oxirida ham N bor.'],
  [9,'Harf tartibi','Bir xil harflarni boşqa tartibda yozsak, yangi söz hosil bölişi mumkin.','A, N, O, R harflaridan qaysi meva nomi çiqadi?','ANOR','ORAN','NORA','Anor a bilan boşlanib, r bilan tugaydi. A va o orasida n turadi.'],
  [10,'Birma-bir sanaş','Har bir olmani faqat bir marta sana. Oxirgi son jami miqdorni bildiradi.','● ● ●  ● ●  Jami neçta nuqta bor?','5','4','6','Avval 3 ta, keyin yana 2 ta nuqta bor. 3 + 2 = 5.'],
  [11,'Önlik va birlik','10 birlik bir önlik böladi. 13 soni bir önlik va uç birlikdan iborat.','1 önlik va 7 birlik qaysi son?','17','71','8','Bir önlik 10 ga teng. 10 + 7 = 17.'],
  [12,'Navbatdagi son','Oldinga bir qadam yursang, son bittaga ortadi. 4 dan keyin 5 keladi.','7, 8, … Keyingi sonni top.','9','7','10','8 ga 1 qöşamiz. 8 + 1 = 9.'],
  [13,'Teng qadamlar','Ketma-ketlikdagi qöşni sonlarni soliştir. 2, 4, 6 qatorida qadam 2 ga teng.','3, 6, 9, … Keyingi vagon raqami neça?','12','10','15','6 − 3 = 3 va 9 − 6 = 3. Şu sabab 9 ga ham 3 qöşamiz.'],
  [14,'Sonlarni taqqoslaş','Belgining oçiq tomoni katta songa qaraydi. Masalan, 8 > 3.','4 va 7 orasiga qaysi belgini qöyamiz?','<','>','=','4 kiçik, 7 katta. Belgining oçiq tomoni 7 ga qaraydi. 4 < 7.'],
  [15,'Guruhlarni qöşiş','Ikkita guruhni birlaştirsang, jami miqdorni topasan. 2 + 3 = 5.','Şerda 4 ta olma bor. Yana 2 ta bersang, neçta böladi?','6','2','5','4 dan boşlab yana ikki qadam sanaymiz. 5, 6.'],
  [16,'Önlikdan ötiş','8 + 5 ni hisoblaş uçun 5 ni 2 va 3 ga ajrat. 8 + 2 + 3 = 13.','9 + 4 ni hisobla.','13','12','14','4 ni 1 va 3 ga ajratamiz. 9 + 1 = 10, yana 3 qöşsak 13.'],
  [17,'Ikki xonali sonlar','Avval önliklarni, söng birliklarni qöş. 12 + 15 = 20 + 7.','23 + 14 neçaga teng?','37','27','47','20 + 10 = 30 va 3 + 4 = 7. Jami 37.'],
  [18,'Önga töldiriş','Ikki sonning yiğindisini 10 ga yetkaz. Masalan, 6 + 4 = 10.','7 + □ = 10. Katakda qaysi son turadi?','3','4','2','7 dan keyin 8, 9, 10 deb uç qadam sanaymiz.'],
  [19,'Ayiriş','Bir qismini olib taşlasak, qolganini ayiriş orqali topamiz. 5 − 2 = 3.','8 ta pufakdan 3 tasi yorildi. Neçtasi qoldi?','5','11','6','8 dan uç qadam ortga sanaymiz. 7, 6, 5.'],
  [20,'Önlik orqali ayiriş','13 − 5 da avval 3 ni ayir. 10 dan qolgan 2 ni ayirsang, 8 qoladi.','14 − 6 ni hisobla.','8','9','10','6 ni 4 va 2 ga bölamiz. 14 − 4 = 10, 10 − 2 = 8.'],
  [21,'Amallar tartibi','Faqat qöşiş va ayiriş bölsa, qavssiz misolni çapdan öngga yeç.','15 − 4 + 2 neçaga teng?','13','9','21','Avval 15 − 4 = 11. Keyin 11 + 2 = 13.'],
  [22,'Yozuvni solishtirish','O‘yinda sh → Ş, ch → Ç, o‘ → Ö, g‘ → Ğ. Qolgan harflar va tutuq belgisi öz holida qoladi.','O‘yindagi ÇÖL odatiy yozuvda qanday yoziladi?','Cho‘l','Sho‘l','Chol','Ç o‘rniga Ch, Ö o‘rniga o‘ yozamiz. Cho‘l hosil bo‘ladi.'],
  [23,'Juftlik','Bir rasm va unga mos yozuv bir juft böladi. Har juftda 2 ta karta bor.','6 ta kartani juftlasang, neçta juft böladi?','3','6','2','Kartalarni ikkitadan ajratamiz. 2 + 2 + 2 = 6.'],
  [24,'Javobni tekşiriş','Qöşişni ayiriş bilan tekşir. 3 + 5 = 8 bölsa, 8 − 5 = 3.','6 + 2 = 8 ni qaysi misol tekşiradi?','8 − 2 = 6','8 + 2 = 6','6 − 2 = 8','Jami miqdordan qöşilgan qismini ayirsak, dastlabki son qoladi.'],
  [25,'Şakl va burçak','Uçburçakning 3 ta burçagi bor. Aylanada burçak yöq.','Kvadratning neçta burçagi bor?','4','3','0','Kvadratning törtta tomoni törtta burçakda tutaşadi.'],
  [26,'Takroriy naqş','Eng kiçik takrorlanuvçi bölakni top. ▲ ● ▲ ● qatorida ▲ ● takrorlanadi.','■ ● ● ■ ● ● … Keyingi şakl qaysi?','■','●','▲','Har uçta şakldan keyin bölak boşidan boşlanadi.'],
  [27,'Böyoqlar','Böyoqqa oq rang qöşilsa, uning tusi oçiladi. Masalan, qizilga oq qöşsak puşti hosil böladi.','Kök böyoqqa oq böyoq qöşsak, qanday tus çiqadi?','Havorang','Qora','Töq kök','Oq böyoq kökni oçartiradi. Natijada havorang hosil böladi.'],
  [28,'Böğin','Har böğinda bitta unli tovuş bor. Ol-ma sözida ikkita unli va ikki böğin bor.','Kapalak sözida neçta böğin bor?','3','2','4','Ka-pa-lak. Uçta a eşitiladi. Uç marta çapak çal.'],
  [29,'Unli va undosh','A, E, I, O, U, O‘ unli tovushlar. O‘yinda O‘ ni Ö bilan yozamiz.','Qaysi qatorda faqat unlilar bor?','A, I, U','O, L, A','K, E, L','A, I va U unli. L va K undosh tovushlarni bildiradi.'],
  [30,'Zid ma’no','Zid ma’noli sözlar bir-biriga qarama-qarşi belgi bildiradi. Issiq va sovuq bunga misol.','Baland sözining aksi nima?','Past','Uzun','Katta','Baland daraxt va past butani tasavvur qil. Ularning böyi farq qiladi.'],
  [31,'Soatni öqiş','Uzun mil daqiqani körsatadi. U 6 da tursa, 30 daqiqa ötgan böladi.','Qisqa mil 3 bilan 4 orasida, uzun mil 6 da. Soat neça?','03:30','06:03','04:30','Soat 3 dan ötgan. Uzun mil 6 da, demak yarim soat ötgan.'],
  [32,'Ch tovushi','O‘yinda ch tovushi Ç bilan yoziladi. Chana → Çana.','Qaysi so‘z oxirida ch eshitiladi?','soch','sham','qosh','Soch so‘zi s, o, ch tovushlaridan tuzilgan. O‘yinda soç deb yoziladi.'],
  [33,'Ikki nuqta','O‘yinda Ö harfi o‘ tovushini bildiradi. O‘n va un so‘zlarining boshidagi tovushlarni solishtir.','O‘yindagi KÖZ qaysi so‘z?','Ko‘z','Kuz','Qiz','Ö ni o‘ deb o‘qi. Ko‘z bilan atrofni ko‘ramiz.'],
  [34,'Beştalab sanaş','Har sakraşda 5 qöşiladi. Ikki sakraş 10 qadamga teng.','10 dan boşlab 3 marta beştadan sakra. Qayerga tuşasan?','25','15','20','10 → 15 → 20 → 25. Uç sakraşda 15 qadam yurding.'],
  [35,'Tutuq belgisi','Maʼno sözida ʼ belgisi a dan keyin keladi. Uni öqiganda a biroz çöziladi.','Tutuq belgisi qaysi sözda töğri qöyilgan?','taʼlim','talʼim','tʼalim','Taʼlim sözida tutuq belgisi a bilan l orasida yoziladi.'],
  [36,'Buyumning vazifasi','Buyumlarni vazifasiga qarab ajratamiz. Qalam bilan yozamiz, kitobdan öqiymiz.','Töğri çiziq çizişga nima yordam beradi?','Çizğiç','Sumka','Soat','Çizğiçning tekis qirrasi böylab qalam yurgizsak, töğri çiziq çiqadi.'],
  [37,'Xatoni aniqlaş','Javobni boşqa usulda tekşir. 7 − 2 = 5, çunki 5 + 2 = 7.','Qaysi misolda xato bor?','8 − 3 = 6','2 + 4 = 6','9 − 4 = 5','8 − 3 = 5. Buni 5 + 3 = 8 orqali tekşiramiz.'],
  [38,'Boş harf','Sözning boşidagi tovuşni ajrat. Masalan, non va nok N bilan boşlanadi.','Qaysi ikki söz bir xil harf bilan boşlanadi?','Baliq va bola','Gul va köl','Quyon va olma','Baliq va bola sözlarining birinçi harfi B.'],
  [39,'Birinçi tovuş','Sözni aytib, birinçi tovuşini eşit. Daraxt sözida birinçi tovuş d.','_alam bilan yozamiz. Qaysi harf tuşib qolgan?','Q','K','G','Qalam sözi q tovuşi bilan boşlanadi.'],
  [40,'Ketma-ket bajariş','Har bir bekatda oldingi natijadan davom et. Masalan, 2 qadam va yana 3 qadam jami 5 qadam.','3 bekatning 2 tasidan ötding. Yana neçtasi qoldi?','1','2','3','Jami bekatlardan ötilganlarini ayiramiz. 3 − 2 = 1.'],
  [41,'Teng imkoniyat','Har ismga bitta teng bölak tegadi. Ismlar köpaysa, bitta ismning çiqiş imkoniyati kamayadi.','4 ta teng bölakdan bittasi kök. Kökka tuşiş imkoniyati qança?','1/4','1/2','4/4','Kök bölak bitta, jami bölaklar törtta. Imkoniyat 1/4.'],
  [42,'Yölni rejalaş','Bir yurişda yonma-yon katakka ötasan. Avval tösiqlarni topib, keyin yölni rejalaştir.','Ikki katak öngga, bir katak tepaga yursang, jami neça qadam böladi?','3','1','2','Yönaliş özgarsa ham har bir yuriş bitta qadam. 2 + 1 = 3.'],
  [43,'Közgu aksi','Tik çiziqning ikki tomonida mos kataklar bir balandlikda, çiziqdan teng uzoqlikda turadi.','Çapdagi yulduz çiziqdan ikkinçi katakda. Aksi öngda neçançi katakda?','Ikkinçi','Birinçi','Uçinçi','Aksda tomon özgaradi, çiziqqaça bölgan masofa saqlanadi.'],
  [44,'Qator va ustun','Qatorni yuqoridan pastga, ustunni çapdan öngga sanaymiz. Joyni ikki son bilan aytiş mumkin.','Yuqori çap katakdan bir katak pastga tuş. Qaysi qatordasan?','2-qator','1-qator','3-qator','Yuqori qator birinçi. Pastga bir katak yursang, ikkinçi qatorga tuşasan.'],
  [45,'Balandlikni soliştiriş','Arçalarning tagini bir çiziqqa qöy. Uçi yuqoriroq turgan arça balandroq.','3, 7 va 5 metrli arçalarni pastdan balandga ter.','3, 5, 7','7, 5, 3','5, 3, 7','3 eng kiçik, 7 eng katta. 5 ularning orasida.'],
  [46,'Xarid va qaytim','Qaytimni topiş uçun bergan pulingdan narxni ayir. 10 − 6 = 4.','Kitob 7 tanga. 10 tanga berding. Qaytim neça tanga?','3','7','17','7 tangaga yana 3 qöşsak, 10 böladi. Qaytim 3 tanga.'],
  [47,'Öqiş yönalişi','Sözni topiş uçun birinçi harfdan boşla. Harflarni tartib bilan yonma-yon yoki pastga qarab öqi.','K, I, T, O, B harflarining uçinçisi qaysi?','T','I','O','Çapdan sanaymiz. K birinçi, I ikkinçi, T uçinçi.'],
  [48,'Çorak buriliş','Törtta çorak buriliş bitta töliq aylana böladi. Har bosişda quvur 90° buriladi.','Ikki marta çorak buriliş neça daraja?','180°','90°','360°','90° + 90° = 180°. Bu yarim aylana.'],
  [49,'Töğri törtburçak yuzi','Kataklar sonini topiş uçun qatorlar sonini ustunlar soniga köpaytir.','4 qatorda 3 tadan arça bor. Jami neçta arça?','12','7','9','3 + 3 + 3 + 3 = 12. Qisqa yozuvi 4 × 3 = 12.'],
  [50,'Bir çiziqda çiziş','Oraliq nuqtaga bir çiziqdan kirib, boşqasidan çiqasan. Kiriş va çiqiş juft böladi.','Bir nuqtadan 3 ta çiziq çiqadi. Hammasini juftlaş uçun yana neçta kerak?','1','2','0','3 ta çiziqdan bittasi juftsiz qoladi. Yana bittasi bilan ikki juft hosil böladi.'],
  [51,'Teskari amal','Bir xil tugmani ikki marta bossang, özgargan çiroqlar avvalgi holatiga qaytadi.','Öçiq çiroq 3 marta almaşdi. Hozir qanday?','Yoniq','Öçiq','Bilmaymiz','Birinçi safar yonadi, keyin öçadi, uçinçi safar yana yonadi.'],
  [52,'Suyuqlik hajmi','Idişdan idişga suv quysak, tökilmasa, jami suv miqdori özgarmaydi.','7 litr suvdan böş 4 litrli idişni töldirding. Birinçi idişda qança qoldi?','3 litr','4 litr','11 litr','7 − 4 = 3. Ikki idişdagi suv jami 3 + 4 = 7 litr.'],
  [53,'Kasrlar','Bir butunni 12 teng bölakka bölsak, yarmi 6 ta, çoragi 3 ta bölak böladi.','12 bölakli pirogning uçdan biri neça bölak?','4','3','6','12 ni uçta teng guruhga ajratamiz. 12 ÷ 3 = 4. Demak, 1/3 = 4/12.'],
  [54,'Bir harf va yangi ma’no','Bir harfni özgartirsak, ma’no özgarişi mumkin. Gul → kul.','QOR sözining faqat birinçi harfini almaştir. Qaysi söz çiqadi?','BOR','BOL','QOL','Q örniga B qöydik. O va R öz joyida qoldi.'],
  [55,"Tört harfning yozilişi","Sharf → Şarf, cho‘l → çöl, g‘isht → ğişt.","Qaysi yozuv QO‘SHIQ so‘ziga mos?","QÖŞIQ","QÖÇIQ","QOŞIQ","O‘ o‘rnida Ö, Sh o‘rnida Ş yoziladi. Qolgan harflar joyida turadi."],
  [56,"Uzunlikni ölçaş","Boşlaniş belgisi 2, oxiri 8 bölsa, uzunlik 8 − 2 = 6 sm.","Ip 3 sm belgisidan 8 sm gaça yotibdi. Uzunligi qança?","5 sm","8 sm","11 sm","Boşlaniş belgisini oxirgi belgidan ayiramiz. 8 − 3 = 5 sm."],
  [57,"Kuzatuv va diagramma","Uçta kabutar qayd etilsa, kabutar ustuni 3 birlik böladi.","Kabutar ustuni 4, qarğa ustuni 2. Jami neçta quş?","6","2","8","Ikki tur sonini qöşamiz. 4 + 2 = 6 ta quş."],
  [58,"Buyruqlar ketma-ketligi","Robot har buyruqda bitta katak yuradi. Ikki marta → ikki katak öngga olib boradi.","Robot markazdan ↑, →, ↓ yurdi. U markazning qayerida?","Öngida","Çapida","Tepasida","Yuqoriga va pastga qadamlar bir-birini qoplaydi. Bitta öngga qadam qoladi."],
  [59,'Böğin','Har böğinda bitta unli tovuş bor. Bo-la — ikki böğin.','Kapalak sözi neçta böğindan iborat?','3','2','4','Ka-pa-lak. Har böğinda bittadan a bor.'],
  [60,'Taqvim','Bugunni sanamaymiz. Masalan, 4-kundan ikki kun keyin 6-kun keladi.','Bugun oyning 5-kuni. 4 kundan keyin qaysi sana?','9-kun','8-kun','10-kun','6, 7, 8, 9 deb sanaymiz. 5 + 4 = 9.'],
  [61,'Perimetr','Perimetr — şaklning butun atrofi uzunligi. Tört tomon uzunligini qöşamiz.','Boğning ikki tomoni 4 m dan, ikkitasi 2 m dan. Perimetr qancha?','12 m','8 m','6 m','4 + 2 + 4 + 2 = 12 m. Panjara tört tomonni ham öraydi.'],
  [62,'Teng ehtimollar','6 donning 4 tasi kök bölsa, ehtimol 4/6. Surat va maxrajni 2 ga bölsak, 2/3 chiqadi.','8 donning 6 tasi kök. Ehtimolning qisqargan shakli qaysi?','3/4','2/3','1/4','6 va 8 ni 2 ga bölamiz: 6 ÷ 2 = 3, 8 ÷ 2 = 4. Ehtimol 3/4.']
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
      return task('● '.repeat(unit)+'  ● ●  Jami neçta nuqta bor?',unit+2,`${unit} ta va yana 2 ta nuqta. ${unit} + 2 = ${unit+2}.`);
    case 11:
      return task(`1 önlik va ${unit} birlik qaysi son?`,10+unit,`Bir önlik 10 ga teng. 10 + ${unit} = ${10+unit}.`);
    case 12:
      return task(`${unit}, ${unit+1}, … Keyingi sonni top.`,unit+2,`Har safar bir qöşamiz. ${unit+1} + 1 = ${unit+2}.`);
    case 13:
      return task(`${unit}, ${unit*2}, ${unit*3}, … Keyingi son qaysi?`,unit*4,`Qadam ${unit} ga teng. ${unit*3} + ${unit} = ${unit*4}.`);
    case 15:
      return task(`Şerda ${unit} ta olma bor. Yana 3 ta bersang, jami neçta böladi?`,unit+3,`${unit} dan uçta oldinga sanaymiz. ${unit+1}, ${unit+2}, ${unit+3}.`);
    case 16:
      return task(`8 + ${unit+1} ni hisobla.`,9+unit,`8 ga avval 2 qöşib 10 hosil qilamiz. Yana ${unit-1} qöşsak, ${unit+9} böladi.`);
    case 17:
      return task(`${20+unit} + 13 neçaga teng?`,33+unit,`20 + 10 = 30 va ${unit} + 3 = ${unit+3}. Jami ${unit+33}.`);
    case 18:
      return task(`${unit} + □ = 10. Katakka qaysi sonni yozamiz?`,10-unit,`10 − ${unit} = ${10-unit}. Tekşiramiz. ${unit} + ${10-unit} = 10.`);
    case 19:
      return task(`${large} ta pufakdan ${unit} tasi yorildi. Neçtasi qoldi?`,large-unit,`Jami pufaklardan yorilganlarini ayiramiz. ${large} − ${unit} = ${large-unit}.`);
    case 20:
      return task(`${10+unit} − ${unit+beyond} ni hisobla.`,10-beyond,`Avval ${unit} ni ayirsak, 10 qoladi. Yana ${beyond} ni ayirsak, ${10-beyond} qoladi.`);
    case 21:
      return task(`${10+large} − ${unit} + 3 ni hisobla.`,13+large-unit,`${10+large} − ${unit} = ${10+large-unit}. Endi 3 ni qöşib ${13+large-unit} ni olamiz.`);
    case 34:
      return task(`5 dan boşlab ${unit} marta beştadan sakra. Qaysi songa tuşasan?`,5+unit*5,`${unit} marta beştadan ${unit*5} böladi. Dastlabki 5 ni ham qöşsak, ${unit*5+5}.`);
    case 46:
      return task(`Daftar ${large} tanga. 10 tanga bersang, qança qaytim olasan?`,10-large,`10 − ${large} = ${10-large}. Qaytim ${10-large} tanga.`);
    case 49:
      return task(`${unit} qatorning har birida 5 tadan arça bor. Jami neçta?`,unit*5,`Qatorlar sonini har qatordagi arçalar soniga köpaytiramiz. ${unit} × 5 = ${unit*5}.`);
    case 52:
      return task(`9 litr suvdan ${unit} litr quyding. Neça litr qoldi?`,9-unit,`9 − ${unit} = ${9-unit}. Qolgan suv bilan quyilgan suv jami 9 litr.`);
    case 53: {
      const parts=[3,4,2,6][turn%4];
      return task(`Pirog 12 teng bölakka bölingan. 1/${parts} qismida neçta bölak bor?`,12/parts,`12 ni ${parts} ta teng guruhga ajratamiz. 12 ÷ ${parts} = ${12/parts}.`);
    }
    default: return base;
  }
}

const reviewKey = 'vesna.lesson-reviews-v1';
let reviewMemory = [];
let canPersist = true;

export function listReviews() {
  if (!canPersist) return reviewMemory;
  try {
    const stored = JSON.parse(localStorage.getItem(reviewKey) || '[]');
    const valid = new Map();
    if (Array.isArray(stored)) {
      for (const entry of stored) {
        if (entry && lessons.has(entry.id) && Number.isSafeInteger(entry.turn) && entry.turn >= 0 && entry.turn <= 999) {
          valid.set(entry.id, {id: entry.id, turn: entry.turn});
        }
      }
    }
    reviewMemory = [...valid.values()];
  } catch (error) {
    if (error instanceof SyntaxError) reviewMemory = [];
    else canPersist = false;
  }
  return reviewMemory;
}

function writeReviews(queue) {
  reviewMemory = queue;
  if (canPersist) {
    try { localStorage.setItem(reviewKey, JSON.stringify(queue)); }
    catch { canPersist = false; }
  }
  window.dispatchEvent(new Event('alif:reviews'));
}

function rememberReview(id, turn) {
  const queue = listReviews();
  if (queue.some(entry => entry.id === id)) return;
  writeReviews([...queue, {id, turn: turn % 999}]);
}

export function removeReview(id) {
  writeReviews(listReviews().filter(entry => entry.id !== id));
}

export function createPracticeCard({topic,question,answer,choices,reason,example},{id,onMistake,onSolved}={}) {
  const check=document.createElement('section');
  check.className='lesson-check';
  check.setAttribute('aria-label','Bilimingni sinab ko‘r');
  check.dataset.lesson=String(id);
  check.innerHTML='<small></small><h4></h4><div class="lesson-options"></div><p role="status"></p>';
  check.querySelector('small').textContent='O‘zingni sina · '+topic;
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
        onMistake?.();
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
      onSolved?.();
    });
    options.append(button);
  }
  return check;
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
    const check=createPracticeCard({topic:target.topic,question,answer,choices,reason,example}, {
      id, onMistake: id === 41 ? undefined : () => rememberReview(id,turn)
    });
    place.insertBefore(check,place.querySelector('.edu-finish-actions,#edu-continue') || null);
  }
  return {start,retry,success,review,odds};
}
