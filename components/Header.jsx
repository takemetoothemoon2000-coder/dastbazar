"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useTheme } from "@/context/ThemeContext";
import { getCurrentUser, logout } from "@/lib/auth";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [navOpen, setNavOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState(null);
  const [categories, setCategories] = useState([]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
  }

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data.categories || []));
  }, []);

  // باگ قبلی: هدر فقط یک‌بار موقع mount شدن، لاگین‌بودن کاربر رو چک می‌کرد.
  // چون هدر توی layout.jsx هست و صفحات دیگه فقط عوض می‌شن (بدون رفرش کامل)،
  // این useEffect یک‌بار اجرا می‌شد و بعد از لاگین/خروج، هدر هیچ‌وقت
  // خودش رو آپدیت نمی‌کرد. با اضافه کردن pathname به وابستگی‌ها،
  // هر بار مسیر عوض می‌شه (مثلاً بعد از لاگین که router.push("/") می‌زنه)
  // وضعیت کاربر دوباره از localStorage/sessionStorage خونده می‌شه.
  useEffect(() => {
    setUser(getCurrentUser());
  }, [pathname]);

  function handleLogout() {
    logout();
    setUser(null);
    window.location.href = "/";
  }

  const { items, totalCount, totalPrice } = useCart();
  const { dark, toggleTheme } = useTheme();

  // پنل مدیریتی هدر خودش (AdminNav) رو داره؛ هدر سایت (با سبد خرید/ورود و...)
  // نباید اونجا نشون داده بشه. این چک باید بعد از همه‌ی هوک‌ها باشه چون
  // قانون هوک‌های ری‌اکت می‌گه هوک‌ها باید توی هر رندر، دقیقاً به همون ترتیب
  // اجرا بشن — نمی‌شه با یه if زودتر از اجرا شدنشون return کرد.
  if (pathname?.startsWith("/admin") || pathname?.startsWith("/seller") || pathname?.startsWith("/account")) return null;

  const firstItems = items.slice(0, 3);

  return (
    <>
      {/* ================= هدر دسکتاپ ================= */}
      <header className="fixed top-4 right-0 left-0 hidden md:flex items-center w-[95%] lg:w-[90%] mx-auto h-20 lg:h-24 px-6 lg:px-10 rounded-3xl bg-black/50 backdrop-blur-md z-50">
        <div className="flex justify-between items-center w-full">
          <nav className="flex gap-x-6 lg:gap-x-9 items-center h-14">
            <Link href="/" className="shrink-0 flex items-center gap-x-2">
              <img src="/images/honara-logo-small.webp" width={120} height={100} className="w-20 h-14 "/>

            </Link>
            <ul className="flex gap-x-3 lg:gap-x-9 text-lg text-stone-300 tracking-tightest">
              <li className="font-dana-bold text-brand-200">
                <Link href="/">صفحه اصلی</Link>
              </li>
              <li className="relative group">
                <Link href="/shop" className="group-hover:text-brand-400 transition-all">فروشگاه</Link>
                <div className="absolute top-full opacity-0 invisible group-hover:opacity-100 group-hover:visible
                  w-64 p-6 space-y-3 bg-white dark:bg-stone-700 text-sm text-stone-700 dark:text-white
                  border-t-[3px] border-t-brand-400 rounded-2xl shadow-normal transition-all">
                  <Link href="/shop" className="block hover:text-brand-400 font-dana-bold">همه محصولات</Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/shop?category=${encodeURIComponent(cat.name)}`}
                      className="block hover:text-brand-400"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </li>
            </ul>
          </nav>

          <div className="flex text-brand-200 items-center gap-x-4 lg:gap-x-5">
            <div className="relative">
              {searchOpen ? (
                <form onSubmit={handleSearchSubmit} className="flex items-center">
                  <input
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onBlur={() => !searchQuery && setSearchOpen(false)}
                    placeholder="جستجوی محصول..."
                    className="w-40 lg:w-56 h-10 px-3 rounded-xl bg-white/10 text-white placeholder-white/50 text-sm outline-none"
                  />
                </form>
              ) : (
                <button onClick={() => setSearchOpen(true)} className="py-3 block" aria-label="جستجو">
                  <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                  </svg>
                </button>
              )}
            </div>

            <div className="relative group">
              <Link href="/cart" className="py-3 block relative">
                <svg className="w-8 h-8"><use href="#shopping-cart"></use></svg>
                {totalCount > 0 && (
                  <span className="absolute -top-1 -left-1 bg-teal-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                    {totalCount}
                  </span>
                )}
              </Link>

              <div className="absolute top-full opacity-0 invisible group-hover:opacity-100 group-hover:visible left-0
                w-[360px] p-5 dark:bg-stone-700 text-base bg-white
                border-t-[3px] border-t-brand-400 rounded-2xl shadow-normal transition-all">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-400">{totalCount} مورد</span>
                  <Link href="/cart" className="flex items-center text-brand-400">
                    مشاهده سبد خرید
                    <svg className="w-5 h-5"><use href="#chevron-left"></use></svg>
                  </Link>
                </div>

                {firstItems.length === 0 ? (
                  <p className="text-sm text-stone-500 dark:text-white/60 py-5 text-center">سبد خرید خالی است</p>
                ) : (
                  <div className="divide-y divide-stone-100 dark:divide-white/10 child:py-4">
                    {firstItems.map((item) => (
                      <div key={item.id} className="flex gap-x-2.5">
                        <div className="relative w-16 h-16 shrink-0">
                          <Image src={item.image} alt={item.name} fill className="object-contain" sizes="64px" />
                        </div>
                        <div className="flex flex-col justify-between">
                          <h4 className="text-stone-700 dark:text-white text-sm line-clamp-2">{item.name}</h4>
                          <div className="text-stone-700 dark:text-white font-dana-bold text-sm">
                            {(item.price * item.quantity).toLocaleString("fa-IR")}
                            <span className="text-xs font-dana-regular"> تومان</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {items.length > 0 && (
                  <div className="flex justify-between mt-4">
                    <div>
                      <span className="text-stone-400 text-xs">مبلغ قابل پرداخت</span>
                      <div className="text-stone-700 dark:text-white font-dana-bold">
                        {totalPrice.toLocaleString("fa-IR")}
                        <span className="text-sm font-dana-regular"> تومان</span>
                      </div>
                    </div>
                    <Link href="/cart" className="flex items-center justify-center bg-teal-600 dark:bg-emerald-500 text-white rounded-xl w-32 h-11">
                      ثبت سفارش
                    </Link>
                  </div>
                )}
              </div>
            </div>

            <button onClick={toggleTheme} aria-label="تغییر تم">
              <svg className="w-7 h-7"><use href={dark ? "#sun" : "#moon"}></use></svg>
            </button>

            <span className="block bg-white/20 w-px h-10"></span>

            {user ? (
              <div className="flex items-center gap-x-3">
                {user.role === "SELLER" && (
                  <Link href="/seller" className="flex gap-x-2 items-center">
                    <svg className="w-6 h-6"><use href="#briefcase"></use></svg>
                    <span className="hidden xl:inline-block">پنل فروش</span>
                  </Link>
                )}
                <Link href="/account" className="flex gap-x-2 items-center">
                  <svg className="w-6 h-6"><use href="#document-text"></use></svg>
                  <span className="hidden xl:inline-block">پنل من</span>
                </Link>
                <button onClick={handleLogout} className="text-xs opacity-80 hover:opacity-100">
                  خروج
                </button>
              </div>
            ) : (
              <Link href="/login" className="flex gap-x-2 items-center">
                <svg className="w-7 h-7"><use href="#arrow-left-on-rect"></use></svg>
                <span className="hidden xl:inline-block">ورود | ثبت‌نام</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* ================= هدر موبایل ================= */}
      <header className="flex md:hidden items-center justify-between h-16 px-4 bg-white dark:bg-stone-700 sticky top-0 z-40">
        <button onClick={() => setNavOpen(true)} aria-label="باز کردن منو">
          <svg className="w-6 h-6 text-stone-700 dark:text-white"><use href="#bars-3"></use></svg>
        </button>
        <Link href="/">
              <img src="/images/honaralogo.png" className="w-28 h-10"/>
        </Link>
        <button onClick={() => setCartOpen(true)} className="relative" aria-label="سبد خرید">
          <svg className="w-6 h-6 text-stone-700 dark:text-white"><use href="#shopping-cart"></use></svg>
          {totalCount > 0 && (
            <span className="absolute -top-2 -left-2 bg-teal-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
              {totalCount}
            </span>
          )}
        </button>
      </header>

      {/* نوار جستجوی موبایل — همیشه زیر هدر موبایل نمایش داده می‌شه */}
      <form
        onSubmit={handleSearchSubmit}
        className="md:hidden flex items-center gap-x-2 px-4 py-2 bg-white dark:bg-stone-700 border-t border-stone-100 dark:border-white/10 sticky top-16 z-30"
      >
        <svg className="w-5 h-5 text-stone-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
        </svg>
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="جستجوی محصول..."
          className="flex-1 h-9 bg-transparent text-stone-700 dark:text-white text-sm outline-none"
        />
      </form>

      {/* منوی کشویی راست (موبایل) */}
      <div className={`fixed top-0 bottom-0 right-0 w-64 max-w-[80%] min-h-screen pt-3 px-4 bg-white dark:bg-stone-700 z-50 transition-transform overflow-y-auto md:hidden ${navOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between mb-6 pb-5 pt-2 border-b border-b-stone-200 dark:border-b-white/20">
          <div className="flex items-center justify-center gap-x-2">
            <img src="/images/honaralogo3.png" className="w-28 h-10 "/>
          </div>
          <button onClick={() => setNavOpen(false)} aria-label="بستن منو">
            <svg className="w-5 h-5 text-stone-600 dark:text-white"><use href="#x-mark"></use></svg>
          </button>
        </div>

        <div className="flex items-center pr-2.5 h-10 bg-brand-200/20 text-brand-400 rounded-md mb-4">
          <Link href="/" onClick={() => setNavOpen(false)} className="flex items-center gap-x-2">
            <svg className="w-5 h-5"><use href="#home"></use></svg> صفحه اصلی
          </Link>
        </div>

        <ul className="space-y-6 text-stone-700 dark:text-white">
          <li>
            <div className="flex items-center justify-between">
              <Link href="/shop" onClick={() => setNavOpen(false)} className="flex items-center gap-x-2">
                <svg className="w-5 h-5"><use href="#shopping-cart"></use></svg> فروشگاه
              </Link>
              <button onClick={() => setSubmenuOpen((s) => !s)}>
                <svg className="w-5 h-5"><use href="#chevron-down"></use></svg>
              </button>
            </div>
            {submenuOpen && (
              <div className="flex flex-col gap-y-3 pr-7 mt-3 text-sm text-stone-600 dark:text-white/80">
                <Link href="/shop" onClick={() => setNavOpen(false)} className="font-dana-bold">همه محصولات</Link>
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/shop?category=${encodeURIComponent(cat.name)}`}
                    onClick={() => setNavOpen(false)}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </li>
        </ul>

        <div className="flex flex-col items-start gap-y-6 py-8 mt-8 pr-2.5 border-t border-t-stone-200 dark:border-t-white/20 text-brand-400">
          {user ? (
            <>
              {user.role === "SELLER" && (
                <Link href="/seller" onClick={() => setNavOpen(false)} className="inline-flex items-center gap-x-2">
                  <svg className="w-5 h-5"><use href="#briefcase"></use></svg> پنل فروش
                </Link>
              )}
              <Link href="/account" onClick={() => setNavOpen(false)} className="inline-flex items-center gap-x-2">
                <svg className="w-5 h-5"><use href="#document-text"></use></svg> پنل من
              </Link>
              <button onClick={handleLogout} className="inline-flex items-center gap-x-2">
                خروج از حساب
              </button>
            </>
          ) : (
            <Link href="/login" onClick={() => setNavOpen(false)} className="inline-flex items-center gap-x-2">
              <svg className="w-5 h-5"><use href="#arrow-left-on-rect"></use></svg> ورود | ثبت‌نام
            </Link>
          )}
          <button onClick={toggleTheme} className="flex items-center gap-x-2">
            <svg className="w-5 h-5"><use href={dark ? "#sun" : "#moon"}></use></svg> تغییر تم
          </button>
        </div>
      </div>

      {/* سبد خرید کشویی چپ (موبایل) */}
      <div className={`fixed top-0 bottom-0 left-0 w-72 max-w-[85%] min-h-screen pt-5 px-4 bg-white dark:bg-stone-700 z-50 transition-transform flex flex-col md:hidden ${cartOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between pb-5 mb-5 border-b border-b-stone-200 dark:border-b-white/20">
          <button onClick={() => setCartOpen(false)} aria-label="بستن سبد خرید">
            <svg className="w-5 h-5 text-stone-600 dark:text-white"><use href="#x-mark"></use></svg>
          </button>
          <span className="text-stone-700 dark:text-white">سبد خرید</span>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-stone-100 dark:divide-white/10 child:py-4">
          {items.length === 0 ? (
            <p className="text-sm text-stone-500 dark:text-white/60 text-center py-10">سبد خرید خالی است</p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex gap-x-2.5 py-4">
                <div className="relative w-16 h-16 shrink-0">
                  <Image src={item.image} alt={item.name} fill className="object-contain" sizes="64px" />
                </div>
                <div className="flex flex-col justify-between">
                  <h4 className="text-stone-700 dark:text-white text-sm line-clamp-2">{item.name}</h4>
                  <div className="text-stone-700 dark:text-white font-dana-bold text-sm">
                    {(item.price * item.quantity).toLocaleString("fa-IR")}
                    <span className="text-xs font-dana-regular"> تومان</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="flex justify-between items-center mb-8 pt-4 border-t border-stone-100 dark:border-white/10">
            <Link href="/cart" onClick={() => setCartOpen(false)} className="flex items-center justify-center bg-teal-600 dark:bg-emerald-500 text-white rounded-xl w-28 h-11">
              ثبت سفارش
            </Link>
            <div>
              <span className="text-stone-400 text-xs block">مبلغ قابل پرداخت</span>
              <div className="text-stone-700 dark:text-white font-dana-bold">
                {totalPrice.toLocaleString("fa-IR")}
                <span className="text-xs font-dana-regular"> تومان</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {(navOpen || cartOpen) && (
        <div
          className="fixed inset-0 bg-black/30 z-40 md:hidden"
          onClick={() => { setNavOpen(false); setCartOpen(false); }}
        />
      )}
    </>
  );
}
