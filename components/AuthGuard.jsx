"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

// همون الگوی AdminGuard، فقط به‌جای چک کردن توکن ادمین، لاگین‌بودن کاربر عادی رو چک می‌کنه.
// برای پنل فروشنده (/seller) و پنل خریدار (/account) استفاده می‌شه.
export default function AuthGuard({ children, redirectTo = "/login" }) {
  const pathname = usePathname();
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const current = getCurrentUser();
    if (!current) {
      router.replace(redirectTo);
      return;
    }
    setUser(current);
    setChecked(true);
  }, [pathname, router, redirectTo]);

  if (!checked) return null;

  return typeof children === "function" ? children(user) : children;
}
