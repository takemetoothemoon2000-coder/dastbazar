// ساخت روی Vercel: migrate و seed با آدرس مستقیم (بدون pooler)، بعد build
import { execSync } from "node:child_process";

const run = (cmd, env = {}) =>
  execSync(cmd, { stdio: "inherit", env: { ...process.env, ...env } });

const direct =
  process.env.DATABASE_URL_UNPOOLED ||
  process.env.POSTGRES_URL_NON_POOLING ||
  process.env.DIRECT_URL ||
  process.env.DATABASE_URL;

if (!process.env.DATABASE_URL && !direct) {
  throw new Error("DATABASE_URL تنظیم نشده. اول دیتابیس Postgres رو به پروژه وصل کنید.");
}

run("npx prisma generate");
run("npx prisma migrate deploy", { DATABASE_URL: direct });
run("npx prisma db seed", { DATABASE_URL: direct }); // فقط روی دیتابیس خالی چیزی اضافه می‌کنه
run("npx next build");
