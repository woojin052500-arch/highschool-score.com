"use client";

import { useEffect, useRef, useState } from "react";

// ─── AdFit 광고 단위 (지면별 1유닛 원칙 — 같은 화면에 같은 유닛 중복 배치 금지) ──
const AD_UNITS = {
  mediumRect: { unit: "DAN-Gel25xFUoGIsT5r5", width: 300, height: 250 },
  banner50: { unit: "DAN-2Zp6ZOhl4yxaFLQl", width: 320, height: 50 },
  banner100: { unit: "DAN-ZYHIHMS9UK05wp8v", width: 320, height: 100 },
  leaderboard: { unit: "DAN-KYPCNQZoClKB8rGP", width: 728, height: 90 },
} as const;

function KakaoAdBanner({
  unit,
  width,
  height,
  containerClass,
}: {
  unit: string;
  width: number;
  height: number;
  containerClass?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    ref.current.innerHTML = "";
    const ins = document.createElement("ins");
    ins.className = "kakao_ad_area";
    ins.style.display = "none";
    ins.setAttribute("data-ad-unit", unit);
    ins.setAttribute("data-ad-width", String(width));
    ins.setAttribute("data-ad-height", String(height));
    ref.current.appendChild(ins);
    const script = document.createElement("script");
    script.src = "//t1.kakaocdn.net/kas/static/ba.min.js";
    script.async = true;
    ref.current.appendChild(script);
  }, [unit, width, height]);
  return <div ref={ref} className={containerClass} />;
}

// 300×250 — eCPM 최고 지면. 결과/본문 등 체류 지점에 배치
export const AdMediumRect = () => (
  <KakaoAdBanner {...AD_UNITS.mediumRect} containerClass="flex justify-center my-4" />
);

// 320×100 — 보조 띠배너
export const AdBanner100 = () => (
  <KakaoAdBanner {...AD_UNITS.banner100} containerClass="flex justify-center my-4" />
);

// 상단 슬롯 — 데스크톱(≥768px) 728×90, 모바일 320×100
// 주의: 모바일에서 320×100 유닛을 쓰므로 같은 화면에 AdBanner100을 함께 두지 말 것
export function AdResponsiveTop() {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);
  useEffect(() => {
    setIsDesktop(window.matchMedia("(min-width: 768px)").matches);
  }, []);
  if (isDesktop === null) return <div className="my-4" style={{ minHeight: 90 }} />;
  const cfg = isDesktop ? AD_UNITS.leaderboard : AD_UNITS.banner100;
  return <KakaoAdBanner {...cfg} containerClass="flex justify-center my-4" />;
}

// 하단 고정 320×50 — 전 화면 상시 노출
export function StickyBannerAd() {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center bg-white/95 backdrop-blur border-t border-gray-100 py-1">
      <KakaoAdBanner {...AD_UNITS.banner50} />
    </div>
  );
}
