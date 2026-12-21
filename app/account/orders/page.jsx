"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getCurrentUser } from "@/lib/auth";

export default function MyOrdersPage() {
  const [user, setUser] = useState(undefined); // undefined = هنوز چک نشده
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);

    if (!currentUser) {
      setLoading(false);
      return;
    }

    fetch(`/api/orders?userId=${currentUser.id}`)
      .then((res) => res.json())
      .then((data) => setOrders(data.orders || []))
      .finally(() => setLoading(false));
  }, []);

  // لاگین‌بودن رو AuthGuard توی app/account/layout.jsx چک می‌کنه، اینجا فقط صبر می‌کنیم
  // تا userId برای فچ کردن سفارش‌ها آماده بشه.
  if (user === undefined || loading) {
    return (
      <main className="container mx-auto px-4 py-16 text-center">
        <p className="text-stone-500 dark:text-white/60">در حال بارگذاری...</p>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 lg:px-2.5 py-6 md:py-8">
      <h1 className="text-xl md:text-2xl font-dana-bold text-stone-800 dark:text-white/90 mb-6">
        خریدهای من
      </h1>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-stone-500 dark:text-white/60 mb-4">هنوز سفارشی ثبت نکردی.</p>
          <Link href="/shop" className="inline-block bg-teal-600 dark:bg-emerald-500 text-white rounded-xl px-6 py-3">
            مشاهده محصولات
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-4 md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-y-2 mb-4 pb-4 border-b border-stone-100 dark:border-white/10">
                <div>
                  <span className="text-sm text-stone-500 dark:text-white/60">شماره سفارش</span>
                  <div className="text-stone-700 dark:text-white font-dana-bold">#{order.id}</div>
                </div>
                <div>
                  <span className="text-sm text-stone-500 dark:text-white/60">تاریخ</span>
                  <div className="text-stone-700 dark:text-white text-sm">
                    {new Date(order.createdAt).toLocaleDateString("fa-IR")}
                  </div>
                </div>
                <span className="text-xs bg-teal-50 dark:bg-emerald-500/10 text-teal-600 dark:text-emerald-500 rounded-lg px-3 py-1.5">
                  {order.status}
                </span>
              </div>

              <div className="space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-x-3">
                    <div className="relative w-12 h-12 shrink-0">
                      <Image src={item.product.image} alt={item.product.name} fill className="object-contain" sizes="48px" />
                    </div>
                    <div className="flex-1 text-sm text-stone-700 dark:text-white">{item.product.name}</div>
                    <div className="text-xs text-stone-500 dark:text-white/60">{item.quantity} عدد</div>
                    <div className="text-sm font-dana-bold text-stone-700 dark:text-white">
                      {(item.price * item.quantity).toLocaleString("fa-IR")} تومان
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center mt-4 pt-4 border-t border-stone-100 dark:border-white/10">
                <span className="text-stone-700 dark:text-white font-dana-bold">مبلغ کل</span>
                <span className="text-teal-600 dark:text-emerald-500 font-dana-bold">
                  {order.totalPrice.toLocaleString("fa-IR")} تومان
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
