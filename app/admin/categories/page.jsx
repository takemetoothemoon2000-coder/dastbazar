"use client";

import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/adminClient";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [newName, setNewName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  function loadCategories() {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data.categories || []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setError("");
    const res = await adminFetch("/api/categories", {
      method: "POST",
      body: JSON.stringify({ name: newName }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.message);
      return;
    }
    setCategories((prev) => [...prev, data.category].sort((a, b) => a.name.localeCompare(b.name)));
    setNewName("");
  }

  async function handleDelete(id) {
    if (!confirm("مطمئنی می‌خوای این دسته‌بندی رو حذف کنی؟")) return;
    const res = await adminFetch(`/api/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } else {
      alert("اگه محصولی از این دسته‌بندی استفاده می‌کنه، اول اونارو عوض کن.");
    }
  }

  return (
    <main className="container mx-auto px-4 py-10">
      <h1 className="text-xl font-dana-bold text-stone-800 dark:text-white mb-6">دسته‌بندی‌ها</h1>

      <form onSubmit={handleAdd} className="flex gap-x-2 mb-6 max-w-md">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="اسم دسته‌بندی جدید"
          required
          className="flex-1 h-11 px-4 rounded-xl bg-white dark:bg-stone-800 text-stone-700 dark:text-white outline-none shadow-normal"
        />
        <button type="submit" className="bg-teal-600 text-white rounded-xl px-5">افزودن</button>
      </form>

      {error && <div className="bg-red-50 text-red-500 text-sm rounded-xl p-3 mb-4 max-w-md">{error}</div>}

      {loading ? (
        <p className="text-stone-500 dark:text-white/60">در حال بارگذاری...</p>
      ) : (
        <div className="bg-white dark:bg-stone-800 shadow-normal rounded-2xl divide-y divide-stone-100 dark:divide-white/10 max-w-md">
          {categories.map((c) => (
            <div key={c.id} className="flex items-center justify-between px-5 py-3 text-sm text-stone-700 dark:text-white">
              {c.name}
              <button onClick={() => handleDelete(c.id)} className="text-red-500 hover:underline text-xs">
                حذف
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
