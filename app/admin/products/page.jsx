"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { adminFetch } from "@/lib/adminClient";

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  function loadProducts() {
    setLoading(true);
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function handleDelete(id, name) {
    if (!confirm(`مطمئنی می‌خوای «${name}» رو حذف کنی؟`)) return;
    const res = await adminFetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } else {
      alert("حذف با خطا مواجه شد");
    }
  }

  return (
    <main className="container mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-dana-bold text-stone-800 dark:text-white">محصولات</h1>
        <Link href="/admin/products/new" className="bg-teal-600 text-white rounded-xl px-4 py-2 text-sm">
          + محصول جدید
        </Link>
      </div>

      {loading ? (
        <p className="text-stone-500 dark:text-white/60">در حال بارگذاری...</p>
      ) : (
        <div className="bg-white dark:bg-stone-800 shadow-normal rounded-2xl overflow-x-auto">
          <table className="w-full text-sm text-right min-w-[640px]">
            <thead className="text-stone-500 dark:text-white/60 border-b border-stone-100 dark:border-white/10">
              <tr>
                <th className="p-4">عکس</th>
                <th className="p-4">نام</th>
                <th className="p-4">دسته‌بندی</th>
                <th className="p-4">قیمت</th>
                <th className="p-4">موجودی</th>
                <th className="p-4">فروشنده</th>
                <th className="p-4">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-white/10 text-stone-700 dark:text-white">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="p-4">
                    <div className="relative w-10 h-10">
                      <Image src={p.image} alt={p.name} fill className="object-contain" sizes="40px" />
                    </div>
                  </td>
                  <td className="p-4">{p.name}</td>
                  <td className="p-4">{p.category}</td>
                  <td className="p-4">{(p.discountPrice ?? p.price).toLocaleString("fa-IR")} تومان</td>
                  <td className="p-4">{p.stock === null ? "نامحدود" : p.stock}</td>
                  <td className="p-4 text-stone-500 dark:text-white/60">{p.seller?.name || "— (ادمین)"}</td>
                  <td className="p-4 flex gap-x-3">
                    <Link href={`/admin/products/${p.id}/edit`} className="text-brand-600 hover:underline">
                      ویرایش
                    </Link>
                    <button onClick={() => handleDelete(p.id, p.name)} className="text-red-500 hover:underline">
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
