"use client";

import { useRouter } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { getCurrentUser } from "@/lib/auth";

export default function NewSellerProductPage() {
  const router = useRouter();

  async function handleSubmit(form) {
    const user = getCurrentUser();
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, sellerId: user.id }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    router.push("/seller/products");
  }

  return (
    <main className="container mx-auto px-4 lg:px-2.5 py-6 md:py-8">
      <h1 className="text-xl font-dana-bold text-stone-800 dark:text-white mb-6">ثبت محصول جدید</h1>
      <ProductForm onSubmit={handleSubmit} submitLabel="ثبت محصول" />
    </main>
  );
}
