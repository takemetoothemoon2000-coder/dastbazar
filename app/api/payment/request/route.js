import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requestPayment, startPayUrl, appUrl } from "@/lib/zarinpal";

// POST /api/payment/request — ثبت سفارش (مهمان یا کاربر) و شروع پرداخت
// body: { items: [{ id, quantity }], userId?: number }
export async function POST(request) {
  const body = await request.json();
  const items = body?.items;
  let userId = Number(body?.userId) || null;
  // اگه کاربر ذخیره‌شده توی مرورگر دیگه توی دیتابیس نباشه، خرید به‌صورت مهمان ثبت می‌شه
  if (userId && !(await prisma.user.findUnique({ where: { id: userId } }))) userId = null;

  if (!process.env.ZARINPAL_MERCHANT_ID || !appUrl()) {
    return NextResponse.json({ message: "تنظیمات درگاه پرداخت کامل نیست" }, { status: 500 });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ message: "سبد خرید خالی است" }, { status: 400 });
  }

  // تعداد هر آیتم باید عدد صحیح و مثبت باشه (وگرنه مثلاً quantity: -5 موجودی انبار رو زیاد می‌کرد)
  const invalid = items.some(
    (i) => !Number.isInteger(Number(i.id)) || !Number.isInteger(i.quantity) || i.quantity < 1
  );
  if (invalid) {
    return NextResponse.json({ message: "اطلاعات سبد خرید نامعتبر است" }, { status: 400 });
  }

  try {
    // همه‌ی این مراحل توی یک تراکنش (transaction) انجام می‌شن:
    // یا همه با موفقیت ثبت می‌شن، یا (اگه موجودی کافی نبود) هیچ‌کدوم ثبت نمی‌شن.
    const order = await prisma.$transaction(async (tx) => {
      let totalPrice = 0;
      const orderItemsData = [];

      for (const item of items) {
        const product = await tx.product.findUnique({
          where: { id: Number(item.id) },
        });

        if (!product) {
          throw new Error(`محصول با شناسه ${item.id} پیدا نشد`);
        }
        if (product.negotiable) {
          throw new Error(`«${product.name}» قیمت توافقی دارد و خرید آنلاین ندارد`);
        }
        // stock خالی یعنی موجودی نامحدود
        if (product.stock !== null && product.stock < item.quantity) {
          throw new Error(
            `موجودی «${product.name}» کافی نیست (فقط ${product.stock} عدد موجوده)`
          );
        }

        const unitPrice = product.discountPrice ?? product.price;
        totalPrice += unitPrice * item.quantity;

        orderItemsData.push({
          productId: product.id,
          quantity: item.quantity,
          price: unitPrice,
        });
      }

      return tx.order.create({
        data: {
          totalPrice,
          userId,
          items: { create: orderItemsData },
        },
        include: { items: true },
      });
    });

    const data = await requestPayment({
      amount: order.totalPrice,
      currency: "IRT",
      description: `سفارش شماره ${order.id}`,
      callback_url: `${appUrl()}/api/payment/callback`,
    });
    if (data.code !== 100 || !data.authority) {
      return NextResponse.json({ message: "اتصال به درگاه پرداخت ناموفق بود" }, { status: 502 });
    }
    await prisma.order.update({ where: { id: order.id }, data: { authority: data.authority } });

    return NextResponse.json({ paymentUrl: startPayUrl(data.authority) }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ message: err.message }, { status: 400 });
  }
}
