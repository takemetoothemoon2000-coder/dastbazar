import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/adminAuth";

// GET /api/products/3
export async function GET(request, { params }) {
  const product = await prisma.product.findUnique({
    where: { id: Number(params.id) },
    include: { seller: { select: { id: true, name: true, verified: true, avatar: true, phone: true, city: true, bio: true } } },
  });

  if (!product) {
    return NextResponse.json({ message: "محصول پیدا نشد" }, { status: 404 });
  }

  return NextResponse.json({ product });
}

// یه درخواست یا از طرف ادمینه (هدر x-admin-token درسته)، یا از طرف همون فروشنده‌ای
// که آگهی مال خودشه (sellerId توی body همون sellerId محصوله).
// همون محدودیت امنیتی که بالا توضیح داده شد اینجا هم هست: sellerId از کلاینت trust می‌شه.
async function canEdit(request, productId, bodySellerId) {
  if (isAdminRequest(request)) return true;
  if (!bodySellerId) return false;
  const product = await prisma.product.findUnique({ where: { id: productId } });
  return product && product.sellerId === Number(bodySellerId);
}

// PUT /api/products/3 — مدیر یا فروشنده‌ی خودِ آگهی
export async function PUT(request, { params }) {
  const body = await request.json();
  const { name, description, price, negotiable, discountPrice, image, images, category, city, stock, freeShipping, sellerId } = body;
  const productId = Number(params.id);

  if (!(await canEdit(request, productId, sellerId))) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 401 });
  }

  const product = await prisma.product.update({
    where: { id: productId },
    data: {
      name,
      description,
      price: Number(price),
      negotiable: Boolean(negotiable),
      discountPrice: discountPrice ? Number(discountPrice) : null,
      image,
      images: images || null,
      category,
      city: city || undefined,
      stock: stock === "" || stock === null || stock === undefined ? null : Number(stock),
      freeShipping: Boolean(freeShipping),
    },
  });

  return NextResponse.json({ product });
}

// DELETE /api/products/3 — مدیر یا فروشنده‌ی خودِ آگهی
// چون DELETE معمولاً بدنه نداره، sellerId رو از querystring می‌گیریم: /api/products/3?sellerId=5
export async function DELETE(request, { params }) {
  const { searchParams } = new URL(request.url);
  const sellerId = searchParams.get("sellerId");
  const productId = Number(params.id);

  if (!(await canEdit(request, productId, sellerId))) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 401 });
  }

  await prisma.product.delete({ where: { id: productId } });
  return NextResponse.json({ message: "محصول حذف شد" });
}
