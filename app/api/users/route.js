import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/adminAuth";

// GET /api/users — فقط مدیر؛ لیست همه‌ی کاربرها برای پنل مدیریتی
export async function GET(request) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 401 });
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      city: true,
      verified: true,
      createdAt: true,
      _count: { select: { products: true, orders: true } },
    },
    orderBy: { id: "desc" },
  });

  return NextResponse.json({ users });
}
