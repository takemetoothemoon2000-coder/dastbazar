import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(request) {
  const { email, password } = await request.json();

  if (!email || !password) {
    return NextResponse.json({ message: "ایمیل و رمز عبور الزامی است" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json({ message: "ایمیل یا رمز عبور اشتباه است" }, { status: 401 });
  }

  const passwordMatches = await bcrypt.compare(password, user.password);
  if (!passwordMatches) {
    return NextResponse.json({ message: "ایمیل یا رمز عبور اشتباه است" }, { status: 401 });
  }

  // توکن ساختگی؛ توی پروژه واقعی اینجا باید JWT واقعی صادر بشه.
  const token = Buffer.from(`${user.email}:${Date.now()}`).toString("base64");

  return NextResponse.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, verified: user.verified },
  });
}
