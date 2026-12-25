/** @type {import('next').NextConfig} */
const nextConfig = {
  // 内容站以静态页为主，数据直接放仓库 public/data，不依赖数据库
  output: "standalone",
  reactStrictMode: true,
};

export default nextConfig;
