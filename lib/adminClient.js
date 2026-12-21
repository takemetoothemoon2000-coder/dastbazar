"use client";

const KEY = "adminToken";

export function getAdminToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(KEY);
}

export function setAdminToken(token) {
  localStorage.setItem(KEY, token);
}

export function clearAdminToken() {
  localStorage.removeItem(KEY);
}

// یه fetch آماده که همیشه هدر توکن مدیر رو اضافه می‌کنه —
// برای تمیز نگه‌داشتن کد صفحات ادمین.
export async function adminFetch(url, options = {}) {
  const token = getAdminToken();
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "x-admin-token": token || "",
      ...(options.headers || {}),
    },
  });
  return res;
}
