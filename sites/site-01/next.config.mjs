/** @type {import('next').NextConfig} */
const isExport = process.env.NEXT_EXPORT === "1";

const nextConfig = {
  // 内容站以静态页为主，数据直接放仓库 public/data，不依赖数据库。
  // 默认 standalone（Node 自托管）；NEXT_EXPORT=1 时出纯静态包到 out/，供 Pages/静态托管。
  output: isExport ? "export" : "standalone",
  reactStrictMode: true,
};

export default nextConfig;
