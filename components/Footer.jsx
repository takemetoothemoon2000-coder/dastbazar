"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin") || pathname?.startsWith("/seller") || pathname?.startsWith("/account")) return null;

  return (
    <footer className="bg-stone-700 text-stone-400 shrink-0">
      <div className="container mx-auto px-4 lg:px-10 py-10 grid gap-8 md:grid-cols-3">
        <div className="space-y-4">
          <div className="flex items-center gap-x-2">
            <img src="/images/honaralogo3.png" className="w-24 h-10 text-stone-300"/>
          </div>
          <p className="text-sm leading-7">
            مکانی برای دیده‌شدن هنر دست‌های ایرانی؛ خرید و فروش مستقیم و بدون واسطه.
          </p>
        </div>

        <div>
          <div className="text-stone-200 mb-4">دسترسی سریع</div>
          <ul className="space-y-2 text-sm">
            <li><Link href="/shop" className="hover:text-brand-400">فروشگاه</Link></li>
            <li><Link href="/cart" className="hover:text-brand-400">سبد خرید</Link></li>
            <li><Link href="/seller" className="hover:text-brand-400">فروشنده شوید</Link></li>
            <li><Link href="/login" className="hover:text-brand-400">ورود | ثبت‌نام</Link></li>
          </ul>
        </div>

        <div>
          <div className="text-stone-200 mb-4">در ارتباط باشیم</div>
          <p className="text-sm mb-2">طراحی شده توسط زهرا رئیس عبداللهی</p>
          <p className="text-sm text-brand-400 mb-4">info@dastbazar.ir</p>
          <div className="flex gap-x-3">
            <a href="https://t.me/Zhrreisa" target="_blank" rel="noopener noreferrer" className="flex items-center hover:text-brand-400">
              <span dir="ltr">@Zhrreisa</span>
            </a>
            <a href="https://t.me/Zhrreisa" target="_blank" rel="noopener noreferrer" aria-label="تلگرام" className="inline-flex items-center gap-x-2 border border-brand-400 rounded-xl text-brand-400 p-2 hover:bg-brand-400/80 hover:text-stone-700 transition-colors">
              <svg className="w-5 h-5"><use href="#telegram"></use></svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
