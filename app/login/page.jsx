"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState("login"); // "login" | "register"

  // فرم ورود
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [remember, setRemember] = useState(false);

  // فرم ثبت‌نام
  const [name, setName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regRole, setRegRole] = useState("BUYER"); // BUYER | SELLER

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function saveToken(token, user) {
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem("token", token);
    storage.setItem("user", JSON.stringify(user));
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "خطایی رخ داد");
        return;
      }
      saveToken(data.token, data.user);
      router.push("/");
    } catch {
      setError("ارتباط با سرور برقرار نشد");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email: regEmail, password: regPassword, role: regRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "خطایی رخ داد");
        return;
      }
      setSuccess("ثبت‌نام با موفقیت انجام شد! حالا وارد شوید.");
      setTab("login");
      setLoginEmail(regEmail);
      setName("");
      setRegEmail("");
      setRegPassword("");
    } catch {
      setError("ارتباط با سرور برقرار نشد");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container mx-auto px-4 pt-4 md:pt-40 pb-16 flex justify-center">
      <div className="w-full max-w-md bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-6 md:p-10">
        <div className="flex justify-center items-center gap-x-2 mb-6">
          <svg className="w-8 h-8 text-brand-400"><use href="#logo"></use></svg>
          <svg className="w-24 h-8 text-brand-400"><use href="#logo-type"></use></svg>
        </div>

        <h1 className="font-dana-bold text-xl md:text-2xl text-stone-800 dark:text-white text-center mb-1.5">
          {tab === "login" ? "ورود به حساب کاربری" : "ساخت حساب کاربری جدید"}
        </h1>
        <p className="text-sm text-stone-500 dark:text-white/60 text-center mb-6">
          برای خرید، ثبت آگهی و مشاهده تاریخچه‌ات وارد شو
        </p>

        <div className="flex bg-stone-100 dark:bg-stone-800 rounded-xl p-1 mb-6 text-sm">
          <button
            type="button"
            onClick={() => { setTab("login"); setError(""); setSuccess(""); }}
            className={`flex-1 h-10 rounded-lg transition-colors ${
              tab === "login"
                ? "bg-white dark:bg-stone-700 text-stone-800 dark:text-white font-dana-bold shadow-normal"
                : "text-stone-500 dark:text-white/60"
            }`}
          >
            ورود
          </button>
          <button
            type="button"
            onClick={() => { setTab("register"); setError(""); setSuccess(""); }}
            className={`flex-1 h-10 rounded-lg transition-colors ${
              tab === "register"
                ? "bg-white dark:bg-stone-700 text-stone-800 dark:text-white font-dana-bold shadow-normal"
                : "text-stone-500 dark:text-white/60"
            }`}
          >
            ثبت‌نام
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-500 text-sm rounded-xl p-3 mb-4 text-center">{error}</div>
        )}
        {success && (
          <div className="bg-teal-50 text-teal-600 text-sm rounded-xl p-3 mb-4 text-center">{success}</div>
        )}

        {tab === "login" ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm text-stone-600 dark:text-white/80 mb-1.5">ایمیل</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="test@example.com"
                className="w-full h-11 px-4 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white outline-none focus:ring-2 focus:ring-brand-400"
              />
            </div>
            <div>
              <label className="block text-sm text-stone-600 dark:text-white/80 mb-1.5">رمز عبور</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 px-4 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white outline-none focus:ring-2 focus:ring-brand-400"
              />
            </div>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-x-2 text-stone-500 dark:text-white/60 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="accent-brand-400 w-4 h-4"
                />
                مرا به خاطر بسپار
              </label>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-teal-600 dark:bg-emerald-500 hover:bg-teal-700 dark:hover:bg-emerald-600 disabled:opacity-60 transition-colors text-white rounded-xl tracking-tightest"
            >
              {loading ? "در حال ورود..." : "ورود"}
            </button>
            <p className="text-xs text-stone-400 text-center">
              کاربر تستی: test@example.com / 123456
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm text-stone-600 dark:text-white/80 mb-1.5">نام</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="نام و نام خانوادگی"
                className="w-full h-11 px-4 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white outline-none focus:ring-2 focus:ring-brand-400"
              />
            </div>
            <div>
              <label className="block text-sm text-stone-600 dark:text-white/80 mb-1.5">ایمیل</label>
              <input
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="example@mail.com"
                className="w-full h-11 px-4 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white outline-none focus:ring-2 focus:ring-brand-400"
              />
            </div>
            <div>
              <label className="block text-sm text-stone-600 dark:text-white/80 mb-1.5">رمز عبور</label>
              <input
                type="password"
                required
                minLength={6}
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="حداقل ۶ کاراکتر"
                className="w-full h-11 px-4 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white outline-none focus:ring-2 focus:ring-brand-400"
              />
            </div>
            <div>
              <label className="block text-sm text-stone-600 dark:text-white/80 mb-1.5">می‌خوای چیکار کنی؟</label>
              <div className="flex gap-x-3">
                <button
                  type="button"
                  onClick={() => setRegRole("BUYER")}
                  className={`flex-1 h-11 rounded-xl text-sm transition-colors ${
                    regRole === "BUYER"
                      ? "bg-brand-400 text-white font-dana-bold"
                      : "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-white/70"
                  }`}
                >
                 خریدار هستم
                </button>
                <button
                  type="button"
                  onClick={() => setRegRole("SELLER")}
                  className={`flex-1 h-11 rounded-xl text-sm transition-colors ${
                    regRole === "SELLER"
                      ? "bg-brand-400 text-white font-dana-bold"
                      : "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-white/70"
                  }`}
                >
                 فروشنده هستم
                </button>
              </div>
              <p className="text-xs text-stone-400 mt-1.5">
                بعداً هم از پروفایلت می‌تونی این رو عوض کنی.
              </p>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-teal-600 dark:bg-emerald-500 hover:bg-teal-700 dark:hover:bg-emerald-600 disabled:opacity-60 transition-colors text-white rounded-xl tracking-tightest"
            >
              {loading ? "در حال ثبت‌نام..." : "ثبت‌نام"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
