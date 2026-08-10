/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Railway orqasida turgan proxy'dan haqiqiy IP olish uchun
  // x-forwarded-for sarlavhasiga tayanamiz (lib/rate-limit.js)
};

export default nextConfig;
