import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/adminAuth";

// PATCH /api/users/5
// دو حالت:
//  ۱) مدیر: می‌تونه verified و role هر کاربری رو عوض کنه (هدر x-admin-token لازمه)
//  ۲) خودِ کاربر: می‌تونه فقط پروفایل خودش (name/phone/city/bio/avatar) رو عوض کنه —
//     با فرستادن selfId که باید دقیقاً همون id توی آدرس باشه (همون مدل امنیتی ساده‌ی بقیه‌ی پروژه)
export async function PATCH(request, { params }) {
  const body = await request.json();
  const admin = isAdminRequest(request);
  const data = {};

  if (admin) {
    if (typeof body.verified === "boolean") data.verified = body.verified;
    if (["BUYER", "SELLER", "ADMIN"].includes(body.role)) data.role = body.role;
  }

  const isSelf = body.selfId && Number(body.selfId) === Number(params.id);
  if (isSelf) {
    if (body.name) data.name = body.name;
    if (body.phone !== undefined) data.phone = body.phone;
    if (body.city !== undefined) data.city = body.city;
    if (body.bio !== undefined) data.bio = body.bio;
    if (body.avatar !== undefined) data.avatar = body.avatar;
    if (body.experience !== undefined) data.experience = body.experience;
  }

  if (!admin && !isSelf) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 401 });
  }

  const user = await prisma.user.update({
    where: { id: Number(params.id) },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      verified: true,
      phone: true,
      city: true,
      bio: true,
      avatar: true,
      experience: true,
    },
  });

  return NextResponse.json({ user });
}

// DELETE /api/users/5 — فقط مدیر؛ حذف کاربر
export async function DELETE(request, { params }) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 401 });
  }

  await prisma.user.delete({ where: { id: Number(params.id) } });
  return NextResponse.json({ message: "کاربر حذف شد" });
}
