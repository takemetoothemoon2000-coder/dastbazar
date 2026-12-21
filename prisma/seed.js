// این اسکریپت یک بار اجرا می‌شه و دیتابیس رو با داده‌ی نمونه پر می‌کنه.
// اجرا با: npx prisma db seed

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

// دسته‌بندی‌های اصلی سایت — بر اساس بررسی زیردسته‌های صنایع‌دستی باسلام تنظیم شده
const categories = [
  "سفال و سرامیک",
  "بافتنی و نساجی",
  "چوب و حصیر",
  "زیورآلات و فلز",
  "چرم‌دوزی",
  "شیشه و آبگینه",
  "فرش، گلیم و دکوری",
  "شمع و رزین",
];

async function main() {
  // محافظ: روی دیتابیس غیرخالی هیچ کاری انجام نمی‌شه و چیزی پاک نمی‌شه
  if ((await prisma.user.count()) > 0 || (await prisma.product.count()) > 0) {
    console.log("دیتابیس خالی نیست؛ seed اجرا نشد.");
    return;
  }

  console.log("در حال افزودن دسته‌بندی‌ها...");
  for (const name of categories) {
    await prisma.category.upsert({ where: { name }, update: {}, create: { name } });
  }

  const hashedPassword = await bcrypt.hash("123456", 10);

  console.log("در حال ساخت کاربر فروشنده نمونه...");
  const seller = await prisma.user.create({
    data: {
      name: "مریم احمدی",
      email: "seller@example.com",
      password: hashedPassword,
      role: "SELLER",
      phone: "09120000000",
      city: "اصفهان",
      bio: "هنرمند صنایع‌دستی، فعالیت در زمینه سفالگری و سرامیک از ۱۳۹۵",
      verified: true,
    },
  });

  console.log("در حال ساخت کاربر خریدار نمونه...");
  const buyer = await prisma.user.create({
    data: {
      name: "کاربر تستی",
      email: "test@example.com",
      password: hashedPassword,
      role: "BUYER",
      city: "تهران",
    },
  });

  console.log("در حال افزودن محصولات (آگهی‌ها)...");
  const products = [
    {
      name: "کاسه سفالی دست‌ساز طرح سنتی",
      description: "کاسه سفالی دست‌ساز با لعاب طبیعی، مناسب سرو میوه یا دکور آشپزخانه. ساخته‌شده با چرخ سفالگری سنتی.",
      price: 450000,
      discountPrice: null,
      image: "/images/products/p1.png",
      category: "سفال و سرامیک",
      city: "اصفهان",
      stock: 3,
      sellerId: seller.id,
    },
    {
      name: "شال بافتنی دست‌باف پشمی",
      description: "شال گرم و نرم، بافته‌شده با نخ پشم طبیعی، در چند رنگ موجود.",
      price: 320000,
      discountPrice: 280000,
      image: "/images/products/p2.png",
      category: "بافتنی و نساجی",
      city: "تبریز",
      stock: 7,
      sellerId: seller.id,
    },
    {
      name: "کیف چرم طبیعی دست‌دوز",
      description: "کیف دستی از چرم طبیعی گاوی، دوخت کاملاً دستی، مناسب استفاده روزمره.",
      price: 980000,
      discountPrice: null,
      image: "/images/products/p3.png",
      category: "چرم‌دوزی",
      city: "تهران",
      stock: 2,
      sellerId: seller.id,
    },
    {
      name: "جعبه معرق‌کاری چوبی",
      description: "جعبه جواهرات با طرح معرق سنتی شیراز، کار شده با چوب گردو و روکش گل.",
      price: 650000,
      discountPrice: null,
      image: "/images/products/p4.png",
      category: "چوب و حصیر",
      city: "شیراز",
      stock: 4,
      sellerId: seller.id,
    },
    {
      name: "شمع رزین طرح گل خشک",
      description: "شمع تزئینی رزینی با گل‌های خشک طبیعی داخلش، مناسب هدیه.",
      price: 180000,
      discountPrice: null,
      image: "/images/products/p5.png",
      category: "شمع و رزین",
      city: "تهران",
      stock: 10,
      sellerId: seller.id,
    },
    {
      name: "گردنبند نقره دست‌ساز",
      description: "گردنبند نقره ۹۲۵ با طرح مینیمال، ساخته‌شده با دست توسط هنرمند زرگر.",
      price: 540000,
      discountPrice: null,
      image: "/images/products/p6.png",
      category: "زیورآلات و فلز",
      city: "اصفهان",
      stock: 1,
      sellerId: seller.id,
    },
  ];

  const createdProducts = [];
  for (const p of products) {
    createdProducts.push(await prisma.product.create({ data: p }));
  }
  console.log(`${products.length} آگهی با موفقیت اضافه شد.`);

  console.log("در حال ساخت یک سفارش نمونه (تا خریدار تستی سابقه‌ی خرید داشته باشه)...");
  const sampleOrder = await prisma.order.create({
    data: {
      totalPrice: createdProducts[0].price + createdProducts[1].discountPrice,
      status: "تحویل داده شد",
      userId: buyer.id,
      paymentStatus: "paid",
      items: {
        create: [
          { productId: createdProducts[0].id, quantity: 1, price: createdProducts[0].price, status: "تحویل داده شد" },
          { productId: createdProducts[1].id, quantity: 1, price: createdProducts[1].discountPrice, status: "تحویل داده شد" },
        ],
      },
    },
  });

  console.log("در حال افزودن چند نظر نمونه...");
  await prisma.review.create({
    data: {
      rating: 5,
      comment: "کیفیت کار فوق‌العاده بود، دقیقاً مثل عکس‌ها رسید.",
      authorId: buyer.id,
      targetId: seller.id,
      productId: createdProducts[0].id,
    },
  });
  await prisma.review.create({
    data: {
      rating: 4,
      comment: "بسته‌بندی خوب و ارسال به‌موقع، ممنون از فروشنده خوب.",
      authorId: buyer.id,
      targetId: seller.id,
      productId: createdProducts[1].id,
    },
  });

  console.log("کاربر فروشنده نمونه: seller@example.com / 123456");
  console.log("کاربر خریدار نمونه: test@example.com / 123456");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
