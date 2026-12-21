"use client";

// چون هم localStorage (با «مرا به خاطر بسپار») و هم sessionStorage استفاده کردیم،
// این تابع هردو رو چک می‌کنه و کاربر لاگین‌شده رو برمی‌گردونه (یا null).
export function getCurrentUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("user") || sessionStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
}
