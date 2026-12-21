"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";

export default function ProductActions({ product }) {
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const { addToCart, items } = useCart();
  const inCart = items.find((i) => i.id === product.id)?.quantity ?? 0;

  // stock === null یعنی فروشنده موجودی رو مشخص نکرده (نامحدود) — بدون سقف، هیچ‌وقت ناموجود نیست
  const unlimited = product.stock === null;
  const left = unlimited ? Infinity : Math.max(0, product.stock - inCart);
  const outOfStock = left <= 0;
  const atMax = !unlimited && !outOfStock && quantity >= left;

  function increase() {
    setQuantity((q) => (unlimited ? q + 1 : Math.min(left, q + 1)));
  }

  function decrease() {
    setQuantity((q) => Math.max(1, q - 1));
  }

  function handleAddToCart() {
    addToCart(product, quantity);
    setQuantity(1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-2">
        <div className="flex items-center border border-stone-200 dark:border-white/10 rounded-xl overflow-hidden self-start h-14 sm:h-12">
          <button
            onClick={decrease}
            disabled={outOfStock}
            className="w-12 sm:w-10 h-full flex items-center justify-center text-stone-700 dark:text-white hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40"
            aria-label="کم کردن تعداد"
          >
            −
          </button>
          <span className="w-12 sm:w-10 h-full flex items-center justify-center text-stone-700 dark:text-white">
            {quantity}
          </span>
          <button
            onClick={increase}
            disabled={outOfStock || atMax}
            className="w-12 sm:w-10 h-full flex items-center justify-center text-stone-700 dark:text-white hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40"
            aria-label="افزایش تعداد"
          >
            +
          </button>
        </div>

        <button
          onClick={handleAddToCart}
          disabled={outOfStock || product.negotiable}
          className="flex-1 py-2 h-14 sm:h-12 bg-teal-600 dark:bg-emerald-500 hover:bg-teal-700 dark:hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-white rounded-xl"
        >
          {product.negotiable
            ? "قیمت توافقی (خرید آنلاین ندارد)"
            : outOfStock
            ? inCart > 0 ? "همه موجودی در سبد است" : "ناموجود"
            : justAdded
            ? "به سبد اضافه شد ✓"
            : "افزودن به سبد خرید"}
        </button>
      </div>

      {atMax && (
        <p className="text-xs text-brand-500">
          حداکثر {left.toLocaleString("fa-IR")} عدد دیگه می‌تونی اضافه کنی.
        </p>
      )}
    </div>
  );
}
