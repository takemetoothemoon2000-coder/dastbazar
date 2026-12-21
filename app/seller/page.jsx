"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export default function SellerDashboard() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [orderItems, setOrderItems] = useState([]);
  const [rating, setRating] = useState({ avgRating: 0, count: 0 });

  useEffect(() => {
    const current = getCurrentUser();
    setUser(current);
    if (!current) return;

    fetch(`/api/products?sellerId=${current.id}`)
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []));

    fetch(`/api/seller-orders?sellerId=${current.id}`)
      .then((res) => res.json())
      .then((data) => setOrderItems(data.items || []));

    fetch(`/api/reviews?targetId=${current.id}`)
      .then((res) => res.json())
      .then((data) => setRating({ avgRating: data.avgRating || 0, count: data.count || 0 }));
  }, []);

  return (
    <main className="container mx-auto px-4 lg:px-2.5 py-6 md:py-8">
      <h1 className="text-xl md:text-2xl font-dana-bold text-stone-800 dark:text-white/90 mb-1">
        سلام{user ? ` ${user.name}` : ""} 👋
      </h1>
      <p className="text-stone-500 dark:text-white/60 mb-6">خلاصه‌ی فروشگاه شما</p>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-5">
          <span className="text-stone-500 dark:text-white/60 text-sm block mb-1">تعداد محصولات</span>
          <span className="text-3xl font-dana-bold text-brand-500 dark:text-brand-300">{products.length}</span>
        </div>
        <div className="bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-5">
          <span className="text-stone-500 dark:text-white/60 text-sm block mb-1">سفارش‌های دریافتی</span>
          <span className="text-3xl font-dana-bold text-brand-500 dark:text-brand-300">{orderItems.length}</span>
        </div>
        <div className="bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-5">
          <span className="text-stone-500 dark:text-white/60 text-sm block mb-1">امتیاز فروشندگی</span>
          <span className="text-3xl font-dana-bold text-brand-500 dark:text-brand-300">
            {rating.count ? rating.avgRating.toFixed(1) : "—"}
          </span>
          <span className="text-xs text-stone-400 block mt-1">{rating.count} نظر</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/seller/products/new" className="bg-brand-400 hover:bg-brand-500 text-white rounded-xl px-5 py-2.5 text-sm">
          + ثبت محصول جدید
        </Link>
        <Link href="/seller/products" className="border border-brand-400 text-brand-500 dark:text-brand-300 rounded-xl px-5 py-2.5 text-sm">
          مدیریت محصولات من
        </Link>
      </div>
    </main>
  );
}
