"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getCurrentUser } from "@/lib/auth";

export default function SellerProductsPage() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const current = getCurrentUser();
    setUser(current);
    if (!current) return;
    load(current.id);
  }, []);

  function load(sellerId) {
    setLoading(true);
    fetch(`/api/products?sellerId=${sellerId}`)
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []))
      .finally(() => setLoading(false));
  }

  async function handleDelete(id) {
    if (!confirm("مطمئنی می‌خوای این محصول رو حذف کنی؟")) return;
    await fetch(`/api/products/${id}?sellerId=${user.id}`, { method: "DELETE" });
    load(user.id);
  }

  return (
    <main className="container mx-auto px-4 lg:px-2.5 py-6 md:py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl md:text-2xl font-dana-bold text-stone-800 dark:text-white/90">محصولات من</h1>
        <Link href="/seller/products/new" className="bg-brand-400 hover:bg-brand-500 text-white rounded-xl px-4 py-2 text-sm">
          + محصول جدید
        </Link>
      </div>

      {loading ? (
        <p className="text-stone-500 dark:text-white/60">در حال بارگذاری...</p>
      ) : products.length === 0 ? (
        <p className="text-stone-500 dark:text-white/60">هنوز محصولی ثبت نکردی.</p>
      ) : (
        <div className="space-y-3">
          {products.map((p) => (
            <div key={p.id} className="bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-4 flex items-center gap-x-3">
              <div className="relative w-14 h-14 shrink-0">
                <Image src={p.image} alt={p.name} fill className="object-contain" sizes="56px" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-stone-700 dark:text-white text-sm line-clamp-1">{p.name}</div>
                <div className="text-xs text-stone-500 dark:text-white/60 mt-0.5">
                  {p.price.toLocaleString("fa-IR")} تومان · موجودی {p.stock === null ? "نامحدود" : p.stock}
                </div>
              </div>
              <Link href={`/seller/products/${p.id}/edit`} className="text-brand-500 dark:text-brand-300 text-sm shrink-0">
                ویرایش
              </Link>
              <button onClick={() => handleDelete(p.id)} className="text-red-500 text-sm shrink-0">
                حذف
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
