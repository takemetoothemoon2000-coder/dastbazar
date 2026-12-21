import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import DragScroll from "@/components/DragScroll";

export const dynamic = "force-dynamic";

const categoryIcons = [
  { image: "/images/categories/category1.png", title: "سفال و سرامیک" },
  { image: "/images/categories/category2.png", title: "بافتنی و قلاب‌ بافی" },
  { image: "/images/categories/category3.png", title: " گلیم و فرش" },
  { image: "/images/categories/category4.png", title: "زیورآلات و فلز" },
  { image: "/images/categories/category5.png", title: "محصولات حصیری" },
];

const services = [
  { icon: "/images/svgs/services/support.svg", title: "پشتیبانی پاسخگو", subtitle: "برای هماهنگی خرید و فروش" },
  { icon: "/images/svgs/services/express-delivery.svg", title: "ارسال به سراسر کشور", subtitle: "هماهنگ با هر فروشنده" },
  { icon: "/images/svgs/services/coffee.svg", title: "اصالت دست‌ساز", subtitle: "مستقیم از هنرمند تا خونه‌ی شما" },
  { icon: "/images/svgs/services/pitcher.svg", title: "فروشنده‌های تأییدشده", subtitle: "خرید با خیال راحت" },
];

export default async function HomePage() {
  // جدیدترین محصولات: هر محصولی که همین الان اضافه بشه (از هر فروشنده‌ای) اینجا میاد بالا
  const products = await prisma.product.findMany({
    orderBy: { id: "desc" },
    take: 8,
    include: { seller: { select: { name: true } } },
  });

  // «محصولات ویژه» دیگه دستی نیست — خودکار بر اساس بیشترین فروش و بالاترین امتیاز محاسبه می‌شه
  const allForRanking = await prisma.product.findMany({
    include: {
      seller: { select: { name: true } },
      orderItems: { select: { quantity: true } },
      reviews: { select: { rating: true } },
    },
  });
  const bestSellers = allForRanking
    .map((p) => {
      const soldCount = p.orderItems.reduce((sum, i) => sum + i.quantity, 0);
      const avgRating = p.reviews.length
        ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length
        : 0;
      return { ...p, _score: soldCount * 3 + avgRating };
    })
    .sort((a, b) => b._score - a._score || b.id - a.id)
    .slice(0, 8);

  return (
    <main>
      {/* هیرو */}
      <section className="relative h-[200px] xs:h-auto xs:aspect-[2/1] md:aspect-auto bg-home-mobile md:bg-home-desktop bg-cover bg-no-repeat bg-[position:center_top]">
        <div className="container h-full px-4 lg:px-16 md:min-h-screen flex items-center justify-end">
          <div className="hidden md:block text-white text-left md:text-right max-w-md">
            <h1 className="text-3xl md:text-5xl font-dana-bold mb-2 flex justify-center pl-[120px]">هنرا</h1>
            {/* <span className="hidden block w-24 h-0.5 bg-brand-400 mb-4 pr-[375px] "></span> */}
            <p className="text-lg md:text-2xl font-light mb-4">هر قطعه، یه داستان از دستان یه هنرمند</p>
            <p className="hidden text-sm md:text-lg max-w-xs md:max-w-sm">
              خرید و فروش مستقیم محصولات دست‌ساز، بدون واسطه — از سفال و بافتنی تا چرم و زیورآلات.
            </p>
          </div>
        </div>
        <svg className="absolute right-0 left-0 bottom-0 mx-auto w-24 h-5 text-stone-100 dark:text-stone-800">
          <use href="#nim-dayere"></use>
        </svg>
      </section>

      {/* جدیدترین محصولات */}
      <section className="xl:bg-products-bg dark:xl:bg-products-bg-dark xl:bg-no-repeat xl:bg-cover">
        <div className="container mx-auto px-4 lg:px-2.5 py-10 md:py-16">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-xl md:text-2xl text-stone-800 dark:text-white/90 font-dana-bold">جدیدترین محصولات</h2>
            <span className="text-sm text-stone-500 dark:text-white/60">تازه‌ترین آگهی‌های هنرمندان بازار</span>
          </div>
          <Link href="/shop" className="flex items-center gap-x-1.5 text-brand-400 hover:bg-brand-100 rounded-2xl p-2">
            <span className="hidden md:inline">مشاهده همه محصولات</span>
            <svg className="w-5 h-5"><use href="#chevron-left"></use></svg>
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5 items-stretch">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        </div>
      </section>

      {/* بنر دسته‌بندی */}
      <section className="container mx-auto px-4 lg:px-2.5 mb-10 md:mb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
          <div className="relative h-56 md:h-72 rounded-2xl overflow-hidden flex items-end p-5 bg-category-right bg-cover bg-no-repeat">
            <div className="relative z-10">
              <h4 className="text-white font-dana-bold text-xl">صنایع‌دستی سنتی</h4>
              <Link href="/shop" className="text-brand-400 text-sm mt-2 inline-block">مشاهده محصولات</Link>
            </div>
          </div>
          <div className="relative h-56 md:h-72 rounded-2xl overflow-hidden flex items-end p-5 bg-category-left bg-cover bg-no-repeat">
            <div className="relative z-10">
              <h4 className="text-white font-dana-bold text-xl">طرح‌های مدرن</h4>
              <Link href="/shop" className="text-brand-400 text-sm mt-2 inline-block">دکوری، زیورآلات</Link>
            </div>
          </div>
        </div>
      </section>

      {/* آیکون دسته‌بندی‌ها */}
      <section className="container mx-auto px-4 lg:px-2.5 mb-10 md:mb-20">
        <div className="flex flex-wrap justify-center md:grid md:grid-cols-5 gap-4 md:gap-5">
          {categoryIcons.map((c) => (
            <Link
              href={`/shop?category=${encodeURIComponent(c.title)}`}
              key={c.title}
              className="flex flex-col items-center w-28 md:w-auto text-stone-800 dark:text-white/90 text-sm text-center"
            >
              <div className="relative w-24 h-24 md:w-28 md:h-28 mb-2">
                <Image src={c.image} alt={c.title} fill className="object-contain" sizes="112px" />
              </div>
              {c.title}
            </Link>
          ))}
        </div>
      </section>

      {/* پرفروش‌ترین‌ها — اسکرول افقی */}
      {bestSellers.length > 0 && (
        <section className="mb-10 md:mb-20">
          <div className="container mx-auto px-4 lg:px-2.5">
            <div className="mb-6">
              <h3 className="text-xl md:text-2xl text-stone-800 dark:text-white/90 font-dana-bold">محصولات ویژه</h3>
              <span className="text-sm text-stone-500 dark:text-white/60">انتخاب‌شده از بین بهترین هنرمندان بازار</span>
            </div>
            <DragScroll className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scroll-px-4 no-scrollbar">
              {bestSellers.map((p) => (
                <div key={p.id} className="w-40 md:w-52 shrink-0 snap-start">
                  <ProductCard product={p} />
                </div>
              ))}
            </DragScroll>
          </div>
        </section>
      )}

      {/* درباره ما / تماس */}
      <section className="container mx-auto px-4 lg:px-2.5 mb-10 md:mb-20 flex flex-col md:flex-row items-center gap-8 text-stone-600 dark:text-white/90">
        <div className="relative w-full max-w-xs h-48 md:h-64 shrink-0">
          <Image src="/images/contact.png" alt="صنایع‌دستی ایرانی" fill className="object-contain" sizes="320px" />
        </div>
        <div>
          <h4 className="text-lg font-dana-bold mb-2">از دست هنرمند، تا دست شما</h4>
          <p className="mb-4 text-sm leading-7">
            هر محصول توی بازار دست‌ساز، ساخته‌ی دست یه هنرمند ایرانیه — بدون واسطه،
            مستقیم باهاش در ارتباط باش و داستان پشت هر قطعه رو بشنو.
          </p>
          <Link href="/login" className="border border-brand-400 text-brand-400 rounded-2xl px-4 py-2 inline-block">
            همین حالا فروشنده شو
          </Link>
        </div>
      </section>

      {/* خدمات */}
      <section className="container mx-auto px-4 lg:px-2.5 mb-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-stone-800 dark:text-white/90 text-sm">
          {services.map((s) => (
            <div key={s.title} className="flex items-center gap-x-3">
              <div className="relative w-8 h-8 shrink-0">
                <Image src={s.icon} alt={s.title} fill className="object-contain" sizes="32px" />
              </div>
              <div className="hidden sm:flex flex-col">
                <span>{s.title}</span>
                <span className="text-stone-500 dark:text-stone-400 text-xs">{s.subtitle}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
