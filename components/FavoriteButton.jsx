"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export default function FavoriteButton({ productId, className = "" }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [favorited, setFavorited] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const current = getCurrentUser();
    setUser(current);
    if (!current) return;
    fetch(`/api/favorites?userId=${current.id}`)
      .then((res) => res.json())
      .then((data) => setFavorited((data.productIds || []).includes(productId)));
  }, [productId]);

  async function handleClick(e) {
    e.preventDefault(); // جلوگیری از رفتن به صفحه محصول، چون این دکمه معمولاً روی یه Link قرار می‌گیره
    e.stopPropagation();

    if (!user) {
      router.push("/login");
      return;
    }

    setLoading(true);
    const next = !favorited;
    setFavorited(next); // آپدیت خوش‌بینانه

    if (next) {
      await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, productId }),
      });
    } else {
      await fetch(`/api/favorites?userId=${user.id}&productId=${productId}`, { method: "DELETE" });
    }
    setLoading(false);
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      aria-label={favorited ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
      className={`flex items-center justify-center w-8 h-8 rounded-full bg-white/90 dark:bg-stone-900/90 shadow-normal backdrop-blur-sm transition-colors ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className={`w-4.5 h-4.5 ${favorited ? "fill-red-500 stroke-red-500" : "fill-none stroke-stone-500 dark:stroke-white/70"}`}
        strokeWidth="1.8"
      >
        <path d="M12 21s-6.7-4.35-9.3-8.1C.8 9.8 1.9 6 5.3 5.1c2-.5 3.8.3 4.8 1.9.3.5.6 1 .9 1.6.3-.6.6-1.1.9-1.6 1-1.6 2.8-2.4 4.8-1.9 3.4.9 4.5 4.7 2.6 7.8-2.6 3.75-9.3 8.1-9.3 8.1Z" />
      </svg>
    </button>
  );
}
