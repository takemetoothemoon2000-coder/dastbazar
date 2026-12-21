import { PrismaClient } from "@prisma/client";

// این الگو (singleton) لازمه چون توی حالت dev نکست، فایل‌ها هر بار reload می‌شن
// و بدون این ترفند، هر بار یک اتصال جدید به دیتابیس باز می‌شه.
const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ["error", "warn"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
