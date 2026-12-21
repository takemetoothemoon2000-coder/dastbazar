import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/reviews?targetId=5   → همه‌ی نظرات یه فروشنده (برای پروفایل عمومی فروشنده)
// GET /api/reviews?productId=9  → فقط نظرات همون یه محصول (برای صفحه‌ی خود محصول)
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const targetId = searchParams.get("targetId");
  const productId = searchParams.get("productId");

  if (!targetId && !productId) {
    return NextResponse.json({ message: "targetId یا productId لازمه" }, { status: 400 });
  }

  const where = {};
  if (targetId) where.targetId = Number(targetId);
  if (productId) where.productId = Number(productId);

  const reviews = await prisma.review.findMany({
    where,
    include: {
      author: { select: { id: true, name: true, avatar: true } },
      product: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const avgRating =
    reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

  return NextResponse.json({ reviews, avgRating, count: reviews.length });
}

// POST /api/reviews — ثبت نظر جدید روی یه محصول مشخص
// نکته‌ی امنیتی مثل بقیه‌ی پروژه: authorId از کلاینت فرستاده می‌شه (از localStorage کاربر لاگین‌کرده)،
// یه سیستم واقعی باید این هویت رو از یه سشن/JWT معتبر سمت سرور بخونه.
// targetId (فروشنده) اینجا از خود محصول خونده می‌شه، نه از ورودی کلاینت — تا کسی نتونه
// نظر یه محصول رو به یه فروشنده‌ی دیگه نسبت بده.
export async function POST(request) {
  const body = await request.json();
  const { rating, comment, authorId, productId } = body;

  if (!rating || !comment || !authorId || !productId) {
    return NextResponse.json({ message: "همه فیلدها الزامی است" }, { status: 400 });
  }
  if (rating < 1 || rating > 5) {
    return NextResponse.json({ message: "امتیاز باید بین ۱ تا ۵ باشه" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({ where: { id: Number(productId) } });
  if (!product) {
    return NextResponse.json({ message: "محصول پیدا نشد" }, { status: 404 });
  }
  if (!product.sellerId) {
    return NextResponse.json({ message: "این محصول فروشنده‌ی مشخصی نداره" }, { status: 400 });
  }
  if (product.sellerId === Number(authorId)) {
    return NextResponse.json({ message: "نمی‌تونی روی محصول خودت نظر بدی" }, { status: 400 });
  }

  // فقط کسی که واقعاً این محصول رو خریده (یه OrderItem از این محصول، توی یه سفارش مال خودش داره)
  // می‌تونه نظر بده.
  const hasPurchased = await prisma.orderItem.findFirst({
    where: {
      productId: Number(productId),
      order: { userId: Number(authorId), paymentStatus: "paid" },
    },
  });
  if (!hasPurchased) {
    return NextResponse.json(
      { message: "فقط کسایی که این محصول رو خریدن می‌تونن نظر بدن" },
      { status: 403 }
    );
  }

  // هر خریدار فقط یه نظر برای هر محصول
  const existing = await prisma.review.findFirst({
    where: { productId: Number(productId), authorId: Number(authorId) },
  });
  if (existing) {
    return NextResponse.json({ message: "قبلاً برای این محصول نظر ثبت کردی" }, { status: 409 });
  }

  const review = await prisma.review.create({
    data: {
      rating: Number(rating),
      comment,
      authorId: Number(authorId),
      targetId: product.sellerId,
      productId: Number(productId),
    },
    include: { author: { select: { id: true, name: true, avatar: true } } },
  });

  return NextResponse.json({ review }, { status: 201 });
}
