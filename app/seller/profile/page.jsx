import ProfileForm from "@/components/ProfileForm";

export default function SellerProfilePage() {
  return (
    <main className="container mx-auto px-4 lg:px-2.5 py-6 md:py-8">
      <h1 className="text-xl md:text-2xl font-dana-bold text-stone-800 dark:text-white/90 mb-1">پروفایل فروشنده</h1>
      <p className="text-stone-500 dark:text-white/60 mb-6">
        این اطلاعات توی پروفایل عمومی فروشندگی‌ات به خریدارها نشون داده می‌شه.
      </p>
      <ProfileForm showExperience />
    </main>
  );
}
