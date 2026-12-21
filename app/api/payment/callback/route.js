import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPayment, appUrl } from "@/lib/zarinpal";

export const dynamic = "force-dynamic";

// GET /api/payment/callback?Authority=...&Status=OK|NOK
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const authority = searchParams.get("Authority");
  const go = (path) => NextResponse.redirect(`${appUrl()}${path}`);
  const failed = () => go("/cart?payment=failed");

  const order = authority
    ? await prisma.order.findUnique({ where: { authority }, include: { items: true } })
    : null;
  if (!order) return failed();

  const success = () => go(`/order-success?orderId=${order.id}`);
  if (order.paymentStatus === "paid") return success();

  const markFailed = () =>
    prisma.order.updateMany({
      where: { id: order.id, paymentStatus: { not: "paid" } },
      data: { paymentStatus: "failed" },
    });

  if (searchParams.get("Status") !== "OK") {
    await markFailed();
    return failed();
  }

  let data;
  try {
    data = await verifyPayment({ amount: order.totalPrice, authority });
  } catch (err) {
    console.error("zarinpal verify error:", err);
    return failed();
  }
  if (![100, 101].includes(data.code)) {
    await markFailed();
    return failed();
  }

  // فقط اولین verify موفق سفارش رو paid می‌کنه و موجودی رو کم می‌کنه
  await prisma.$transaction(async (tx) => {
    const { count } = await tx.order.updateMany({
      where: { id: order.id, paymentStatus: { not: "paid" } },
      data: { paymentStatus: "paid", refId: String(data.ref_id ?? ""), paidAt: new Date() },
    });
    if (!count) return;
    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }
  });

  return success();
}
