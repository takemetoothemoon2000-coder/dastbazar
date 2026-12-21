"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export default function BuyerDashboard() {
  const [user, setUser] = useState(null);
  const [orderCount, setOrderCount] = useState(0);

  useEffect(() => {
    const current = getCurrentUser();
    setUser(current);
    if (!current) return;
    fetch(`/api/orders?userId=${current.id}`)
      .then((res) => res.json())
      .then((data) => setOrderCount((data.orders || []).length));
  }, []);

  return (
    <main className="container mx-auto px-4 lg:px-2.5 py-6 md:py-8">
      <h1 className="text-xl md:text-2xl font-dana-bold text-stone-800 dark:text-white/90 mb-1">
        سلام{user ? ` ${user.name}` : ""} 👋
      </h1>
      <p className="text-stone-500 dark:text-white/60 mb-6">خلاصه‌ی حساب خریدار شما</p>

      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        <div className="bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-5">
          <span className="text-stone-500 dark:text-white/60 text-sm block mb-1">تعداد خریدها</span>
          <span className="text-3xl font-dana-bold text-brand-500 dark:text-brand-300">{orderCount}</span>
        </div>
        <div className="bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-5">
          <span className="text-stone-500 dark:text-white/60 text-sm block mb-1">نوع حساب</span>
          <span className="text-lg font-dana-bold text-stone-700 dark:text-white">خریدار</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/account/orders" className="bg-brand-400 hover:bg-brand-500 text-white rounded-xl px-5 py-2.5 text-sm">
          مشاهده‌ی خریدهای من
        </Link>
        <Link href="/shop" className="border border-brand-400 text-brand-500 dark:text-brand-300 rounded-xl px-5 py-2.5 text-sm">
          ادامه‌ی خرید
        </Link>
      </div>
    </main>
  );
}
