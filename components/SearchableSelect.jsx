"use client";

import { useEffect, useRef, useState } from "react";

// options: آرایه‌ی ساده‌ی رشته‌ای، یا آرایه‌ی گروه‌بندی‌شده [{ label: "استان", options: ["شهر۱", "شهر۲"] }]
export default function SearchableSelect({ value, onChange, options, allLabel = "همه", placeholder = "جستجو..." }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const boxRef = useRef(null);

  useEffect(() => {
    function onClickOutside(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const isGrouped = options.length > 0 && typeof options[0] === "object" && options[0].options;

  function matches(label) {
    return label.toLowerCase().includes(query.trim().toLowerCase());
  }

  function select(val) {
    onChange(val);
    setOpen(false);
    setQuery("");
  }

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full h-10 px-3 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-white text-sm outline-none flex items-center justify-between"
      >
        <span className="truncate">{value || allLabel}</span>
        <svg className={`w-4 h-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {open && (
        <div className="absolute z-20 top-full mt-1.5 w-full bg-white dark:bg-stone-800 shadow-normal rounded-xl max-h-64 overflow-y-auto p-2">
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full h-9 px-3 mb-2 rounded-lg bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-white text-sm outline-none"
          />

          <button
            type="button"
            onClick={() => select("")}
            className={`block w-full text-right px-2 py-1.5 rounded-lg text-sm ${!value ? "text-brand-500 font-dana-bold" : "text-stone-600 dark:text-white/80 hover:bg-stone-100 dark:hover:bg-stone-700"}`}
          >
            {allLabel}
          </button>

          {isGrouped
            ? options.map((group) => {
                const filtered = group.options.filter(matches);
                if (filtered.length === 0) return null;
                return (
                  <div key={group.label} className="mt-1">
                    <div className="text-[11px] text-stone-400 dark:text-white/40 px-2 pt-1">{group.label}</div>
                    {filtered.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => select(opt)}
                        className={`block w-full text-right px-2 py-1.5 rounded-lg text-sm ${value === opt ? "text-brand-500 font-dana-bold" : "text-stone-600 dark:text-white/80 hover:bg-stone-100 dark:hover:bg-stone-700"}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                );
              })
            : options.filter(matches).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => select(opt)}
                  className={`block w-full text-right px-2 py-1.5 rounded-lg text-sm ${value === opt ? "text-brand-500 font-dana-bold" : "text-stone-600 dark:text-white/80 hover:bg-stone-100 dark:hover:bg-stone-700"}`}
                >
                  {opt}
                </button>
              ))}
        </div>
      )}
    </div>
  );
}
