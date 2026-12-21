"use client";

import { useState } from "react";
import Image from "next/image";

export default function ProductGallery({ image, images, alt }) {
  const extra = images ? images.split(",").map((s) => s.trim()).filter(Boolean) : [];
  const all = [image, ...extra];
  const [active, setActive] = useState(all[0]);

  return (
    <div>
      <div className="relative bg-stone-100 dark:bg-stone-800 rounded-2xl aspect-square">
        <Image src={active} alt={alt} fill className="object-contain p-8" sizes="(max-width: 768px) 90vw, 320px" />
      </div>

      {all.length > 1 && (
        <div className="flex gap-x-2 mt-3">
          {all.map((src, i) => (
            <button
              key={i}
              onClick={() => setActive(src)}
              className={`relative w-16 h-16 rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-800 shrink-0 border-2 ${
                active === src ? "border-brand-400" : "border-transparent"
              }`}
            >
              <Image src={src} alt={`${alt} ${i + 1}`} fill className="object-contain p-1" sizes="64px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
