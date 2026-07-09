import { AdMediumRect, AdResponsiveTop, StickyBannerAd } from "../../components/KakaoAds";

export const metadata = {
  title: "특목고 합격 확률 계산기 가이드 | 과학고·외고 내신 점수 계산",
  description: "과학고, 외국어고 내신 점수 계산 방법과 합격 확률 기준을 안내합니다.",
};

export default function GuidePage() {
  return (
    <main className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">
        특목고 내신 점수 계산 방법
      </h1>

      <p className="mb-4">
        특목고 전형에서는 중학교 내신 성적이 매우 중요한 요소입니다.
        본 사이트는 내신 성적을 바탕으로
        특목고 합격 가능성을 예측합니다.
        이 계산기는 중학생 특목고 진학을 목표로
        과학고·외고 내신 점수를 기반으로
        합격 가능성을 예측합니다.

      </p>

      <AdResponsiveTop />

      <h2 className="text-xl font-semibold mt-6 mb-2">
        1. 반영 과목
      </h2>
      <p className="mb-4">
        국어, 수학, 영어, 과학, 사회 과목이 반영되며
        학기별 성적을 종합하여 점수를 산출합니다.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">
        2. 학년별 반영 비율
      </h2>
      <p className="mb-4">
        일반적으로 2~3학년 성적의 비중이 더 높으며,
        학교별 전형 기준에 따라 가중치가 달라질 수 있습니다.
      </p>

      <h2 className="text-xl font-semibold mt-6 mb-2">
        3. 계산 결과 해석
      </h2>
      <p className="mb-4">
        계산된 점수는 과거 합격 데이터를 기준으로
        합격 확률(%) 형태로 제공됩니다.
      </p>

      <p className="text-gray-600">
        ※ 실제 합격 여부는 면접, 자기소개서 등
        다른 요소에 의해 달라질 수 있습니다.
      </p>

      <AdMediumRect />

      <div className="pb-16" />
      <StickyBannerAd />
    </main>
  );
}
