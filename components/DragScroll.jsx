"use client";

import { useRef } from "react";

// این کامپوننت هیچ استایلی رو خودش تحمیل نمی‌کنه، فقط رفتار «کشیدن با ماوس» رو
// به هر container اسکرول‌افقی‌ای که بهش className بدی اضافه می‌کنه.
// روی موبایل دست بهش نمی‌زنه، اسکرول لمسی همون رفتار پیش‌فرض مرورگر رو داره.
export default function DragScroll({ children, className = "" }) {
  const ref = useRef(null);
  const drag = useRef({ isDown: false, startX: 0, scrollLeft: 0, moved: false });

  function onMouseDown(e) {
    const el = ref.current;
    if (!el) return;
    drag.current.isDown = true;
    drag.current.moved = false;
    drag.current.startX = e.pageX;
    drag.current.scrollLeft = el.scrollLeft;
  }

  function endDrag() {
    drag.current.isDown = false;
  }

  function onMouseMove(e) {
    if (!drag.current.isDown) return;
    const el = ref.current;
    if (!el) return;
    const delta = e.pageX - drag.current.startX;
    if (Math.abs(delta) > 3) drag.current.moved = true;
    el.scrollLeft = drag.current.scrollLeft - delta;
  }

  // وقتی داره کشیده می‌شه، جلوی کلیک شدن لینک زیرش رو می‌گیریم
  // (وگرنه هر بار که با ماوس می‌کشی، لینک محصول باز می‌شه)
  function onClickCapture(e) {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  return (
    <div
      ref={ref}
      className={`${className} cursor-grab active:cursor-grabbing select-none`}
      onMouseDown={onMouseDown}
      onMouseUp={endDrag}
      onMouseLeave={endDrag}
      onMouseMove={onMouseMove}
      onClickCapture={onClickCapture}
    >
      {children}
    </div>
  );
}
