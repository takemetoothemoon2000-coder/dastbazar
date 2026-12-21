import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

// GET /api/products?category=...&city=...&sellerId=...&freeShipping=true
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const city = searchParams.get("city");
  const sellerId = searchParams.get("sellerId");
  const freeShipping = searchParams.get("freeShipping");

  const where = {};
  if (category) where.category = category;
  if (city) where.city = city;
  if (sellerId) where.sellerId = Number(sellerId);
  if (freeShipping === "true") where.freeShipping = true;

  const products = await prisma.product.findMany({
    where: Object.keys(where).length ? where : undefined,
    include: { seller: { select: { id: true, name: true, verified: true, avatar: true } } },
    orderBy: { id: "desc" },
  });

  return NextResponse.json({ products });
}

// POST /api/products
// دو حالت داره:
//  ۱) مدیر از پنل ادمین می‌سازه → هدر x-admin-token لازمه، sellerId خالی می‌مونه
//  ۲) یه فروشنده از پنل خودش می‌سازه → توی body یه sellerId می‌فرسته (همون userId که توی localStorage داره)
// نکته‌ی امنیتی: مثل بقیه‌ی پروژه، اینجا هم sellerId از سمت کلاینت trust می‌شه، چون
// سیستم لاگین این پروژه (برای سادگی، مناسب سطح پروژه دانشگاهی) توکن واقعی/سشن سمت سرور نداره.
// توی پروژه‌ی واقعی اینجا باید هویت کاربر از یه JWT معتبر خونده بشه، نه از خود body.
export async function POST(request) {
  const body = await request.json();
  const { name, description, price, negotiable, discountPrice, image, images, category, city, stock, freeShipping, sellerId } = body;

  const admin = isAdminRequest(request);
  if (!admin && !sellerId) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 401 });
  }

  if (!name || !description || !price || !image || !category || !city) {
    return NextResponse.json({ message: "همه فیلدهای اجباری را پر کنید" }, { status: 400 });
  }

  const product = await prisma.product.create({
    data: {
      name,
      description,
      price: Number(price),
      negotiable: Boolean(negotiable),
      discountPrice: discountPrice ? Number(discountPrice) : null,
      image,
      images: images || null,
      category,
      city,
      stock: stock === "" || stock === null || stock === undefined ? null : Number(stock),
      freeShipping: Boolean(freeShipping),
      sellerId: admin ? null : Number(sellerId),
    },
  });

  return NextResponse.json({ product }, { status: 201 });
}
