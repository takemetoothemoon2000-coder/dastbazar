import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { ThemeProvider } from "@/context/ThemeContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Icons from "@/components/Icons";

export const metadata = {
  // اسم سایت رو هرجا خواستی عوض کن — فقط همین دو خط رو ویرایش کن، جای دیگه‌ای لازم نیست
  title: "هنرا | خرید و فروش صنایع‌دستی",
  description: "بازار آنلاین خرید و فروش محصولات دست‌ساز و صنایع‌دستی",
  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="bg-stone-100 dark:bg-stone-800 min-h-screen flex flex-col overflow-x-hidden">
        <Icons />
        <ThemeProvider>
          <CartProvider>
            <Header />
            <div className="flex-1">{children}</div>
            <Footer />
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
