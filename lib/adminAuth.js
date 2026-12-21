// یه سیستم ساده برای پنل مدیریتی — مناسب پروژه دانشگاهی.
// چون فقط یه مدیر داریم (نه چندتا)، نیازی به جدول جدا برای مدیر نیست:
// ایمیل/رمز مدیر توی .env هست، و بعد از ورود موفق، یه توکن ثابت
// (بر پایه‌ی همون رمز عبور توی .env) بهش داده می‌شه.
//
// این توکن رو فرانت توی localStorage نگه می‌داره و توی هدر هر درخواست
// حساس (اضافه/ویرایش/حذف محصول، تغییر وضعیت سفارش) می‌فرسته.
// سرور هم قبل از انجام کار، این هدر رو با مقدار واقعی مقایسه می‌کنه.

export function getAdminToken() {
  // توکن از خودِ رمز عبور مدیر ساخته می‌شه؛ چون فقط سرور و خودِ مدیر (بعد از لاگین) اینو می‌دونن.
  if (!process.env.ADMIN_PASSWORD) throw new Error("ADMIN_PASSWORD تنظیم نشده");
  return `admin-${process.env.ADMIN_PASSWORD}`;
}

export function isAdminRequest(request) {
  const token = request.headers.get("x-admin-token");
  return token && token === getAdminToken();
}
