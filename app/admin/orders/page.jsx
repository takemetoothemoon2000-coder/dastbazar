"use client";

import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/adminClient";

const STATUSES = ["در حال بررسی", "پردازش شده", "ارسال شده", "لغو شده"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  function loadOrders() {
    setLoading(true);
    adminFetch("/api/orders")
      .then((res) => res.json())
      .then((data) => setOrders(data.orders || []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function handleStatusChange(orderId, status) {
    const res = await adminFetch(`/api/orders/${orderId}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    } else {
      alert("تغییر وضعیت با خطا مواجه شد");
    }
  }

  return (
    <main className="container mx-auto px-4 py-10">
      <h1 className="text-xl font-dana-bold text-stone-800 dark:text-white mb-6">سفارش‌ها</h1>

      {loading ? (
        <p className="text-stone-500 dark:text-white/60">در حال بارگذاری...</p>
      ) : orders.length === 0 ? (
        <p className="text-stone-500 dark:text-white/60">هنوز سفارشی ثبت نشده.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white dark:bg-stone-800 shadow-normal rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-y-2 mb-3 pb-3 border-b border-stone-100 dark:border-white/10">
                <div className="text-sm">
                  <span className="text-stone-500 dark:text-white/60">سفارش #{order.id}</span>
                  <span className="mx-2 text-stone-300">|</span>
                  <span className="text-stone-700 dark:text-white">
                    {order.user ? `${order.user.name} (${order.user.email})` : "سفارش مهمان"}
                    {" — "}
                    {order.paymentStatus === "paid" ? "پرداخت‌شده ✅" : "پرداخت‌نشده"}
                  </span>
                  <span className="mx-2 text-stone-300">|</span>
                  <span className="text-stone-500 dark:text-white/60">
                    {new Date(order.createdAt).toLocaleDateString("fa-IR")}
                  </span>
                </div>
                <select
                  value={order.status}
                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                  className="h-9 px-3 rounded-lg bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-white text-sm outline-none"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 text-sm text-stone-600 dark:text-white/80 mb-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>{item.product.name} × {item.quantity}</span>
                    <span>{(item.price * item.quantity).toLocaleString("fa-IR")} تومان</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-stone-100 dark:border-white/10">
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
