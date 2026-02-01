import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "외고 합격률 계산법 | 내신 성적으로 합격 가능성 확인하기",
  description:
    "외국어고 합격률은 내신 성적이 핵심입니다. 중학교 내신 점수를 기준으로 외고 합격 가능성을 계산하는 방법을 정리했습니다.",
};

export default function ForeignLanguageGuide() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <article>
        <h1 className="text-3xl font-bold mb-6">
          외고 합격률 계산법
        </h1>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-2">
            외고 합격률 계산법이란?
          </h2>
          <p>
            외국어고등학교(외고)는 중학교 내신 성적을 가장 중요한 평가
            요소로 활용합니다. 특히 국어와 영어 성취도가 합격 가능성에
            큰 영향을 미칩니다.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-2">
            외고에서 중요하게 보는 요소
          </h2>
          <ul className="list-disc pl-5">
            <li>중학교 1~3학년 내신 성적</li>
            <li>국어 · 영어 과목 비중</li>
            <li>학기별 성적 흐름</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-2">
            외고 합격률 계산 방법
          </h2>
          <ol className="list-decimal pl-5">
            <li>학년별 내신 점수 입력</li>
            <li>주요 과목 가중치 반영</li>
            <li>학교별 기준과 비교</li>
            <li>합격 가능성 % 산출</li>
          </ol>

          <a
            href="/"
            className="inline-block mt-4 text-blue-600 font-semibold underline"
          >
            외고 합격률 계산기 바로가기 →
          </a>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">
            외고 준비 팁
          </h2>
          <p>
            1학년부터 성적을 안정적으로 관리하고, 특히 영어 성취도를
            꾸준히 유지하는 것이 중요합니다.
          </p>
        </section>
      </article>
    </main>
  );
}
