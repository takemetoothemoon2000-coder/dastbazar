/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // عکس‌های آپلودشده روی Vercel Blob
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
};

export default nextConfig;
