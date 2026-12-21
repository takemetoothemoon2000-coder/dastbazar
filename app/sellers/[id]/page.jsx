import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import SellerReviews from "@/components/SellerReviews";
import FollowButton from "@/components/FollowButton";

export default async function SellerProfilePage({ params }) {
  const sellerId = Number(params.id);

  const seller = await prisma.user.findUnique({ where: { id: sellerId } });
  if (!seller) return notFound();

  const products = await prisma.product.findMany({
    where: { sellerId, stock: { gt: 0 } },
    orderBy: { id: "desc" },
  });

  const callLink = seller.phone
    ? `tel:+98${seller.phone.replace(/^0/, "")}`
    : null;

  return (
    <main className="container mx-auto px-4 lg:px-2.5 pt-4 md:pt-40 pb-16">
      <nav className="text-sm text-stone-500 dark:text-white/60 mb-5">
        <Link href="/" className="hover:text-brand-400">صفحه اصلی</Link>
        <span className="mx-1">/</span>
        <span className="text-stone-700 dark:text-white">{seller.name}</span>
      </nav>

      <div className="bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-5 md:p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5 mb-10">
        <div className="relative w-20 h-20 rounded-full overflow-hidden bg-stone-100 dark:bg-stone-800 shrink-0">
          {seller.avatar ? (
            <Image src={seller.avatar} alt={seller.name} fill className="object-cover" sizes="80px" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-2xl font-dana-bold text-brand-400">
              {seller.name[0]}
            </div>
          )}
        </div>

        <div className="text-right  flex-1">
          <div className="flex items-center  gap-x-2">
            <h1 className="text-xl font-dana-bold text-stone-800 dark:text-white">{seller.name}</h1>
            {seller.verified && (
              <span className="text-xs bg-teal-50 dark:bg-emerald-500/10 text-teal-600 dark:text-emerald-500 rounded-lg px-2 py-1">
                فروشنده تأیید شده ✓
              </span>
            )}
          </div>
          {seller.city && <p className="text-sm text-stone-500 dark:text-white/60 mt-1">{seller.city}</p>}

          <div className="mt-3 flex ">
            <FollowButton sellerId={seller.id} />
          </div>
          {seller.bio && <p className="text-sm text-stone-600 dark:text-white/70 mt-3 max-w-lg">{seller.bio}</p>}

          {seller.experience && (
            <div className="mt-4 bg-stone-50 dark:bg-stone-800 rounded-xl p-3 max-w-lg text-right">
              <span className="text-xs font-dana-bold text-brand-500 dark:text-brand-300 block mb-1">سابقه کار</span>
              <p className="text-sm text-stone-600 dark:text-white/70 whitespace-pre-line">{seller.experience}</p>
            </div>
          )}

          {callLink && (
            <a
              href={callLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-x-2 mt-4 bg-[#25D366] hover:opacity-90 text-white rounded-xl px-5 py-2.5 text-sm"
            >
              تماس با فروشنده
            </a>
          )}
        </div>
      </div>

      <h2 className="text-lg font-dana-bold text-stone-800 dark:text-white/90 mb-4">
        محصولات {seller.name} ({products.length.toLocaleString("fa-IR")})
      </h2>
      {products.length === 0 ? (
        <p className="text-stone-500 dark:text-white/60 mb-10">این فروشنده فعلاً محصولی برای فروش نداره.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 md:gap-5 mb-10">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      <h2 className="text-lg font-dana-bold text-stone-800 dark:text-white/90 mb-4">نظرات خریدارها</h2>
      <SellerReviews sellerId={seller.id} />
    </main>
  );
}
