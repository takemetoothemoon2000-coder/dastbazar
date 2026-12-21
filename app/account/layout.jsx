import AuthGuard from "@/components/AuthGuard";
import DashboardNav from "@/components/DashboardNav";

export const metadata = {
  title: "پنل خریدار | بازار دست‌ساز",
};

const links = [
  { href: "/account", label: "داشبورد" },
  { href: "/account/orders", label: "خریدهای من" },
  { href: "/account/favorites", label: "علاقه‌مندی‌ها" },
  { href: "/account/following", label: "فروشنده‌ها" },
  { href: "/account/profile", label: "پروفایل" },
];

export default function AccountLayout({ children }) {
  return (
    <AuthGuard>
      <div className="min-h-screen md:flex bg-stone-100 dark:bg-stone-900">
        <DashboardNav title="پنل خریدار" links={links} />
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </AuthGuard>
  );
}
