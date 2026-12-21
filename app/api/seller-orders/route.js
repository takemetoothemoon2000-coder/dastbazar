import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/seller-orders?sellerId=5
// یه سفارش ممکنه چند تا محصول از چند فروشنده‌ی مختلف داشته باشه، برای همین
// به‌جای برگردوندن کل سفارش، فقط همون آیتم‌هایی که محصولشون مال این فروشنده‌ست برمی‌گردونیم.
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const sellerId = searchParams.get("sellerId");

  if (!sellerId) {
    return NextResponse.json({ message: "sellerId لازمه" }, { status: 400 });
  }

  const items = await prisma.orderItem.findMany({
    where: { product: { sellerId: Number(sellerId) }, order: { paymentStatus: "paid" } },
    include: {
      product: { select: { id: true, name: true, image: true } },
      order: { select: { id: true, status: true, createdAt: true, user: { select: { name: true, phone: true } } } },
    },
    orderBy: { id: "desc" },
  });

  return NextResponse.json({ items });
}
