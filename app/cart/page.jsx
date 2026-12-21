"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { getCurrentUser } from "@/lib/auth";

export default function CartPage() {
  const { items, increaseQty, decreaseQty, removeFromCart, totalPrice } =
    useCart();
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("payment") === "failed") {
      setError("پرداخت انجام نشد یا تأیید نشد. می‌توانید دوباره تلاش کنید.");
    }
  }, []);

  async function handleCheckout() {
    setError("");
    setCheckingOut(true);
    try {
      const currentUser = getCurrentUser();
      const res = await fetch("/api/payment/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ id: i.id, quantity: i.quantity })),
          userId: currentUser?.id ?? null,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "ثبت سفارش با خطا مواجه شد");
        return;
      }

      // سبد خرید بعد از پرداخت موفق خالی می‌شه
      window.location.assign(data.paymentUrl);
    } catch (err) {
      setError("ارتباط با سرور برقرار نشد");
    } finally {
      setCheckingOut(false);
    }
  }

  if (items.length === 0) {
    return (
      <main className="container mx-auto px-4 lg:px-2.5 pt-4 md:pt-40 pb-16 text-center">
        <p className="text-stone-500 dark:text-white/60 mb-4">
          سبد خرید شما خالی است.
        </p>
        <Link
          href="/shop"
          className="inline-block bg-teal-600 dark:bg-emerald-500 text-white rounded-xl px-6 py-3"
        >
          مشاهده محصولات
        </Link>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 lg:px-2.5 pt-4 md:pt-40 pb-16">
      <h1 className="text-xl md:text-2xl font-dana-bold text-stone-800 dark:text-white/90 mb-6">
        سبد خرید
      </h1>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-4 md:p-6 divide-y divide-stone-100 dark:divide-white/10">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-3 py-4 first:pt-0 last:pb-0"
            >
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-contain"
                  sizes="80px"
                />
              </div>

              <div className="flex-1 min-w-[140px]">
                <h4 className="text-sm md:text-base text-stone-700 dark:text-white line-clamp-2">
                  {item.name}
                </h4>
              </div>

              <div className="flex items-center justify-between w-full sm:w-auto gap-x-4 order-3 sm:order-none">
                <div className="flex items-center border border-stone-200 dark:border-white/10 rounded-xl overflow-hidden">
                  <button
                    onClick={() => decreaseQty(item.id)}
                    className="w-8 h-9 flex items-center justify-center text-stone-700 dark:text-white hover:bg-stone-100 dark:hover:bg-stone-800"
                    aria-label="کم کردن تعداد"
                  >
                    −
                  </button>
                  <span className="w-8 h-9 flex items-center justify-center text-stone-700 dark:text-white text-sm">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => increaseQty(item.id)}
                    className="w-8 h-9 flex items-center justify-center text-stone-700 dark:text-white hover:bg-stone-100 dark:hover:bg-stone-800"
                    aria-label="افزایش تعداد"
                  >
                    +
                  </button>
                </div>

                <div className="text-stone-700 dark:text-white font-dana-bold text-sm md:text-base sm:w-28 text-left">
                  {(item.price * item.quantity).toLocaleString("fa-IR")}{" "}
                  <span className="text-xs">تومان</span>
                </div>

                <button
                  onClick={() => removeFromCart(item.id)}
                  className="text-red-400 hover:text-red-500"
                  title="حذف از سبد خرید"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:w-80 shrink-0">
          <div className="bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-5 space-y-4 lg:sticky lg:top-32">
            <h4 className="font-dana-bold text-stone-700 dark:text-white">
              خلاصه سفارش
            </h4>
            <div className="flex justify-between items-center border-t border-stone-100 dark:border-white/10 pt-4">
              <span className="text-stone-700 dark:text-white font-dana-bold">
                مبلغ قابل پرداخت
              </span>
              <span className="text-teal-600 dark:text-emerald-500 font-dana-bold text-lg">
                {totalPrice.toLocaleString("fa-IR")}{" "}
                <span className="text-xs">تومان</span>
              </span>
            </div>

            {error && (
              <p className="text-red-500 text-sm bg-red-50 rounded-xl p-3">
                {error}
              </p>
            )}

            <button
              onClick={handleCheckout}
              disabled={checkingOut}
              className="w-full flex items-center justify-center bg-teal-600 dark:bg-emerald-500 hover:bg-teal-700 dark:hover:bg-emerald-600 disabled:opacity-60 transition-colors text-white rounded-xl h-14"
            >
              {checkingOut ? "در حال انتقال به درگاه..." : "پرداخت (خرید مهمان هم ممکن است)"}
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
}
