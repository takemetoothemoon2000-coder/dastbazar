import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/custom-requests?sellerId=9   → درخواست‌های رسیده برای یه فروشنده (پنل فروشنده)
// GET /api/custom-requests?buyerId=5    → درخواست‌هایی که یه خریدار فرستاده
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const sellerId = searchParams.get("sellerId");
  const buyerId = searchParams.get("buyerId");

  if (!sellerId && !buyerId) {
    return NextResponse.json({ message: "sellerId یا buyerId لازمه" }, { status: 400 });
  }

  const requests = await prisma.customOrderRequest.findMany({
    where: sellerId ? { sellerId: Number(sellerId) } : { buyerId: Number(buyerId) },
    include: {
      product: { select: { id: true, name: true, image: true } },
      buyer: { select: { id: true, name: true, phone: true } },
    },
    orderBy: { id: "desc" },
  });

  return NextResponse.json({ requests });
}

// POST /api/custom-requests — خریدار یه درخواست سفارش اختصاصی برای یه محصول می‌فرسته
export async function POST(request) {
  const { productId, buyerId, message } = await request.json();
  if (!productId || !buyerId || !message) {
    return NextResponse.json({ message: "همه فیلدها الزامی است" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({ where: { id: Number(productId) } });
  if (!product) {
    return NextResponse.json({ message: "محصول پیدا نشد" }, { status: 404 });
  }
  if (!product.sellerId) {
    return NextResponse.json({ message: "این محصول فروشنده‌ی مشخصی نداره" }, { status: 400 });
  }
  if (product.sellerId === Number(buyerId)) {
    return NextResponse.json({ message: "نمی‌تونی برای محصول خودت درخواست بفرستی" }, { status: 400 });
  }

  const customRequest = await prisma.customOrderRequest.create({
    data: {
      message,
      productId: Number(productId),
      buyerId: Number(buyerId),
      sellerId: product.sellerId,
    },
  });

  return NextResponse.json({ request: customRequest }, { status: 201 });
}
