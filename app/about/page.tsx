import { AdMediumRect, AdResponsiveTop, StickyBannerAd } from "../../components/KakaoAds";

export const metadata = {
  title: "사이트 소개 | 특목고 점수 & 합격률 계산기",
  description: "특목고 내신 점수 기반 합격 확률 계산기 사이트 소개 페이지입니다.",
};

export default function AboutPage() {
  return (
    <main className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">
        특목고 점수 & 합격률 계산기 소개
      </h1>

      <p className="mb-4">
        본 사이트는 과학고, 외국어고 등 특목고 진학을 준비하는
        중학생과 학부모를 위해 제작된
        <strong> 내신 점수 기반 합격 확률 계산 서비스</strong>입니다.
      </p>

      <p className="mb-4">
        중학교 1학년부터 3학년까지의 국어, 수학, 영어, 과학, 사회
        내신 성적을 입력하면 각 특목고 전형 기준에 따라
        예상 점수와 합격 가능성을 계산해줍니다.
      </p>

      <AdResponsiveTop />

      <p className="mb-4">
        본 계산 결과는 참고용이며,
        실제 전형 결과는 학교별 기준과 해마다 달라질 수 있습니다.
      </p>

      <p className="text-gray-600">
        ※ 본 사이트는 공식 기관이 아닌 개인 프로젝트입니다.
      </p>

      <AdMediumRect />

      <div className="pb-16" />
      <StickyBannerAd />
    </main>
  );
}
