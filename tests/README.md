# VESNA Kids o‘yinlari sinovi

## 2026-12-29 tekshiruvi

41 o‘yin × 8 to‘plam = 328 muvaffaqiyatli o‘tish. Har bir to‘plamda qo‘shimcha ravishda tez qayta boshlash, o‘yin almashtirish, ikki o‘yinchining g‘alaba va durang holatlari, tez duel va saqlangan natijani qayta o‘qish tekshirildi. TypeScript tekshiruvi va Vite orqali yig‘ish muvaffaqiyatli yakunlandi.

| Maydon kengligi (px) | Tasodifiy tanlovning boshlang‘ich qiymati | O‘tgan o‘yinlar |
| ---: | ---: | ---: |
| 300 | 47 | 41/41 |
| 340 | 8 | 41/41 |
| 1080 | 120 | 41/41 |
| 300 | 800 | 41/41 |
| 650 | 625 | 41/41 |
| 310 | 2031 | 41/41 |
| 360 | 321 | 41/41 |
| 720 | 552 | 41/41 |

720 px maydon uchun ekran balandligi 375 px qilib berildi. Qolgan sinovlarda balandlik 500 px dan tor maydonlarda 640 px, kengroqlarida 900 px.

## Qayta ishga tushirish

Loyiha ildizida Node.js 24 bilan sinalgan. Asosiy loyiha paketlari o‘rnatilgan bo‘lishi kerak. Test paketlari faqat `tests` jildida turadi.

```powershell
npm.cmd ci --prefix tests
npm.cmd test --prefix tests
```

Sakkiz to‘plamni takrorlash uchun loyiha ildizida quyidagi PowerShell buyruqlarini bajaring.

```powershell
$original = $env:WIDTH, $env:SEED, $env:HEIGHT
try {
  $env:HEIGHT = $null
  foreach ($pair in @('300,47','340,8','1080,120','300,800','650,625','310,2031','360,321','720,552')) {
    $env:WIDTH, $env:SEED = $pair.Split(',')
    if ($env:WIDTH -eq '720') { $env:HEIGHT = '375' }
    npm.cmd test --prefix tests
    if ($LASTEXITCODE -ne 0) { throw "Xatolik $pair" }
  }
} finally {
  $env:WIDTH, $env:SEED, $env:HEIGHT = $original
}
```

## Qamrov

Sinov ilovaning o‘z o‘yin kodini `linkedom` va `@napi-rs/canvas` yordamida ishga tushiradi. Bosish, chizish, javoblar, maslahat, bosqichlar, yulduzlar, qayta boshlash, yopish va qolib ketgan taymerlar tekshiriladi. Ism g‘ildiragi o‘yinlar soni va yulduzlarni oshirmasligi kerak.

Vaqt va animatsiya sinov tomonidan boshqariladi. Saqlash xotirada alohida bajariladi. Modul qayta yuklanib, avvalgi natija o‘qiladi. Haqiqiy brauzerning CSS joylashuvi, barmoq bilan boshqarish va sahifa yangilanganda natijaning saqlanishi alohida vizual tekshiruv talab qiladi.

