"use client";

import { useEffect, useState } from "react";
import { getCurrentUser } from "@/lib/auth";

function Stars({ value }) {
  return (
    <span className="text-brand-400 text-sm">
      {"★".repeat(Math.round(value))}
      <span className="text-stone-300 dark:text-white/20">{"★".repeat(5 - Math.round(value))}</span>
    </span>
  );
}

export default function ProductReviews({ productId, sellerId }) {
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [count, setCount] = useState(0);
  const [user, setUser] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function load() {
    fetch(`/api/reviews?productId=${productId}`)
      .then((res) => res.json())
      .then((data) => {
        setReviews(data.reviews || []);
        setAvgRating(data.avgRating || 0);
        setCount(data.count || 0);
      });
  }

  useEffect(() => {
    setUser(getCurrentUser());
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const alreadyReviewed = user && reviews.some((r) => r.authorId === user.id);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!comment.trim()) {
      setError("یه توضیح کوتاه بنویس");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, comment, authorId: user.id, productId }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.message);
      return;
    }
    setComment("");
    setRating(5);
    setSuccess("نظرت ثبت شد، ممنون 🌱");
    load();
  }

  return (
    <div>
      <div className="flex items-center gap-x-2 mb-6">
        <Stars value={avgRating} />
        <span className="text-stone-600 dark:text-white/70 text-sm">
          {count ? `${avgRating.toFixed(1)} از ۵ (${count.toLocaleString("fa-IR")} نظر)` : "هنوز نظری برای این محصول ثبت نشده"}
        </span>
      </div>

      {user && user.id !== sellerId && !alreadyReviewed && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-4 mb-6 space-y-3">
          <p className="text-xs text-stone-400 dark:text-white/40">
            فقط کسایی که این محصول رو خریدن می‌تونن نظر بدن.
          </p>
          <div className="flex items-center gap-x-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                className={`text-2xl ${n <= rating ? "text-brand-400" : "text-stone-300 dark:text-white/20"}`}
                aria-label={`${n} ستاره`}
              >
                ★
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            placeholder="تجربه‌ات از این محصول رو بنویس..."
            className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white outline-none resize-none"
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          {success && <p className="text-teal-600 dark:text-emerald-400 text-sm">{success}</p>}
          <button
            type="submit"
            disabled={loading}
            className="bg-brand-400 hover:bg-brand-500 disabled:opacity-60 text-white rounded-xl px-5 py-2 text-sm"
          >
            {loading ? "در حال ثبت..." : "ثبت نظر"}
          </button>
        </form>
      )}

      <div className="space-y-3">
        {reviews.map((r) => (
          <div key={r.id} className="bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-dana-bold text-stone-700 dark:text-white">{r.author.name}</span>
              <Stars value={r.rating} />
            </div>
            <p className="text-sm text-stone-600 dark:text-white/70">{r.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
