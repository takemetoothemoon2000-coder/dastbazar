"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const { isLoaded, clearCart } = useCart();

  useEffect(() => {
    if (isLoaded) clearCart();
  }, [isLoaded]);

  return (
    <main className="container mx-auto px-4 pt-4 md:pt-40 pb-16 text-center">
      <div className="max-w-md mx-auto bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-8">
        <div className="text-5xl mb-4">✅</div>
        <h1 className="font-dana-bold text-xl md:text-2xl text-stone-800 dark:text-white mb-2">
          پرداخت موفق بود و سفارش شما ثبت شد
        </h1>
        {orderId && (
          <p className="text-stone-500 dark:text-white/60 mb-6">
            شماره سفارش: <span className="text-teal-600 dark:text-emerald-500">{orderId}</span>
          </p>
        )}
        <Link
          href="/shop"
          className="inline-block bg-teal-600 dark:bg-emerald-500 text-white rounded-xl px-6 py-3"
        >
          بازگشت به فروشگاه
        </Link>
      </div>
    </main>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={null}>
      <OrderSuccessContent />
    </Suspense>
  );
}
