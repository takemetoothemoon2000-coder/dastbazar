import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const STATUS_OPTIONS = ["در انتظار پاسخ", "پاسخ داده شد", "رد شد"];

// PATCH /api/custom-requests/7 — فقط فروشنده‌ی خودِ درخواست می‌تونه وضعیتش رو عوض کنه
// body: { status, sellerId } — sellerId از کلاینت trust می‌شه (مثل بقیه‌ی پروژه)
export async function PATCH(request, { params }) {
  const { status, sellerId } = await request.json();
  if (!STATUS_OPTIONS.includes(status)) {
    return NextResponse.json({ message: "وضعیت نامعتبره" }, { status: 400 });
  }

  const reqItem = await prisma.customOrderRequest.findUnique({ where: { id: Number(params.id) } });
  if (!reqItem) {
    return NextResponse.json({ message: "پیدا نشد" }, { status: 404 });
  }
  if (!sellerId || reqItem.sellerId !== Number(sellerId)) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 401 });
  }

  const updated = await prisma.customOrderRequest.update({
    where: { id: Number(params.id) },
    data: { status },
  });

  return NextResponse.json({ request: updated });
}
