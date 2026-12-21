import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/adminAuth";

const VALID_STATUSES = ["در حال بررسی", "پردازش شده", "ارسال شده", "لغو شده"];

// PUT /api/orders/5 — فقط مدیر (تغییر وضعیت سفارش)
export async function PUT(request, { params }) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 401 });
  }

  const { status } = await request.json();
  if (!VALID_STATUSES.includes(status)) {
    return NextResponse.json({ message: "وضعیت نامعتبر است" }, { status: 400 });
  }

  const order = await prisma.order.update({
    where: { id: Number(params.id) },
    data: { status },
  });

  return NextResponse.json({ order });
}
