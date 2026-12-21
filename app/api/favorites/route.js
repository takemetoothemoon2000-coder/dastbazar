import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/favorites?userId=5 — لیست محصولات نشان‌شده‌ی یه کاربر
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");
  if (!userId) {
    return NextResponse.json({ message: "userId لازمه" }, { status: 400 });
  }

  const favorites = await prisma.favorite.findMany({
    where: { userId: Number(userId) },
    include: { product: { include: { seller: { select: { name: true } } } } },
    orderBy: { id: "desc" },
  });

  return NextResponse.json({
    favorites,
    productIds: favorites.map((f) => f.productId),
  });
}

// POST /api/favorites — نشان کردن یه محصول
export async function POST(request) {
  const { userId, productId } = await request.json();
  if (!userId || !productId) {
    return NextResponse.json({ message: "userId و productId لازمه" }, { status: 400 });
  }

  // اگه قبلاً نشان شده بود، دوباره خطا نده (idempotent)
  const favorite = await prisma.favorite.upsert({
    where: { userId_productId: { userId: Number(userId), productId: Number(productId) } },
    create: { userId: Number(userId), productId: Number(productId) },
    update: {},
  });

  return NextResponse.json({ favorite }, { status: 201 });
}

// DELETE /api/favorites?userId=5&productId=9 — برداشتن نشان
export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");
  const productId = searchParams.get("productId");
  if (!userId || !productId) {
    return NextResponse.json({ message: "userId و productId لازمه" }, { status: 400 });
  }

  await prisma.favorite
    .delete({
      where: { userId_productId: { userId: Number(userId), productId: Number(productId) } },
    })
    .catch(() => null); // اگه از قبل نبود، خطا مهم نیست

  return NextResponse.json({ message: "برداشته شد" });
}
