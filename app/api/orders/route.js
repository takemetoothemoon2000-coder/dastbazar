import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/adminAuth";

// GET /api/orders             → فقط مدیر: همه‌ی سفارش‌ها (برای پنل مدیریتی)
// GET /api/orders?userId=5    → سفارش‌های همون کاربر (برای صفحه‌ی «سفارش‌های من»)
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  if (userId) {
    const orders = await prisma.order.findMany({
      where: { userId: Number(userId), paymentStatus: "paid" },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ orders });
  }

  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    include: { items: { include: { product: true } }, user: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ orders });
}
