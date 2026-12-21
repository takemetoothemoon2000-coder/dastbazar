"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

// دکمه‌ی «درخواست سفارش اختصاصی» — خریدار می‌تونه قبل از خرید از فروشنده بخواد
// یه نسخه‌ی سفارشی (رنگ/سایز/حکاکی و...) از این محصول براش بسازه.
export default function CustomOrderButton({ productId, sellerId }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleOpen() {
    const user = getCurrentUser();
    if (!user) {
      router.push("/login");
      return;
    }
    if (user.id === sellerId) return; // فروشنده نمی‌تونه برای محصول خودش درخواست بده
    setOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!message.trim()) {
      setError("توضیح بده دقیقاً چه چیزی می‌خوای");
      return;
    }
    setLoading(true);
    const user = getCurrentUser();
    const res = await fetch("/api/custom-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, buyerId: user.id, message }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.message);
      return;
    }
    setSuccess(true);
  }

  return (
    <>
      <button
        onClick={handleOpen}
        className="flex items-center justify-center gap-x-2 mt-3 w-full h-11 rounded-xl border border-brand-400 text-brand-500 dark:text-brand-300 text-sm hover:bg-brand-50 dark:hover:bg-stone-800 transition-colors"
      >
        درخواست سفارش اختصاصی
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white dark:bg-stone-800 rounded-2xl p-5 w-full max-w-sm">
            {success ? (
              <>
                <p className="text-teal-600 dark:text-emerald-400 text-sm mb-4">
                  درخواستت برای فروشنده ارسال شد. از طریق «پروفایل من» می‌تونی جوابش رو ببینی.
                </p>
                <button
                  onClick={() => setOpen(false)}
                  className="w-full h-10 rounded-xl bg-brand-400 hover:bg-brand-500 text-white text-sm"
                >
                  باشه
                </button>
              </>
            ) : (
              <form onSubmit={handleSubmit}>
                <h3 className="font-dana-bold text-stone-800 dark:text-white mb-3">درخواست سفارش اختصاصی</h3>
                <p className="text-xs text-stone-500 dark:text-white/60 mb-3">
                  دقیقاً بگو چه چیزی می‌خوای (مثلاً رنگ، سایز، یا حکاکی اسم) — فروشنده بهت جواب می‌ده.
                </p>
                <textarea
                  autoFocus
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  placeholder="مثلاً: می‌خوام همین کاسه رو با رنگ آبی و قطر ۳۰ سانت داشته باشم"
                  className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-white outline-none resize-none mb-2"
                />
                {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
                <div className="flex gap-x-2">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="flex-1 h-10 rounded-xl bg-stone-100 dark:bg-stone-700 text-stone-600 dark:text-white text-sm"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 h-10 rounded-xl bg-brand-400 hover:bg-brand-500 disabled:opacity-60 text-white text-sm"
                  >
                    {loading ? "در حال ارسال..." : "ارسال درخواست"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
