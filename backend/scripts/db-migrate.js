// Migratsiyalarni xavfsiz qo'llash uchun yordamchi skript.
//
// Muammo: agar bitta migratsiya bazada xatolik bilan tugasa, Prisma uni
// "failed" deb belgilaydi va keyingi barcha deploylar P3018 xatosi bilan
// to'xtaydi — fayl tuzatilgan bo'lsa ham. Buni qo'lda
// `prisma migrate resolve --rolled-back <nom>` bilan tozalash kerak.
//
// Shu skript o'sha ishni avtomatlashtiradi: `migrate deploy` P3018 bilan
// yiqilsa, xato migratsiya nomini logdan oladi, uni "rolled back" deb
// belgilaydi va deployni bir marta qayta uriadi.
//
// Diqqat: Prisma har bir migratsiyani tranzaksiyada bajaradi, shuning uchun
// yiqilgan migratsiya bazaga hech narsa yozmagan bo'ladi — uni qayta
// qo'llash xavfsiz. Agar baza baribir qisman o'zgargan bo'lsa, ikkinchi
// urinish ham xato beradi va skript to'xtaydi (hech narsa o'chirilmaydi).

import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const prismaCli = require.resolve("prisma/build/index.js");

function runPrisma(args, { capture = false } = {}) {
  const res = spawnSync(process.execPath, [prismaCli, ...args], {
    stdio: capture ? ["inherit", "pipe", "pipe"] : "inherit",
    env: process.env,
  });

  if (res.error) throw res.error;

  const stdout = capture ? res.stdout.toString() : "";
  const stderr = capture ? res.stderr.toString() : "";

  if (capture) {
    process.stdout.write(stdout);
    process.stderr.write(stderr);
  }

  return { code: res.status ?? 1, output: stdout + stderr };
}

// P3018 xabaridan yiqilgan migratsiya nomini ajratib olamiz
function failedMigrationName(output) {
  if (!output.includes("P3018")) return null;
  const match = output.match(/Migration name:\s*(\S+)/);
  return match ? match[1] : null;
}

function main() {
  console.log("> prisma migrate deploy");
  const first = runPrisma(["migrate", "deploy"], { capture: true });
  if (first.code === 0) return;

  const name = failedMigrationName(first.output);
  if (!name) {
    // P3018 emas — boshqa xato. O'zimiz tuzata olmaymiz.
    process.exit(first.code);
  }

  console.log(
    `\n! "${name}" migratsiyasi avvalgi deployda yiqilgan deb belgilangan.\n` +
      '! Uni "rolled back" deb tozalab, qaytadan qo\'llaymiz.\n'
  );

  const resolved = runPrisma(["migrate", "resolve", "--rolled-back", name]);
  if (resolved.code !== 0) process.exit(resolved.code);

  console.log("\n> prisma migrate deploy (qayta urinish)");
  const second = runPrisma(["migrate", "deploy"]);
  process.exit(second.code);
}

main();
