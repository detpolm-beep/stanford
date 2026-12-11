# Stanford School & Eco School

Node.js server (`server.js`) barcha sahifalarni (`index.html`, `admin.html`, `quiz.html`, `eco.html`) bitta backend va umumiy ma'lumotlar bazasi (`data/db.json`) orqali birlashtiradi.

## Lokal ishga tushirish

```bash
npm start
```

Brauzerda ochish: `http://localhost:3000`
- Asosiy sayt: `/`
- Admin panel: `/admin`
- Online Quiz: `/quiz`
- Eco School: `/eco`

## Railway ga joylash (Deploy)

1. Loyihani GitHub repositoriyasiga yuklang (`git init`, `git add .`, `git commit -m "Initial"`, `git push`).
2. [Railway](https://railway.com) da **New Project → Deploy from GitHub repo** ni tanlang.
3. Railway `package.json` va `railway.json` orqali `node server.js` ni avtomatik ishga tushiradi.
4. **(Tavsiya etiladi)** Railway service **Variables** bo'limida o'zgaruvchilarni kiriting:
   - `ADMIN_LOGIN` (masalan: `admin`)
   - `ADMIN_PASS` (kuchli parol qo'ying)
   - `DATA_DIR=/data` (agar ma'lumotlar deploylar orasida o'chib ketmasligi uchun **Volume** ulasangiz, mount path ni `/data` qiling)
5. **Settings → Networking → Generate Domain** tugmasi orqali sayt manzilini oling.
