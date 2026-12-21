"use client";

import { useState } from "react";

// value: مسیر عکس‌ها که با کاما جدا شدن
export default function ImageUpload({ label, value, onChange, multiple = false }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const urls = value ? value.split(",").map((u) => u.trim()).filter(Boolean) : [];

  async function handleFiles(e) {
    const input = e.target;
    const files = Array.from(input.files);
    setError("");
    setBusy(true);
    const added = [];
    try {
      for (const file of files) {
        const body = new FormData();
        body.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        added.push(data.url);
      }
    } catch (err) {
      setError(err.message || "آپلود ناموفق بود");
    }
    if (added.length) onChange((multiple ? [...urls, ...added] : added).join(","));
    input.value = "";
    setBusy(false);
  }

  return (
    <div>
      <label className="block text-sm text-stone-600 dark:text-white/80 mb-1.5">{label}</label>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={multiple}
        onChange={handleFiles}
        disabled={busy}
        className="block w-full text-sm text-stone-600 dark:text-white/70"
      />
      {busy && <p className="text-xs text-stone-500 mt-1">در حال آپلود...</p>}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      <div className="flex flex-wrap gap-3 mt-2">
        {urls.map((url) => (
          <div key={url} className="text-center">
            <img src={url} alt="" className="w-20 h-20 object-cover rounded-xl" />
            <button type="button" onClick={() => onChange(urls.filter((u) => u !== url).join(","))} className="text-xs text-red-500">
              حذف
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
