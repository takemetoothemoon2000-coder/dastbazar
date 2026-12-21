"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

function Stars({ value }) {
  return (
    <span className="text-brand-400 text-sm">
      {"★".repeat(Math.round(value))}
      <span className="text-stone-300 dark:text-white/20">{"★".repeat(5 - Math.round(value))}</span>
    </span>
  );
}

// ثبت نظر فقط توی صفحه‌ی خود محصول انجام می‌شه (چون باید تأیید بشه که این محصول خریداری شده)،
// اینجا فقط مجموع نظراتی که فروشنده روی همه‌ی محصولاتش گرفته رو نشون می‌دیم.
export default function SellerReviews({ sellerId }) {
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    fetch(`/api/reviews?targetId=${sellerId}`)
      .then((res) => res.json())
      .then((data) => {
        setReviews(data.reviews || []);
        setAvgRating(data.avgRating || 0);
        setCount(data.count || 0);
      });
  }, [sellerId]);

  return (
    <div>
      <div className="flex items-center gap-x-2 mb-6">
        <Stars value={avgRating} />
        <span className="text-stone-600 dark:text-white/70 text-sm">
          {count ? `${avgRating.toFixed(1)} از ۵ (${count.toLocaleString("fa-IR")} نظر)` : "هنوز نظری ثبت نشده"}
        </span>
      </div>

      {reviews.length === 0 ? (
        <p className="text-sm text-stone-400 dark:text-white/40">
          نظرات بعد از خرید و ثبت امتیاز توسط خریدارها، روی هر محصول نمایش داده می‌شه.
        </p>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-dana-bold text-stone-700 dark:text-white">{r.author.name}</span>
                <Stars value={r.rating} />
              </div>
              <p className="text-sm text-stone-600 dark:text-white/70 mb-2">{r.comment}</p>
              {r.product && (
                <Link href={`/product/${r.product.id}`} className="text-xs text-brand-500 dark:text-brand-300">
                  درباره‌ی محصول: {r.product.name}
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
