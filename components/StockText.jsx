"use client";

import { useCart } from "@/context/CartContext";

// موجودیِ نمایشی = موجودی انبار منهای تعدادی که توی سبد همین کاربره
export default function StockText({ stock, productId }) {
  const { items } = useCart();
  const inCart = items.find((i) => i.id === productId)?.quantity ?? 0;
  const left = stock === null ? null : Math.max(0, stock - inCart);

  return (
    <span className={left === null || left > 0 ? "text-teal-600 dark:text-emerald-500" : "text-red-400"}>
      {left === null
        ? "موجودی نامحدود"
        : left > 0
        ? `${left.toLocaleString("fa-IR")} عدد موجود`
        : stock > 0
        ? "همه موجودی در سبد شماست"
        : "ناموجود"}
    </span>
  );
}
