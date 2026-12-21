import Link from "next/link";

export default function AdminDashboard() {
  return (
    <main className="container mx-auto px-4 py-10">
      <h1 className="text-xl font-dana-bold text-stone-800 dark:text-white mb-6">داشبورد مدیریت</h1>
      <div className="grid sm:grid-cols-3 gap-4">
        <Link href="/admin/products" className="bg-white dark:bg-stone-800 shadow-normal rounded-2xl p-6 hover:shadow-lg transition-shadow">
          <h3 className="font-dana-bold text-stone-800 dark:text-white mb-1">محصولات</h3>
          <p className="text-sm text-stone-500 dark:text-white/60">افزودن، ویرایش و حذف محصولات</p>
        </Link>
        <Link href="/admin/categories" className="bg-white dark:bg-stone-800 shadow-normal rounded-2xl p-6 hover:shadow-lg transition-shadow">
          <h3 className="font-dana-bold text-stone-800 dark:text-white mb-1">دسته‌بندی‌ها</h3>
          <p className="text-sm text-stone-500 dark:text-white/60">مدیریت دسته‌بندی‌های فروشگاه</p>
        </Link>
        <Link href="/admin/orders" className="bg-white dark:bg-stone-800 shadow-normal rounded-2xl p-6 hover:shadow-lg transition-shadow">
          <h3 className="font-dana-bold text-stone-800 dark:text-white mb-1">سفارش‌ها</h3>
          <p className="text-sm text-stone-500 dark:text-white/60">بررسی و تغییر وضعیت سفارش‌ها</p>
        </Link>
      </div>
    </main>
  );
}
