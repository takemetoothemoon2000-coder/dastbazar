import Link from "next/link";
import Image from "next/image";
import FavoriteButton from "./FavoriteButton";

// این کارت فقط برای معرفیه — روی صفحه اصلی/فروشگاه/پروفایل فروشنده نشون داده می‌شه
// و فقط با کلیک به صفحه‌ی خود محصول می‌ره. انتخاب تعداد و افزودن به سبد فقط
// توی خود صفحه‌ی محصول انجام می‌شه، نه اینجا.
export default function ProductCard({ product }) {
  // stock === null یعنی فروشنده موجودی رو مشخص نکرده → نامحدود، هیچ‌وقت «ناموجود» نیست
  const outOfStock = product.stock !== null && product.stock <= 0;

  return (
    <Link
      href={`/product/${product.id}`}
      className="relative h-full flex flex-col p-2 bg-white dark:bg-stone-700 shadow-normal hover:shadow-lg rounded-2xl transition-all hover:-translate-y-1 group"
    >
      <FavoriteButton productId={product.id} className="absolute top-3 left-3 z-10" />

      {product.discountPrice && !product.negotiable && (
        <span className="absolute top-3 right-3 z-10 bg-red-500 text-white text-[11px] font-dana-bold rounded-full px-2 py-1">
          آف خورده
        </span>
      )}

      <div className="relative mb-3 aspect-square shrink-0">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-contain group-hover:scale-105 transition-transform"
          sizes="(max-width: 768px) 45vw, 220px"
        />
      </div>

      <h5 className="text-sm md:text-base h-10 md:h-12 text-stone-700 dark:text-white line-clamp-2 shrink-0">
        {product.name}
      </h5>

      <div className="mt-auto pt-2">
        <div className="flex items-center gap-x-2 min-h-[24px]">
          {outOfStock ? (
            <span className="text-red-400 text-sm">فعلا موجود نیست</span>
          ) : product.negotiable ? (
            <span className="text-teal-600 dark:text-emerald-500 font-dana-bold text-sm md:text-base">
              قیمت توافقی
            </span>
          ) : product.discountPrice ? (
            <>
              <span className="text-teal-600 dark:text-emerald-500 font-dana-bold text-sm md:text-base">
                {product.discountPrice.toLocaleString("fa-IR")} تومان
              </span>
              <span className="text-stone-400 line-through text-xs decoration-red-400">
                {product.price.toLocaleString("fa-IR")}
              </span>
            </>
          ) : (
            <span className="text-teal-600 dark:text-emerald-500 font-dana-bold text-sm md:text-base">
              {product.price.toLocaleString("fa-IR")} تومان
            </span>
          )}
        </div>

        {(product.city || product.seller?.name) && (
          <div className="text-[11px] text-stone-400 dark:text-white/50 mt-1 truncate">
            {product.city}
            {product.city && product.seller?.name ? " · " : ""}
            {product.seller?.name}
          </div>
        )}

        {product.freeShipping && (
          <span className="inline-block mt-1 text-[10px] text-teal-600 dark:text-emerald-500 bg-teal-50 dark:bg-emerald-500/10 rounded-md px-1.5 py-0.5">
            ارسال رایگان
          </span>
        )}
      </div>
    </Link>
  );
}
