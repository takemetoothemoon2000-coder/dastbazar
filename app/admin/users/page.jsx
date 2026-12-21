"use client";

import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/adminClient";

const roleLabel = { BUYER: "خریدار", SELLER: "فروشنده", ADMIN: "مدیر" };

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    adminFetch("/api/users")
      .then((res) => res.json())
      .then((data) => setUsers(data.users || []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleVerified(user) {
    await adminFetch(`/api/users/${user.id}`, {
      method: "PATCH",
      body: JSON.stringify({ verified: !user.verified }),
    });
    load();
  }

  async function changeRole(user, role) {
    await adminFetch(`/api/users/${user.id}`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    });
    load();
  }

  async function handleDelete(user) {
    if (!confirm(`کاربر «${user.name}» حذف بشه؟`)) return;
    await adminFetch(`/api/users/${user.id}`, { method: "DELETE" });
    load();
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-xl font-dana-bold text-stone-800 dark:text-white mb-6">مدیریت کاربران</h1>

      {loading ? (
        <p className="text-stone-500 dark:text-white/60">در حال بارگذاری...</p>
      ) : (
        <div className="bg-white dark:bg-stone-700 shadow-normal rounded-2xl overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="text-stone-500 dark:text-white/60 border-b border-stone-100 dark:border-white/10">
              <tr>
                <th className="p-4">نام</th>
                <th className="p-4">ایمیل</th>
                <th className="p-4">نقش</th>
                <th className="p-4">محصولات</th>
                <th className="p-4">سفارش‌ها</th>
                <th className="p-4">تأیید شده</th>
                <th className="p-4">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-stone-50 dark:border-white/5 last:border-0">
                  <td className="p-4 text-stone-700 dark:text-white">{u.name}</td>
                  <td className="p-4 text-stone-500 dark:text-white/60">{u.email}</td>
                  <td className="p-4">
                    <select
                      value={u.role}
                      onChange={(e) => changeRole(u, e.target.value)}
                      className="bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white text-xs rounded-lg px-2 py-1.5 outline-none"
                    >
                      {Object.entries(roleLabel).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4 text-stone-500 dark:text-white/60">{u._count?.products ?? 0}</td>
                  <td className="p-4 text-stone-500 dark:text-white/60">{u._count?.orders ?? 0}</td>
                  <td className="p-4">
                    <button
                      onClick={() => toggleVerified(u)}
                      className={`text-xs rounded-lg px-2.5 py-1.5 ${
                        u.verified
                          ? "bg-teal-50 dark:bg-emerald-500/10 text-teal-600 dark:text-emerald-500"
                          : "bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-white/60"
                      }`}
                    >
                      {u.verified ? "تأیید شده ✓" : "تأیید نشده"}
                    </button>
                  </td>
                  <td className="p-4">
                    <button onClick={() => handleDelete(u)} className="text-red-500 text-xs">
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
