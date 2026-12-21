"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { getCurrentUser } from "@/lib/auth";

export default function EditSellerProductPage({ params }) {
  const router = useRouter();
  const [initialValues, setInitialValues] = useState(null);
  const [notAllowed, setNotAllowed] = useState(false);

  useEffect(() => {
    const user = getCurrentUser();
    fetch(`/api/products/${params.id}`)
      .then((res) => res.json())
      .then((data) => {
        const p = data.product;
        if (!user || p.sellerId !== user.id) {
          setNotAllowed(true);
          return;
        }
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
    const user = getCurrentUser();
    const res = await fetch(`/api/products/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, sellerId: user.id }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    router.push("/seller/products");
  }

  if (notAllowed) {
    return (
      <main className="container mx-auto px-4 lg:px-2.5 py-10">
        <p className="text-red-500">این محصول مال تو نیست، نمی‌تونی ویرایشش کنی.</p>
      </main>
    );
  }

  if (!initialValues) {
    return (
      <main className="container mx-auto px-4 lg:px-2.5 py-10">
        <p className="text-stone-500 dark:text-white/60">در حال بارگذاری...</p>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 lg:px-2.5 py-6 md:py-8">
      <h1 className="text-xl font-dana-bold text-stone-800 dark:text-white mb-6">ویرایش محصول</h1>
      <ProductForm initialValues={initialValues} onSubmit={handleSubmit} submitLabel="ذخیره تغییرات" />
    </main>
  );
}
