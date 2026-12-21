"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { getCurrentUser } from "@/lib/auth";

const STATUS_OPTIONS = ["در حال بررسی", "آماده‌سازی", "ارسال شد", "تحویل داده شد", "لغو شد"];

export default function SellerOrdersPage() {
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const current = getCurrentUser();
    setUser(current);
    if (!current) return;
    load(current.id);
  }, []);

  function load(sellerId) {
    setLoading(true);
    fetch(`/api/seller-orders?sellerId=${sellerId}`)
      .then((res) => res.json())
      .then((data) => setItems(data.items || []))
      .finally(() => setLoading(false));
  }

  async function handleStatusChange(itemId, status) {
    // آپدیت خوش‌بینانه: اول توی UI عوض می‌کنیم که سریع حس بشه، بعد به سرور می‌فرستیم
    setItems((prev) => prev.map((it) => (it.id === itemId ? { ...it, status } : it)));
    await fetch(`/api/order-items/${itemId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, sellerId: user.id }),
    });
  }

  return (
    <main className="container mx-auto px-4 lg:px-2.5 py-6 md:py-8">
      <h1 className="text-xl md:text-2xl font-dana-bold text-stone-800 dark:text-white/90 mb-6">سفارش‌های دریافتی</h1>

      {loading ? (
        <p className="text-stone-500 dark:text-white/60">در حال بارگذاری...</p>
      ) : items.length === 0 ? (
        <p className="text-stone-500 dark:text-white/60">هنوز سفارشی برای محصولاتت ثبت نشده.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-4 flex flex-wrap items-center gap-3">
              <div className="relative w-14 h-14 shrink-0">
                <Image src={item.product.image} alt={item.product.name} fill className="object-contain" sizes="56px" />
              </div>
              <div className="flex-1 min-w-[140px]">
                <div className="text-stone-700 dark:text-white text-sm line-clamp-1">{item.product.name}</div>
                <div className="text-xs text-stone-500 dark:text-white/60 mt-0.5">
                  خریدار: {item.order.user?.name || "مهمان"}
                  {item.order.user?.phone ? ` · ${item.order.user.phone}` : ""}
                </div>
              </div>
              <div className="text-xs text-stone-500 dark:text-white/60 shrink-0">{item.quantity} عدد</div>
              <select
                value={item.status}
                onChange={(e) => handleStatusChange(item.id, e.target.value)}
                className="text-xs bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white rounded-lg px-2.5 py-1.5 outline-none shrink-0"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
