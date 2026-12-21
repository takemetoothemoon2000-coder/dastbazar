"use client";

import { useRouter } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { adminFetch } from "@/lib/adminClient";

export default function NewProductPage() {
  const router = useRouter();

  async function handleSubmit(form) {
    const res = await adminFetch("/api/products", {
      method: "POST",
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    router.push("/admin/products");
  }

  return (
    <main className="container mx-auto px-4 py-10">
      <h1 className="text-xl font-dana-bold text-stone-800 dark:text-white mb-6">افزودن محصول جدید</h1>
      <ProductForm onSubmit={handleSubmit} submitLabel="افزودن محصول" />
    </main>
  );
}
