import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import ProductActions from "@/components/ProductActions";
import StockText from "@/components/StockText";
import ProductGallery from "@/components/ProductGallery";
import ProductReviews from "@/components/ProductReviews";
import FavoriteButton from "@/components/FavoriteButton";
import CustomOrderButton from "@/components/CustomOrderButton";

export default async function ProductPage({ params }) {
  const product = await prisma.product.findUnique({
    where: { id: Number(params.id) },
    include: { seller: true },
  });
  if (!product) return notFound();

  const callLink = product.seller?.phone
    ? `tel:+98${product.seller.phone.replace(/^0/, "")}`
    : null;

  const related = await prisma.product.findMany({
    where: {
      category: product.category,
      id: { not: product.id },
    },
    include: { seller: { select: { name: true } } },
    take: 4,
  });

  return (
    <main className="container mx-auto px-4 lg:px-2.5 pt-4 md:pt-40 pb-16">
      <nav className="text-sm text-stone-500 dark:text-white/60 mb-5">
        <Link href="/" className="hover:text-brand-500">صفحه اصلی</Link>
        <span className="mx-1">/</span>
        <Link href="/shop" className="hover:text-brand-500">فروشگاه</Link>
        <span className="mx-1">/</span>
        <span className="text-stone-700 dark:text-white">{product.name}</span>
      </nav>

      <div className="flex flex-col md:flex-row gap-8 bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-5 md:p-8">
        <div className="md:w-2/5 shrink-0">
          <ProductGallery image={product.image} images={product.images} alt={product.name} />
        </div>

        <div className="flex-1">
          <div className="flex items-start justify-between gap-x-3">
            <h1 className="font-dana-bold text-xl md:text-3xl text-stone-700 dark:text-white mb-2">
              {product.name}
            </h1>
            <FavoriteButton productId={product.id} className="static shrink-0" />
          </div>
          <p className="text-stone-500 dark:text-white/60 text-sm mb-4">
            {product.description}
          </p>

          <div className="flex items-center gap-x-3 mb-5">
            {product.negotiable ? (
              <span className="text-teal-600 dark:text-emerald-500 font-dana-bold text-2xl">قیمت توافقی</span>
            ) : product.discountPrice ? (
              <>
                <span className="text-teal-600 dark:text-emerald-500 font-dana-bold text-2xl">
                  {product.discountPrice.toLocaleString("fa-IR")} تومان
                </span>
                <span className="text-stone-400 line-through decoration-red-400">
                  {product.price.toLocaleString("fa-IR")}
                </span>
                <span className="bg-red-50 dark:bg-red-500/10 text-red-500 text-xs rounded-lg px-2 py-1">آف خورده</span>
              </>
            ) : (
              <span className="text-teal-600 dark:text-emerald-500 font-dana-bold text-2xl">
                {product.price.toLocaleString("fa-IR")} تومان
              </span>
            )}
          </div>

          <div className="border-t border-b border-stone-100 dark:border-white/10 py-4 mb-5 text-sm text-stone-600 dark:text-white/80">
            <div className="flex justify-between">
              <span>دسته‌بندی</span>
              <span>{product.category}</span>
            </div>
            <div className="flex justify-between mt-2">
              <span>موجودی</span>
              <StockText stock={product.stock} productId={product.id} />
            </div>
          </div>

          <ProductActions product={product} />

          {product.seller && (
            <Link
              href={`/sellers/${product.seller.id}`}
              className="flex items-center gap-x-3 mt-5 p-3 bg-stone-50 dark:bg-stone-800 rounded-2xl hover:bg-stone-100 dark:hover:bg-stone-900 transition-colors"
            >
              <div className="relative w-11 h-11 rounded-full overflow-hidden bg-stone-200 dark:bg-stone-700 shrink-0">
                {product.seller.avatar ? (
                  <Image src={product.seller.avatar} alt={product.seller.name} fill className="object-cover" sizes="44px" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-brand-400 font-dana-bold">
                    {product.seller.name[0]}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-x-1.5">
                  <span className="text-sm font-dana-bold text-stone-700 dark:text-white">{product.seller.name}</span>
                  {product.seller.verified && (
                    <span className="text-[10px] bg-teal-50 dark:bg-emerald-500/10 text-teal-600 dark:text-emerald-500 rounded-lg px-1.5 py-0.5">
                      تأیید شده ✓
                    </span>
                  )}
                </div>
                <span className="text-xs text-stone-500 dark:text-white/60">مشاهده‌ی پروفایل فروشنده</span>
              </div>
            </Link>
          )}

          {callLink && (
            <a
              href={callLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-x-2 mt-3 w-full h-11 rounded-xl bg-[#25D366] hover:opacity-90 text-white text-sm"
            >
              تماس با فروشنده
            </a>
          )}

          {product.sellerId && <CustomOrderButton productId={product.id} sellerId={product.sellerId} />}
        </div>
      </div>

      <div className="mt-10">
        <h3 className="text-xl font-dana-bold text-stone-800 dark:text-white/90 mb-5">نظرات خریدارها</h3>
        <ProductReviews productId={product.id} sellerId={product.sellerId} />
      </div>

      {related.length > 0 && (
        <div className="mt-10">
          <h3 className="text-xl font-dana-bold text-stone-800 dark:text-white/90 mb-5">
            محصولات مرتبط
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5 items-stretch">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
