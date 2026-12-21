"use client";

import { useEffect, useState } from "react";
import { getCurrentUser } from "@/lib/auth";
import { iranProvinces } from "@/data/iranCities";
import ImageUpload from "@/components/ImageUpload";

export default function ProfileForm({ showExperience = false }) {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", city: "", bio: "", avatar: "", experience: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const current = getCurrentUser();
    setUser(current);
    if (current) {
      setForm({
        name: current.name || "",
        phone: current.phone || "",
        city: current.city || "",
        bio: current.bio || "",
        avatar: current.avatar || "",
        experience: current.experience || "",
      });
    }
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setMessage("");

    const res = await fetch(`/api/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ selfId: user.id, ...form }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setMessage(data.message || "خطا در ذخیره‌سازی");
      return;
    }

    // کاربر ذخیره‌شده‌ی توی localStorage/sessionStorage رو هم به‌روز می‌کنیم
    // که هدر و بقیه‌ی صفحات اطلاعات جدید رو ببینن
    const updatedUser = { ...user, ...data.user };
    if (localStorage.getItem("user")) localStorage.setItem("user", JSON.stringify(updatedUser));
    if (sessionStorage.getItem("user")) sessionStorage.setItem("user", JSON.stringify(updatedUser));

    setMessage("پروفایل با موفقیت ذخیره شد");
  }

  if (!user) return null;

  return (
    <form onSubmit={handleSubmit} className="bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-5 md:p-6 max-w-xl space-y-4">
      <div>
        <label className="block text-sm text-stone-600 dark:text-white/70 mb-1">نام</label>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          className="w-full h-11 px-3 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white outline-none"
        />
      </div>
      <div>
        <label className="block text-sm text-stone-600 dark:text-white/70 mb-1">شماره تماس (برای تماس خریدارها)</label>
        <input
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="09xxxxxxxxx"
          className="w-full h-11 px-3 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white outline-none"
        />
      </div>
      <div>
        <label className="block text-sm text-stone-600 dark:text-white/70 mb-1">شهر</label>
        <select
          name="city"
          value={form.city}
          onChange={handleChange}
          className="w-full h-11 px-3 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white outline-none"
        >
          <option value="">انتخاب کنید</option>
          {iranProvinces.map((p) => (
            <optgroup key={p.province} label={p.province}>
              {p.cities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
      <ImageUpload
        label="عکس پروفایل"
        value={form.avatar}
        onChange={(avatar) => setForm((f) => ({ ...f, avatar }))}
      />
      <div>
        <label className="block text-sm text-stone-600 dark:text-white/70 mb-1">درباره‌ی من</label>
        <textarea
          name="bio"
          value={form.bio}
          onChange={handleChange}
          rows={4}
          className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white outline-none resize-none"
        />
      </div>

      {showExperience && (
        <div>
          <label className="block text-sm text-stone-600 dark:text-white/70 mb-1">
            سابقه کار / رزومه کوتاه (توی پروفایل عمومی فروشندگیت نشون داده می‌شه)
          </label>
          <textarea
            name="experience"
            value={form.experience}
            onChange={handleChange}
            rows={4}
            placeholder="مثلاً: ۸ سال سابقه‌ی سفالگری سنتی در لالجین، شاگرد استاد..."
            className="w-full px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white outline-none resize-none"
          />
        </div>
      )}

      {message && <p className="text-sm text-teal-600 dark:text-emerald-400">{message}</p>}

      <button
        type="submit"
        disabled={loading}
        className="bg-brand-400 hover:bg-brand-500 disabled:opacity-60 text-white rounded-xl px-6 py-2.5 text-sm"
      >
        {loading ? "در حال ذخیره..." : "ذخیره‌ی تغییرات"}
      </button>
    </form>
  );
}
