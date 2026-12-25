// postbuild：把 .next/static 拷进 standalone 目录（Next standalone 不会自动带静态资源）。
// 纯静态导出（output: export）时没有 standalone 目录，直接跳过。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.join(__dirname, "..");
const src = path.join(siteDir, ".next", "static");
const dest = path.join(siteDir, ".next", "standalone", ".next", "static");

if (!fs.existsSync(path.join(siteDir, ".next", "standalone"))) {
  console.log("[postbuild] standalone 目录不存在，跳过静态拷贝");
  process.exit(0);
}

fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.cpSync(src, dest, { recursive: true });
console.log("[postbuild] static assets copied to standalone");
