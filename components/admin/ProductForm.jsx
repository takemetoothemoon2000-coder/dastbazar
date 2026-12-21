"use client";

import { useEffect, useState } from "react";
import { iranProvinces } from "@/data/iranCities";
import ImageUpload from "@/components/ImageUpload";

export default function ProductForm({ initialValues, onSubmit, submitLabel }) {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(
    initialValues || {
      name: "",
      description: "",
      price: "",
      negotiable: false,
      discountPrice: "",
      image: "",
      images: "",
      category: "",
      city: "",
      stock: "",
      freeShipping: false,
    }
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data.categories || []));
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleCheckbox(e) {
    setForm({ ...form, [e.target.name]: e.target.checked });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!form.image) {
      setError("عکس اصلی محصول رو انتخاب کنید");
      return;
    }
    setLoading(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err.message || "خطایی رخ داد");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white dark:bg-stone-800 shadow-normal rounded-2xl p-6 space-y-4 max-w-xl">
      {error && <div className="bg-red-50 text-red-500 text-sm rounded-xl p-3">{error}</div>}

      <div>
        <label className="block text-sm text-stone-600 dark:text-white/80 mb-1.5">نام محصول</label>
        <input
          name="name"
          required
          value={form.name}
          onChange={handleChange}
          className="w-full h-11 px-4 rounded-xl bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-white outline-none"
        />
      </div>

      <div>
        <label className="block text-sm text-stone-600 dark:text-white/80 mb-1.5">توضیحات</label>
        <textarea
          name="description"
          required
          rows={3}
          value={form.description}
          onChange={handleChange}
          className="w-full px-4 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-white outline-none"
        />
      </div>

      <label className="flex items-center gap-x-2 cursor-pointer text-sm text-stone-600 dark:text-white/80">
        <input
          type="checkbox"
          name="negotiable"
          checked={!!form.negotiable}
          onChange={handleCheckbox}
          className="accent-brand-400 w-4 h-4"
        />
        قیمت توافقی (به‌جای عدد، «قیمت توافقی» به خریدار نشون داده می‌شه)
      </label>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-stone-600 dark:text-white/80 mb-1.5">
            {form.negotiable ? "قیمت پایه (فقط برای مرتب‌سازی، به خریدار نشون داده نمی‌شه)" : "قیمت (تومان)"}
          </label>
          <input
            type="number"
            name="price"
            required
            value={form.price}
            onChange={handleChange}
            className="w-full h-11 px-4 rounded-xl bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-white outline-none"
          />
        </div>
        {!form.negotiable && (
          <div>
            <label className="block text-sm text-stone-600 dark:text-white/80 mb-1.5">قیمت با تخفیف (اختیاری)</label>
            <input
              type="number"
              name="discountPrice"
              value={form.discountPrice}
              onChange={handleChange}
              className="w-full h-11 px-4 rounded-xl bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-white outline-none"
            />
          </div>
        )}
      </div>

      <ImageUpload
        label="عکس اصلی محصول"
        value={form.image}
        onChange={(image) => setForm((f) => ({ ...f, image }))}
      />

      <ImageUpload
        label="عکس‌های اضافه (اختیاری)"
        multiple
        value={form.images}
        onChange={(images) => setForm((f) => ({ ...f, images }))}
      />

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-stone-600 dark:text-white/80 mb-1.5">دسته‌بندی</label>
          <select
            name="category"
            required
            value={form.category}
            onChange={handleChange}
            className="w-full h-11 px-4 rounded-xl bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-white outline-none"
          >
            <option value="">انتخاب کنید</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-stone-600 dark:text-white/80 mb-1.5">شهر</label>
          <select
            name="city"
            required
            value={form.city}
            onChange={handleChange}
            className="w-full h-11 px-4 rounded-xl bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-white outline-none"
          >
            <option value="">انتخاب کنید</option>
            {iranProvinces.map((p) => (
              <optgroup key={p.province} label={p.province}>
                {p.cities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="flex items-center gap-x-2 cursor-pointer text-sm text-stone-600 dark:text-white/80 mb-2">
          <input
            type="checkbox"
            checked={form.stock === ""}
            onChange={(e) => setForm({ ...form, stock: e.target.checked ? "" : "1" })}
            className="accent-brand-400 w-4 h-4"
          />
          موجودی رو مشخص نمی‌کنم (نامحدود / سفارشی)
        </label>
        {form.stock !== "" && (
          <>
            <label className="block text-sm text-stone-600 dark:text-white/80 mb-1.5">تعداد موجودی</label>
            <input
              type="number"
              name="stock"
              value={form.stock}
              onChange={handleChange}
              className="w-full h-11 px-4 rounded-xl bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-white outline-none"
            />
          </>
        )}
      </div>

      <label className="flex items-center gap-x-2 cursor-pointer text-sm text-stone-600 dark:text-white/80">
        <input
          type="checkbox"
          name="freeShipping"
          checked={!!form.freeShipping}
          onChange={handleCheckbox}
          className="accent-brand-400 w-4 h-4"
        />
        ارسال رایگان (توی فیلتر «فقط ارسال رایگان» فروشگاه نشون داده می‌شه)
      </label>

      <p className="text-xs text-stone-400 dark:text-white/40">
        «محصولات ویژه»ی صفحه اصلی دیگه دستی نیست — خودکار بر اساس بیشترین فروش و بالاترین امتیاز انتخاب می‌شه.
      </p>

      <button
        type="submit"
        disabled={loading}
        className="w-full h-11 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white rounded-xl"
      >
        {loading ? "در حال ذخیره..." : submitLabel}
      </button>
    </form>
  );
}
