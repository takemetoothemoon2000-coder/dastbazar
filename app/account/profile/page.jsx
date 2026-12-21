import ProfileForm from "@/components/ProfileForm";

export default function BuyerProfilePage() {
  return (
    <main className="container mx-auto px-4 lg:px-2.5 py-6 md:py-8">
      <h1 className="text-xl md:text-2xl font-dana-bold text-stone-800 dark:text-white/90 mb-6">پروفایل من</h1>
      <ProfileForm />
    </main>
  );
}
