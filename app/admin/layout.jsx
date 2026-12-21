import AdminGuard from "@/components/AdminGuard";
import AdminNav from "@/components/AdminNav";

export const metadata = {
  title: "پنل مدیریتی | بازار دست‌ساز",
};

export default function AdminLayout({ children }) {
  return (
    <AdminGuard>
      <div className="min-h-screen md:flex bg-stone-100 dark:bg-stone-900">
        <AdminNav />
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </AdminGuard>
  );
}
