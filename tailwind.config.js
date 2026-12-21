/** @type {import('tailwindcss').Config} */
const plugin = require("tailwindcss/plugin");

module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      screens: {
        // این بریک‌پوینت سفارشی قبلاً توی نسخه v4 تیلویند تعریف شده بود ولی
        // موقع تبدیل پروژه به v3 (tailwind.config.js) جا افتاده بود.
        // نبودش باعث می‌شد کلاس‌های xs:h-auto و xs:aspect-[2/1] روی هیرو
        // اصلاً کامپایل نشن، در نتیجه h-[200px] پایه روی همه‌ی سایزها
        // از جمله لپ‌تاپ هم می‌موند.
        xs: "361px",
      },
      colors: {
        // پالت جدید مخصوص «بازار صنایع‌دستی» — به‌جای نارنجی روشن قهوه‌ای قبلی،
        // یه رنگ گلی/سفالی گرم‌تر که حس دست‌ساز و بوتیک می‌ده.
        // (رنگ‌های خاکستری پس‌زمینه هم توی کل پروژه از zinc/gray به stone
        // تغییر کردن که با همین پالت گرم هم‌خونی داشته باشن.)
        brand: {
          100: "#F6E7D8",
          200: "#EFD4B3",
          300: "#E3B47E",
          400: "#CC8A4A", // رنگ اصلی برند (جایگزین orange-300 قبلی)
          500: "#B06E34",
          600: "#8A5527",
        },
        brown: {
          100: "#ECE0D1",
          300: "#DBC1AC",
          600: "#967259",
          900: "#634832",
        },
      },
      fontFamily: {
        dana: ["dana2", "sans-serif"],
        "dana-bold": ["dana1", "sans-serif"],
      },
      boxShadow: {
        normal: "0 1px 10px rgba(0, 0, 0, 0.05)",
      },
      letterSpacing: {
        tightest: "-0.065em",
      },
      backgroundImage: {
        // پس‌زمینه‌ی بالای صفحه اصلی (هیرو) — نسخه موبایل و دسکتاپ
        "home-mobile": "url('/images/headerBgMobile.webp')",
        "home-desktop": "url('/images/headerBgDesktop.webp')",
        // پس‌زمینه‌ی دو بنر دسته‌بندی وسط صفحه اصلی
        "category-right":
          "linear-gradient(270deg, rgba(0,0,0,0.6) 33.85%, rgba(243,244,246,0.1) 100%), url('/images/categories/category-right.jpg')",
        "category-left":
          "linear-gradient(270deg, rgba(0,0,0,0.6) 33.85%, rgba(243,244,246,0.1) 100%), url('/images/categories/category-left.jpg')",
        // پس‌زمینه‌ی تزئینی پشت بخش «جدیدترین محصولات» (فقط صفحه‌های خیلی بزرگ)
        "products-bg":
          "linear-gradient(rgba(243,244,246,0.65), rgba(243,244,246,0.65)), url('/images/products-bg.png')",
        "products-bg-dark": "url('/images/products-bg.png')",
      },
    },
  },
  plugins: [
    // این معادل همون @custom-variant توی app.css قدیمیته:
    // child:pb-5  →  یعنی «به فرزندهای مستقیم این المان pb-5 بده»
    // child-hover:text-orange-300  →  یعنی «وقتی روی فرزند مستقیم هاور شد»
    plugin(function ({ addVariant }) {
      addVariant("child", "& > *");
      addVariant("child-hover", "& > *:hover");
    }),
  ],
};
