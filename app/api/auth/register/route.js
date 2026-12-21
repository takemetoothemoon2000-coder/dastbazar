import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

// POST /api/auth/register
export async function POST(request) {
  const { name, email, password, role } = await request.json();

  if (!name || !email || !password) {
    return NextResponse.json({ message: "همه فیلدها الزامی است" }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ message: "رمز عبور باید حداقل ۶ کاراکتر باشد" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ message: "این ایمیل قبلاً ثبت‌نام کرده است" }, { status: 409 });
  }

  // پسورد هیچ‌وقت به‌صورت متن ساده ذخیره نمی‌شه — با bcrypt هش می‌شه
  const hashedPassword = await bcrypt.hash(password, 10);

  // role فقط می‌تونه BUYER یا SELLER باشه؛ ADMIN از مسیر جدای /admin/login میاد تو، نه از اینجا
  const finalRole = role === "SELLER" ? "SELLER" : "BUYER";

  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword, role: finalRole },
  });

  const token = Buffer.from(`${user.email}:${Date.now()}`).toString("base64");

  return NextResponse.json(
    { token, user: { id: user.id, name: user.name, email: user.email, role: user.role, verified: user.verified } },
    { status: 201 }
  );
}
