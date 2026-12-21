"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getAdminToken } from "@/lib/adminClient";

export default function AdminGuard({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (pathname === "/admin/login") {
      setChecked(true);
      return;
    }
    const token = getAdminToken();
    if (!token) {
      router.replace("/admin/login");
      return;
    }
    setChecked(true);
  }, [pathname, router]);

  // تا وقتی چک نشده، چیزی نشون نده (از دیدن لحظه‌ای محتوای محافظت‌شده جلوگیری می‌کنه)
  if (!checked) return null;

  return children;
}
