import { NextResponse } from "next/server";
import { getAdminToken } from "@/lib/adminAuth";

export async function POST(request) {
  const { email, password } = await request.json();

  if (email !== process.env.ADMIN_EMAIL || password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ message: "ایمیل یا رمز عبور مدیر اشتباه است" }, { status: 401 });
  }

  return NextResponse.json({ token: getAdminToken() });
}
