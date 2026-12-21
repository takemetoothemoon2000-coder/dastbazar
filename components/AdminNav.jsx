"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearAdminToken } from "@/lib/adminClient";

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/admin/login") return null;

  function handleLogout() {
    clearAdminToken();
    router.push("/admin/login");
  }

  const links = [
    { href: "/admin", label: "داشبورد" },
    { href: "/admin/products", label: "محصولات" },
    { href: "/admin/categories", label: "دسته‌بندی‌ها" },
    { href: "/admin/orders", label: "سفارش‌ها" },
    { href: "/admin/users", label: "کاربران" },
  ];

  return (
    <header className="bg-stone-800 text-white sticky top-0 z-40 md:w-60 md:shrink-0 md:h-screen">
      <div className="px-4 flex items-center justify-between h-16 gap-x-3 md:flex-col md:items-stretch md:justify-start md:h-full md:py-6 md:gap-y-6">
        <div className="flex items-center gap-x-6 min-w-0 overflow-x-auto md:flex-col md:items-stretch md:gap-y-6 md:flex-1">
          <span className="font-dana-bold text-brand-400 shrink-0">پنل مدیریتی</span>
          <nav className="flex items-center gap-x-4 text-sm md:flex-col md:items-stretch md:gap-y-4">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`shrink-0 ${pathname === l.href ? "text-brand-400 font-dana-bold" : "text-white/70 hover:text-white"}`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-x-4 shrink-0 md:flex-col md:items-start md:gap-y-3">
          <Link href="/" className="text-xs text-white/60 hover:text-white hidden sm:inline">
            بازگشت به سایت
          </Link>
          <button onClick={handleLogout} className="text-xs bg-red-500/80 hover:bg-red-500 px-3 py-1.5 rounded-lg">
            خروج
          </button>
        </div>
      </div>
    </header>
  );
}
