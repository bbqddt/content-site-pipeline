import { getAdConfig } from "@/lib/ad-config";

// 统计与广告脚本注入：对应 ID 在 ad-config.json 配置后才输出脚本；为空时页面不加载任何第三方代码。
// - analyticsId：GA4 衡量 ID（G-XXXXXXXXXX），输出 gtag.js。
// - adNetwork=adsense + adClient：加载 AdSense 自动广告脚本。
export default function HeadScripts() {
  const cfg = getAdConfig();

  return (
    <>
      {cfg.analyticsId && (
        <>
          <script
            async
            src={`https://www.googletagmanager.com/gtag/js?id=${cfg.analyticsId}`}
          />
          <script
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${cfg.analyticsId}');`,
            }}
          />
        </>
      )}

      {cfg.adNetwork === "adsense" && cfg.adClient && (
        <script
          async
          crossOrigin="anonymous"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${cfg.adClient}`}
        />
      )}
    </>
  );
}
