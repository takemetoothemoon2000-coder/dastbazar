"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

// دکمه‌ی دنبال‌کردن فروشنده + نمایش تعداد دنبال‌کننده‌ها، برای پروفایل عمومی فروشنده
export default function FollowButton({ sellerId }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [following, setFollowing] = useState(false);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);

  function loadCount() {
    fetch(`/api/follows?targetId=${sellerId}`)
      .then((res) => res.json())
      .then((data) => setCount(data.count || 0));
  }

  useEffect(() => {
    const current = getCurrentUser();
    setUser(current);
    loadCount();
    if (!current || current.id === sellerId) return;
    fetch(`/api/follows?followerId=${current.id}&targetId=${sellerId}`)
      .then((res) => res.json())
      .then((data) => setFollowing(!!data.following));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sellerId]);

  async function handleClick() {
    if (!user) {
      router.push("/login");
      return;
    }
    setLoading(true);
    const next = !following;
    setFollowing(next);
    setCount((c) => c + (next ? 1 : -1));

    if (next) {
      await fetch("/api/follows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ followerId: user.id, targetId: sellerId }),
      });
    } else {
      await fetch(`/api/follows?followerId=${user.id}&targetId=${sellerId}`, { method: "DELETE" });
    }
    setLoading(false);
  }

  if (user && user.id === sellerId) {
    return (
      <span className="text-sm text-stone-500 dark:text-white/60">
        {count.toLocaleString("fa-IR")} دنبال‌کننده
      </span>
    );
  }

  return (
    <div className="flex items-center gap-x-3">
      <button
        onClick={handleClick}
        disabled={loading}
        className={`text-sm rounded-xl px-4 py-2 transition-colors ${
          following
            ? "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-white/80"
            : "bg-brand-400 hover:bg-brand-500 text-white"
        }`}
      >
        {following ? "دنبال می‌کنی ✓" : "دنبال کردن"}
      </button>
      <span className="text-xs text-stone-500 dark:text-white/60">
        {count.toLocaleString("fa-IR")} دنبال‌کننده
      </span>
    </div>
  );
}
