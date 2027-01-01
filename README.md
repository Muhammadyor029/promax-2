# ALIF VESNA KIDS

Özbek alifbosi (28 harf + ʼ: Ç, Ğ, Ö, Ş) asosidagi bolalar öyinlari, yorqin dizayn va 3D sfera.

## Run locally

```bash
npm install --legacy-peer-deps
npm run dev
```

## Check

```bash
npm run lint
npm run build
```

Build natijasi `dist/` papkada. Render uchun: build `npm install --legacy-peer-deps --no-audit --no-fund && npm run build`, publish `dist`.

## Joriy yangilanish

Katalogda 62 ta o‘yin bor. 59–62-IDli mashqlar 1–4-sinflarga ketma-ket taqsimlandi: Böğin poyezdi, Yomğir taqvimi, Kumuş panjara va Ehtimol xaltasi. Har biri uch bosqichdan va yakuniy bilim savolidan iborat.

Lokal Django katalogi 62 ta ID qaytaradi. API manzili sozlanmasa yoki javob bermasa, frontend ichki tartibni qo‘llaydi. O‘yin natijalari va yulduzlar brauzerda saqlanadi.

## Qirov bilan suhbat

Yo‘riqnomadagi Qirov haqiqiy VESNA katalogidan mavzu va sinfga mos o‘yinlarni topadi hamda qisqa o‘quv maslahatlarini beradi. Suhbat brauzer xotirasida turadi va sahifa yangilanganda tozalanadi. Render’dagi statik saytda katalog yordamchisi ishlaydi.

Ixtiyoriy lokal AI uchun [Ollama](https://docs.ollama.com/) xizmatini bulut rejimi o‘chirilgan holda ishga tushiring (`OLLAMA_NO_CLOUD=1`). Yuklangan model nomini, masalan `QIROV_MODEL=qwen2.5:0.5b`, loyihaning `.env.local` fayliga yozing. Saytni `npm run dev -- --host 127.0.0.1` orqali oching. Qirovga noaniq mavzu so‘ralganda lokal model uning mavzusini ajratadi. Javoblar va o‘yin kartalari VESNA katalogi hamda o‘quv maslahatlaridan olinadi. API faqat localhost ulanishini qabul qiladi va model ishlamasa, katalog yordamchisiga qaytadi.

Qirov kundalik suhbat, topishmoq, sodda hisob va boshlang‘ich savollarni ham qo‘llaydi. Z.ai yoqilgan muhitda model oldindan belgilangan kundalik mavzuga javob yoki o‘quv mavzusiga qo‘shimcha misol beradi. Ommaviy API’ga faqat shu mavzu kodi va sinf uzatiladi. Xabarning asl matni brauzerda qoladi. Bir mavzu va sinf bo‘yicha tayyor model javobi vaqtincha server xotirasida qayta ishlatiladi. Model band yoki mavjud bo‘lmasa, VESNA javobi darhol ko‘rinadi.

Mahalliy ulanish uchun `QIROV_ZAI_KEY` server o‘zgaruvchisini `.env.local` faylida sozlang. Render’da `node server/render-qirov.mjs` alohida API xizmatini ishga tushiradi. Kalit faqat shu xizmatning Environment Variables bo‘limiga kiritiladi. Statik saytning o‘zgaruvchilariga kalit kiritilmaydi.
