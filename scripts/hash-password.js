// Admin paroli uchun bcrypt hash yasaydi.
// Ishlatish:  npm run hash -- "sizning-parolingiz"
//
// Chiqqan qiymatni .env dagi ADMIN_PASSWORD_HASH ga qo'ying.

const bcrypt = require("bcryptjs");

const password = process.argv[2];

if (!password) {
  console.error('Parol berilmadi.\nNamuna:  npm run hash -- "MeningKuchliParolim123"');
  process.exit(1);
}

if (password.length < 8) {
  console.error("Parol juda qisqa — kamida 8 ta belgi bo'lsin.");
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 10);

console.log("\n.env fayliga quyidagini qo'ying:\n");
console.log(`ADMIN_PASSWORD_HASH="${hash}"\n`);
