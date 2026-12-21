import AuthGuard from "@/components/AuthGuard";
import DashboardNav from "@/components/DashboardNav";

export const metadata = {
  title: "پنل فروشنده | بازار دست‌ساز",
};

const links = [
  { href: "/seller", label: "داشبورد" },
  { href: "/seller/products", label: "محصولات من" },
  { href: "/seller/products/new", label: "ثبت محصول جدید" },
  { href: "/seller/orders", label: "سفارش‌ها" },
  { href: "/seller/custom-requests", label: "درخواست‌های سفارشی" },
  { href: "/seller/profile", label: "پروفایل" },
];

export default function SellerLayout({ children }) {
  return (
    <AuthGuard>
      <div className="min-h-screen md:flex bg-stone-100 dark:bg-stone-900">
        <DashboardNav title="پنل فروشنده" links={links} />
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </AuthGuard>
  );
}
