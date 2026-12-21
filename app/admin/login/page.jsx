"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { setAdminToken } from "@/lib/adminClient";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "خطایی رخ داد");
        return;
      }
      setAdminToken(data.token);
      router.push("/admin");
    } catch {
      setError("ارتباط با سرور برقرار نشد");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-stone-100 dark:bg-stone-800">
      <div className="w-full max-w-sm bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-8">
        <h1 className="font-dana-bold text-xl text-stone-800 dark:text-white text-center mb-1">
          ورود به پنل مدیریتی
        </h1>
        <p className="text-sm text-stone-500 dark:text-white/60 text-center mb-6">
          این صفحه فقط برای مدیر سایته
        </p>

        {error && (
          <div className="bg-red-50 text-red-500 text-sm rounded-xl p-3 mb-4 text-center">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-stone-600 dark:text-white/80 mb-1.5">ایمیل مدیر</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@coffee.com"
              className="w-full h-11 px-4 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white outline-none focus:ring-2 focus:ring-brand-400"
            />
          </div>
          <div>
            <label className="block text-sm text-stone-600 dark:text-white/80 mb-1.5">رمز عبور</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-11 px-4 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white outline-none focus:ring-2 focus:ring-brand-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 bg-stone-800 dark:bg-stone-900 hover:bg-stone-900 disabled:opacity-60 transition-colors text-white rounded-xl"
          >
            {loading ? "در حال ورود..." : "ورود"}
          </button>
        </form>

        <p className="text-xs text-stone-400 text-center mt-5">
          پیش‌فرض: admin@coffee.com / admin123 (توی فایل .env قابل تغییره)
        </p>
      </div>
    </main>
  );
}
