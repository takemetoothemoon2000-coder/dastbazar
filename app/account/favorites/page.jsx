"use client";

import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { getCurrentUser } from "@/lib/auth";

export default function FavoritesPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) return;
    fetch(`/api/favorites?userId=${user.id}`)
      .then((res) => res.json())
      .then((data) => setProducts((data.favorites || []).map((f) => f.product)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="container mx-auto px-4 lg:px-2.5 py-6 md:py-8">
      <h1 className="text-xl md:text-2xl font-dana-bold text-stone-800 dark:text-white/90 mb-6">علاقه‌مندی‌های من</h1>

      {loading ? (
        <p className="text-stone-500 dark:text-white/60">در حال بارگذاری...</p>
      ) : products.length === 0 ? (
        <p className="text-stone-500 dark:text-white/60">هنوز محصولی رو نشان نکردی.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5 items-stretch">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </main>
  );
}
