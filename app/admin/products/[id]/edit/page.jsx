"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { adminFetch } from "@/lib/adminClient";

export default function EditProductPage({ params }) {
  const router = useRouter();
  const [initialValues, setInitialValues] = useState(null);

  useEffect(() => {
    fetch(`/api/products/${params.id}`)
      .then((res) => res.json())
      .then((data) => {
        const p = data.product;
        setInitialValues({
          name: p.name,
          description: p.description,
          price: p.price,
          discountPrice: p.discountPrice ?? "",
          negotiable: !!p.negotiable,
          freeShipping: !!p.freeShipping,
          image: p.image,
          images: p.images || "",
          category: p.category,
          city: p.city || "",
          stock: p.stock === null ? "" : String(p.stock),
        });
      });
  }, [params.id]);

  async function handleSubmit(form) {
    const res = await adminFetch(`/api/products/${params.id}`, {
      method: "PUT",
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    router.push("/admin/products");
  }

  if (!initialValues) {
    return (
      <main className="container mx-auto px-4 py-10">
        <p className="text-stone-500 dark:text-white/60">در حال بارگذاری...</p>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-10">
      <h1 className="text-xl font-dana-bold text-stone-800 dark:text-white mb-6">ویرایش محصول</h1>
      <ProductForm initialValues={initialValues} onSubmit={handleSubmit} submitLabel="ذخیره تغییرات" />
    </main>
  );
}
