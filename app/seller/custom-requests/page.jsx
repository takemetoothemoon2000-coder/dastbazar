"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { getCurrentUser } from "@/lib/auth";

const STATUS_OPTIONS = ["در انتظار پاسخ", "پاسخ داده شد", "رد شد"];

export default function SellerCustomRequestsPage() {
  const [user, setUser] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const current = getCurrentUser();
    setUser(current);
    if (!current) return;
    load(current.id);
  }, []);

  function load(sellerId) {
    setLoading(true);
    fetch(`/api/custom-requests?sellerId=${sellerId}`)
      .then((res) => res.json())
      .then((data) => setRequests(data.requests || []))
      .finally(() => setLoading(false));
  }

  async function handleStatusChange(id, status) {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    await fetch(`/api/custom-requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, sellerId: user.id }),
    });
  }

  return (
    <main className="container mx-auto px-4 lg:px-2.5 py-6 md:py-8">
      <h1 className="text-xl md:text-2xl font-dana-bold text-stone-800 dark:text-white/90 mb-1">درخواست‌های سفارشی</h1>
      <p className="text-stone-500 dark:text-white/60 mb-6">
        خریدارهایی که برای یه نسخه‌ی سفارشی از محصولاتت درخواست فرستادن.
      </p>

      {loading ? (
        <p className="text-stone-500 dark:text-white/60">در حال بارگذاری...</p>
      ) : requests.length === 0 ? (
        <p className="text-stone-500 dark:text-white/60">هنوز درخواست سفارشی‌ای دریافت نکردی.</p>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <div key={r.id} className="bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-4">
              <div className="flex items-start gap-x-3">
                <div className="relative w-14 h-14 shrink-0">
                  <Image src={r.product.image} alt={r.product.name} fill className="object-contain" sizes="56px" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-stone-700 dark:text-white text-sm line-clamp-1">{r.product.name}</div>
                  <div className="text-xs text-stone-500 dark:text-white/60 mt-0.5">
                    خریدار: {r.buyer.name}
                    {r.buyer.phone ? ` · ${r.buyer.phone}` : ""}
                  </div>
                  <p className="text-sm text-stone-600 dark:text-white/80 mt-2">{r.message}</p>
                </div>
                <select
                  value={r.status}
                  onChange={(e) => handleStatusChange(r.id, e.target.value)}
                  className="text-xs bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white rounded-lg px-2.5 py-1.5 outline-none shrink-0"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