Bitta o‘yinni alohida ko‘rish uchun `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 4319 --strictPort` orqali lokal serverni ishga tushiring va [sinov sahifasini](http://127.0.0.1:4319/tests/games.html) oching. Sahifada kun va tun rejimlari bor. Sinov sahifasi tayyor sayt tarkibiga kirmaydi.

| № | O‘yin | Tekshirilgan asosiy holat |
| ---: | --- | --- |
| 1 | Şer va Şar | Uch bosqichda Ş qatnashgan 9 kartani tanlash va takroriy bosish |
| 2 | Harf Yozib Kör | Harf izini to‘ldirish, tozalash, mukofotni takrorlamasdan qayta chizish |
| 3 | Ördak va Öt | Harakatdagi o‘rdaklardan Ö borini topish |
| 4 | Ğoz va Toğ | Fonar bilan izlash, surish va bosishni farqlash, Ğ ni tanlash |
| 5 | Yangi Alifbo | Jadvalda noto‘g‘ri harfdan keyin so‘ralgan belgini topish |
| 6 | Unli Ksilofon | Rasmdagi so‘z uchun tushib qolgan unlini tanlash |
| 7 | Harf Ovçisi | So‘zga mos belgili sharni topish |
| 8 | Rasmli Sözlar | Harfni qaytarish, xato tartibdan keyin qisqa so‘zni yig‘ish |
| 9 | Söz Ustasi | Harflar tartibini to‘g‘rilash va murakkab so‘zni yig‘ish |
| 10 | Olma Sanaş | Savatni bo‘sh tekshirish, so‘ralgan miqdorda olma qo‘shish |
| 11 | Yulduzlar 11–20 | O‘nta yulduzga yetishmayotgan miqdorni qo‘shish |
| 12 | Qurbaqa Yöli | Bir qadamli ketma-ketlik, xato qadam va 15 to‘g‘ri sakrash |
| 13 | Sakraş Poyezdi | Vagonlar orasidagi sonlar farqi va bo‘sh vagonni to‘ldirish |
| 14 | Katta va Kiçik | Ikki sonni taqqoslash, belgini tanlash va qayta urinish |
| 15 | Şer Ziyofati | Barcha olmalar berilgach javoblar ochilishi va yig‘indini topish |
| 16 | Önlikdan Ötiş | O‘nlikdan o‘tib qo‘shish va pufaklar sonini tekshirish |
| 17 | Raketa Qöşiş | Yig‘indi yozilgan nishonga ikki marta bosib ko‘rish |
| 18 | Önlik Tarozisi | Sonni 10 ga to‘ldiruvchi qiymatni topish |
| 19 | Yorib Ayiriş | Kerakli pufaklarni yorish va qoldiqni hisoblash |
| 20 | Katta Ayiriş | 20 ichida ayirish, pufaklar maydondan chiqmasligi |
| 21 | Hisob Raketasi | Amal belgisiga qarab kerakli nishonni urish |
| 22 | Tört Yangi Harf | Eski yozuvdagi so‘zga mos yangi belgini tanlash |
| 23 | Juftini Top | Mos kelmagan kartalar yopilishi va to‘rtta juftni topish |
| 24 | Katta Bellaşuv | Tasodifiy o‘yinni ochish va natijani bir marta yozish |
| 25 | Şakllar Dunyosi | Chizilgan shaklning egri chiziqlari va burchaklariga mos javob |
| 26 | Mantiqiy Zanjir | Ketma-ketlikni davom ettirish va bo‘sh katak to‘lishi |
| 27 | Ranglar Sehrgarligi | Bo‘yoqlarni aralashtirish, natija nomi va fonning chiqishi |
| 28 | Böğin Çapagi | So‘zdagi unlilar soniga ko‘ra bo‘g‘inlarni sanash |
| 29 | Tovuş Ajratiş | A, E, I, O, U, Ö bo‘yicha ajratish va tutuqni savolga qo‘shmaslik |
| 30 | Zid Sözlar | Zid ma’noli so‘zni tanlash |
| 31 | Soat Vaqti | Ikkala mil yo‘nalishidan vaqtni hisoblab topish |
| 32 | Çoynak va Çana | Ç qatnashgan rasmlarni ajratish va qayta bosish |
| 33 | Örmon Fonari | Fonar bilan Ö harfli so‘zlarni ajratish |
| 34 | Beşlik Sakraş | Besh qadamli ketma-ketlikda 15 to‘g‘ri sakrash |
| 35 | Tutuq ʼ Ustasi | So‘zdagi tushib qolgan tutuq belgisini topish |
| 36 | Maktab Sumkasi | Maktabga oid so‘zlarni harflardan tiklash |
| 37 | Tez Hisob 10 | 10 ichida misolni yechish va variantlar chegarasi |
| 38 | Alifbo Xotira | Harf va rasm kartalari bilan to‘rtta juft topish |
| 39 | Boş Harfni Top | So‘zning birinchi harfini tanlash |
| 40 | Katta Sayohat | Uch bekatni tugatish va umumiy yulduzlarni hisoblash |
| 41 | Gildirak Tanlovi | Takroriy ismlar, 16 ism chegarasi, 12 aylanishda ko‘rsatkich va natijaning mosligi, yulduz bermasligi |
