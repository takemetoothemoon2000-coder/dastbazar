import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/adminAuth";

export const STATUS_OPTIONS = ["در حال بررسی", "آماده‌سازی", "ارسال شد", "تحویل داده شد", "لغو شد"];

// PATCH /api/order-items/7 — فروشنده‌ی همون محصول یا ادمین می‌تونه وضعیتش رو عوض کنه
// body: { status, sellerId? } — sellerId از کلاینت trust می‌شه (مثل بقیه‌ی پروژه)
export async function PATCH(request, { params }) {
  const body = await request.json();
  const { status, sellerId } = body;
  const itemId = Number(params.id);

  if (!STATUS_OPTIONS.includes(status)) {
    return NextResponse.json({ message: "وضعیت نامعتبره" }, { status: 400 });
  }

  const item = await prisma.orderItem.findUnique({
    where: { id: itemId },
    include: { product: true },
  });
  if (!item) {
    return NextResponse.json({ message: "پیدا نشد" }, { status: 404 });
  }

  const admin = isAdminRequest(request);
  const isOwner = sellerId && item.product.sellerId === Number(sellerId);
  if (!admin && !isOwner) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 401 });
  }

  const updated = await prisma.orderItem.update({
    where: { id: itemId },
    data: { status },
  });

  return NextResponse.json({ item: updated });
}
