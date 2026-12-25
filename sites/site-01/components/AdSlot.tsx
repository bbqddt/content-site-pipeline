"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSlotProps {
  adClient: string | null;
  adSlot: string | null;
}

// 广告位占位：adClient / adSlot 未配置时不渲染任何内容。
// 广告平台通过审核后，在 ad-config.json 填入 client/slot，并在 <head> 接入对应广告脚本。
export default function AdSlot({ adClient, adSlot }: AdSlotProps) {
  useEffect(() => {
    if (!adClient || !adSlot) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // 广告脚本未加载时忽略
    }
  }, [adClient, adSlot]);

  if (!adClient || !adSlot) return null;

  return (
    <ins
      className="adsbygoogle"
      style={{ display: "block", margin: "24px 0" }}
      data-ad-client={adClient}
      data-ad-slot={adSlot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}
