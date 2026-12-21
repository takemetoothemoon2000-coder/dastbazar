"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import SearchableSelect from "@/components/SearchableSelect";
import { iranProvinces } from "@/data/iranCities";

function ShopContent() {
  const searchParams = useSearchParams();
  const categoryFromUrl = searchParams.get("category");
  const queryFromUrl = searchParams.get("q");

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(categoryFromUrl || "");
  const [searchText, setSearchText] = useState(queryFromUrl || "");
  const [loading, setLoading] = useState(true);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyDiscounted, setOnlyDiscounted] = useState(false);
  const [onlyFreeShipping, setOnlyFreeShipping] = useState(false);
  const [activeCity, setActiveCity] = useState("");
  const [sortOrder, setSortOrder] = useState(""); // "" | "cheapest" | "priciest"

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data.categories || []));
  }, []);

  // اگه از هدر با یه دسته‌بندی یا سرچ خاص وارد این صفحه بشیم (مثلاً /shop?category=سفال یا /shop?q=کاسه)
  useEffect(() => {
    setActiveCategory(categoryFromUrl || "");
    setSearchText(queryFromUrl || "");
  }, [categoryFromUrl, queryFromUrl]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (activeCategory) params.set("category", activeCategory);
    if (activeCity) params.set("city", activeCity);
    const qs = params.toString();

    fetch(`/api/products${qs ? `?${qs}` : ""}`)
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []))
      .finally(() => setLoading(false));
  }, [activeCategory, activeCity]);

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => {
      if (searchText.trim() && !p.name.toLowerCase().includes(searchText.trim().toLowerCase())) return false;
      // وقتی stock خالیه (نامحدود)، همیشه موجود حساب می‌شه
      if (onlyInStock && p.stock !== null && p.stock <= 0) return false;
      if (onlyDiscounted && !(p.discountPrice && !p.negotiable)) return false;
      if (onlyFreeShipping && !p.freeShipping) return false;
      return true;
    });

    if (sortOrder === "cheapest") {
      list = [...list].sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
    } else if (sortOrder === "priciest") {
      list = [...list].sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
    }

    return list;
  }, [products, searchText, onlyInStock, onlyDiscounted, onlyFreeShipping, sortOrder]);

  return (
    <main className="container mx-auto px-4 lg:px-2.5 pt-4 md:pt-40 pb-16">
      <h1 className="text-xl md:text-2xl font-dana-bold text-stone-800 dark:text-white/90 mb-6">
        همه‌ی محصولات
      </h1>

      <div className="mb-6">
        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="جستجوی محصول..."
          className="w-full h-12 px-4 rounded-xl bg-white dark:bg-stone-700 shadow-normal text-stone-700 dark:text-white outline-none"
        />
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* سایدبار فیلترها */}
        <aside className="lg:w-64 shrink-0">
          <div className="bg-white dark:bg-stone-700 shadow-normal rounded-2xl p-5 space-y-6">

            <div>
              <h4 className="font-dana-bold text-stone-700 dark:text-white mb-3">دسته‌بندی</h4>
              <SearchableSelect
                value={activeCategory}
                onChange={setActiveCategory}
                options={categories.map((c) => c.name)}
                allLabel="همه محصولات"
                placeholder="جستجوی دسته‌بندی..."
              />
            </div>

            <div className="pt-5 border-t border-stone-100 dark:border-white/10">
              <h4 className="font-dana-bold text-stone-700 dark:text-white mb-3">استان / شهر</h4>
              <SearchableSelect
                value={activeCity}
                onChange={setActiveCity}
                options={iranProvinces.map((p) => ({ label: p.province, options: p.cities }))}
                allLabel="همه‌ی شهرها"
                placeholder="جستجوی شهر..."
              />
            </div>

            <div className="pt-5 border-t border-stone-100 dark:border-white/10">
              <h4 className="font-dana-bold text-stone-700 dark:text-white mb-3">مرتب‌سازی</h4>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white text-sm outline-none"
              >
                <option value="">جدیدترین</option>
                <option value="cheapest">ارزان‌ترین</option>
                <option value="priciest">گران‌ترین</option>
              </select>
            </div>

            <div className="pt-5 border-t border-stone-100 dark:border-white/10 space-y-3">
              <label className="flex items-center gap-x-2 cursor-pointer text-sm text-stone-600 dark:text-white/80">
                <input
                  type="checkbox"
                  checked={onlyDiscounted}
                  onChange={(e) => setOnlyDiscounted(e.target.checked)}
                  className="accent-brand-400 w-4 h-4"
                />
                فقط محصولات آف‌خورده
              </label>
              <label className="flex items-center gap-x-2 cursor-pointer text-sm text-stone-600 dark:text-white/80">
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="accent-brand-400 w-4 h-4"
                />
                فقط کالاهای موجود
              </label>
              <label className="flex items-center gap-x-2 cursor-pointer text-sm text-stone-600 dark:text-white/80">
                <input
                  type="checkbox"
                  checked={onlyFreeShipping}
                  onChange={(e) => setOnlyFreeShipping(e.target.checked)}
                  className="accent-brand-400 w-4 h-4"
                />
                فقط ارسال رایگان
              </label>
            </div>
          </div>
        </aside>

        {/* گرید محصولات */}
        <div className="flex-1">
          {loading ? (
            <p className="text-stone-500 dark:text-white/60">در حال بارگذاری...</p>
          ) : filteredProducts.length === 0 ? (
            <p className="text-stone-500 dark:text-white/60">محصولی با این فیلترها یافت نشد.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-5 items-stretch">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={null}>
      <ShopContent />
    </Suspense>
  );
}
