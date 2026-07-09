import type { Metadata } from "next";
import Link from "next/link";
import { AdMediumRect, AdResponsiveTop, StickyBannerAd } from "../../../components/KakaoAds";

export const metadata: Metadata = {
  title: "과학고 내신 커트라인 완벽 정리 | 합격 가능 점수 기준",
  description:
    "과학고 지원 시 필요한 내신 커트라인과 합격 안정권 점수를 정리했습니다.",
};
export default function Page() {
  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-8">

        <h1 className="text-3xl font-black text-indigo-700">
          과학고 내신 커트라인 완벽 정리
        </h1>

        <AdResponsiveTop />

        <section className="bg-white p-6 rounded-2xl shadow">
          <h2 className="font-bold mb-2">과학고 내신 반영 방식</h2>
          <p className="text-sm text-slate-600">
            과학고는 수학·과학 중심 평가 구조이며 학기별 성적 평균이 중요합니다.
          </p>
        </section>

        <section className="bg-white p-6 rounded-2xl shadow">
          <h2 className="font-bold mb-2">합격 안정권 기준</h2>
          <p className="text-sm text-slate-600">
            일반적으로 내신 상위권 + 수학/과학 강점이 핵심 요소입니다.
          </p>
        </section>

        <AdMediumRect />

        <section className="bg-indigo-600 text-white p-6 rounded-2xl shadow">
          <h2 className="font-bold mb-2">합격률 계산기</h2>
          <Link
            href="/"
            className="inline-block bg-white text-indigo-600 px-4 py-2 rounded-lg font-bold"
          >
            계산기 바로가기
          </Link>
        </section>

        <div className="pb-16" />
      </div>
      <StickyBannerAd />
    </main>
  );
}
