"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getCurrentUser } from "@/lib/auth";

export default function FollowingPage() {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) return;
    fetch(`/api/follows?followerId=${user.id}`)
      .then((res) => res.json())
      .then((data) => setSellers((data.follows || []).map((f) => f.target)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="container mx-auto px-4 lg:px-2.5 py-6 md:py-8">
      <h1 className="text-xl md:text-2xl font-dana-bold text-stone-800 dark:text-white/90 mb-6">فروشنده‌هایی که دنبال می‌کنی</h1>

      {loading ? (
        <p className="text-stone-500 dark:text-white/60">در حال بارگذاری...</p>
      ) : sellers.length === 0 ? (
        <p className="text-stone-500 dark:text-white/60">هنوز هیچ فروشنده‌ای رو دنبال نکردی.</p>
      ) : (
        <div className="space-y-3">
          {sellers.map((s) => (
            <Link
              key={s.id}
              href={`/sellers/${s.id}`}
              className="flex items-center gap-x-3 bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-4 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
            >
              <div className="relative w-12 h-12 rounded-full overflow-hidden bg-stone-100 dark:bg-stone-800 shrink-0">
                {s.avatar ? (
                  <Image src={s.avatar} alt={s.name} fill className="object-cover" sizes="48px" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-dana-bold text-brand-400">
                    {s.name[0]}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-x-1.5">
                  <span className="text-sm font-dana-bold text-stone-700 dark:text-white">{s.name}</span>
                  {s.verified && (
                    <span className="text-[10px] bg-teal-50 dark:bg-emerald-500/10 text-teal-600 dark:text-emerald-500 rounded-lg px-1.5 py-0.5">
                      تأیید شده ✓
                    </span>
                  )}
                </div>
                {s.city && <span className="text-xs text-stone-500 dark:text-white/60">{s.city}</span>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
