# Jamo Reyting Tizimi — Real vaqtli (Online) versiya

Bu tizim endi **serverga ulanadi** — kim qayerda (telefon, kompyuter, TV/monitor) ochsa ham,
biror hodim o'z natijasini saqlagan zahoti, **hammada bir vaqtda** yangilanadi. Internet
bo'lmasa ham lokal saqlash (localStorage) ishlaydi, server bilan qayta ulanganda avtomatik
sinxron bo'ladi.

## Nima o'zgardi

- ❌ Jadvaldagi **"Jami"** ustuni butunlay olib tashlandi.
- ✅ Har bir jamo (Yoshlar / Liderlar) uchun yuqorida: **umumiy konversiya %**,
  **Tojik 🇹🇯** va **Qirg'iz 🇰🇬** buyurtmalar soni alohida, kichkina belgi (badge) ko'rinishida chiqadi.
- ✅ **Real vaqtli sinxronizatsiya**: TV ekranidagi (`Ekran` bo'limi) raqamlar hech kim
  sahifani yangilamasa ham, boshqa birov ma'lumot kiritishi bilan darhol o'zgaradi.
- ✅ Yangi animatsiyalar: raqam o'zgarganda porlash (flash) effekti, jamo statistikasi
  paydo bo'lishida yumshoq animatsiya, va navigatsiya ostida **"Onlayn / Aloqa uzildi"**
  degan yashil-qizil yonib turuvchi indikator.
- ✅ Barcha eski funksiyalar saqlanib qoldi: login tizimi, admin panel, Telegram bot xabarnoma.

## Fayllar tuzilishi

```
jamoa-reyting/
├── server.js         <- Node.js server (real vaqtli sinxron + saqlash + login tekshiruv)
├── package.json       <- Server kutubxonalari ro'yxati
├── .gitignore         <- state.json va node_modules git'ga qo'shilmaydi
├── state.json         <- (avtomatik yaratiladi) barcha ma'lumotlar shu yerda saqlanadi
└── public/
    ├── index.html     <- Sahifa tuzilishi
    ├── core.css       <- Ekran va login uslublari
    ├── panels.css     <- Dashboard va admin uslublari
    ├── app-sync.js    <- Server bilan aloqa va ekran hisoblari
    ├── app-teams.js   <- Login va hodim kartalari
    └── app-admin.js   <- Admin panel va animatsiya
```

## 1-qadam — Visual Studio Code'da ochish

1. Repozitoriyni kompyuterga klon qiling (yoki ZIP qilib yuklab oling).
2. VS Code'da papkani oching (`File → Open Folder`).
3. VS Code ichidagi terminalni oching (`Terminal → New Terminal`).

## 2-qadam — Kerakli kutubxonalarni o'rnatish

Terminalda (kompyuteringizda **Node.js** o'rnatilgan bo'lishi kerak — https://nodejs.org
dan yuklab olinadi, 18-versiyadan yuqori tavsiya etiladi):

```bash
npm install
```

## 3-qadam — Serverni lokal ishga tushirish (o'z kompyuteringizda sinash uchun)

```bash
npm start
```

Terminalda shunday yozuv chiqadi:

```
Jamo Reyting Tizimi serveri ishga tushdi!
Manzil: http://localhost:3000
```

Brauzerda `http://localhost:3000` manzilini oching — dashboard ochiladi. Bir nechta
brauzer oynasi yoki bir nechta qurilmada (agar bir xil Wi-Fi tarmog'ida bo'lsa,
`http://KOMPYUTER_IP:3000` orqali) oching — biror joyda saqlangan o'zgarish hammasida
bir zumda ko'rinishini tekshiring.

> Lokal tarmoqdagi IP manzilingizni bilish uchun: Windows'da `ipconfig`,
> Mac/Linux'da `ifconfig` yoki `ip addr` buyrug'ini ishlating.

## 4-qadam — Internetga chiqarish (hamma joydan kirish uchun)

Eng oson va bepul yo'l — **Render.com**:

1. https://render.com saytida ro'yxatdan o'ting (GitHub akkaunt bilan kirsa qulay).
2. `jamoa-reyting` repozitoriyini GitHub'ga yuklang (push qiling).
3. Render'da **New → Web Service** tugmasini bosing, GitHub repongizni tanlang.
4. Sozlamalar:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment:** Node
5. "Create Web Service" tugmasini bosing — bir necha daqiqada sizga
   `https://sizning-nomingiz.onrender.com` ko'rinishidagi doimiy internet manzil beriladi.
6. Shu manzilni barcha hodimlarga, jamo boshliqlariga va TV ulanadigan qurilmaga bering —
   hammasi bitta serverga ulanib, real vaqtda sinxron ishlaydi.

*(Muqobil variantlar: Railway.app, Fly.io yoki o'z VPS serveringizda `pm2` yordamida
doimiy ishga tushirish — barchasi xuddi shu `npm install && npm start` mantig'ida ishlaydi.)*

> ⚠️ Eslatma: Render'ning bepul tarifida server bir muncha vaqt ishlatilmasa "uxlab qoladi"
> va birinchi kirishda 20-30 soniya sekinroq ochiladi. Doimiy tez ishlashi uchun pullik
> tarifga o'tish yoki boshqa hosting tanlash mumkin.
> Render'ning bepul tarifida fayl tizimi vaqtinchalik bo'ladi: server qayta ishga tushganda
> `state.json` o'qilmasligi mumkin. Doimiy saqlash uchun pullik disk yoki tashqi baza kerak.

## Kirish (login) kodlari

Standart login/parollar (birinchi marta ishga tushganda shu kodlar ishlaydi,
keyin Admin panelidan o'zgartirishingiz mumkin):

| Panel | Login | Parol |
|---|---|---|
| 🔴 Yoshlar | `yoshlar` | `777898813` |
| 🔵 Liderlar | `liderlar` | `889917747` |
| ⚙️ Admin | `AHMADALI8813` | `00000000` |

**Muhim:** Ishga tushirgandan so'ng, Admin panelga kirib, "Parollar" bo'limidan
ushbu kodlarni albatta o'zingizga xos, xavfsizroq kodlarga almashtiring.

## Xavfsizlik

- Login va parollar endi brauzer kodida emas. Ular serverda tekshiriladi va
  `state.json` faylida xesh (hash) ko'rinishida saqlanadi.
- Har bir panel serverdan vaqtinchalik kalit (token) oladi. Yoshlar va Liderlar
  faqat o'z jamoasining raqamlarini o'zgartira oladi. Sozlamalarni faqat Admin
  o'zgartiradi. Kalit 12 soatdan keyin kuchini yo'qotadi; server qayta ishga
  tushsa, qaytadan login qilish kerak.
- Ismlar sahifada xavfsiz matn sifatida chiqariladi (HTML kod sifatida emas).
- Telegram bot tokeni serverda saqlanadi va brauzerga yuborilmaydi. Hisobot
  xabarlarini ham server yuboradi. Admin panelda token qayta ko'rsatilmaydi:
  o'zgartirish uchun yangi token kiriting.
- `state.json` fayli git'ga qo'shilmaydi (`.gitignore` ichida).

## Qanday ishlaydi (real vaqtli sinxron haqida qisqacha)

- Har bir foydalanuvchi brauzeri serverga **Socket.IO** orqali ulanadi.
- Kimdir "Saqlash" tugmasini bossa, o'zgarish serverga yuboriladi, server uni
  `state.json` fayliga yozadi va **barcha boshqa ulangan foydalanuvchilarga** shu zahoti
  jo'natadi (bir necha millisekundda).
- "Ekran" bo'limi (TV uchun) doim avtomatik yangilanadi.
- Agar kimdir o'z panelida (Yoshlar/Liderlar kartalarida) hozir raqam yozayotgan bo'lsa,
  boshqa birovning yangilanishi uning yozuvini bekor qilib yubormaydi — u kartalar
  faqat bo'sh turgan vaqtda yangilanadi.
- Internet/server vaqtincha o'chsa, sahifa lokal xotirada (localStorage) ishlashda
  davom etadi, qayta ulanganda avtomatik sinxronlashadi.
