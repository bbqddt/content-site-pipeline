import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "..", "public", "data");

export interface AdConfig {
  adNetwork: "adsense" | "adsterra" | null;
  adClient: string | null;
  adSlot: string | null;
  analyticsId: string | null;
}

export function getAdConfig(): AdConfig {
  try {
    return JSON.parse(fs.readFileSync(path.join(dataDir, "ad-config.json"), "utf8"));
  } catch {
    return { adNetwork: null, adClient: null, adSlot: null, analyticsId: null };
  }
}
