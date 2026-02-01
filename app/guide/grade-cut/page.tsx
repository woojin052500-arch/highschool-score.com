import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "과학고 내신 커트라인 | 합격 가능한 점수 기준 정리",
  description:
    "과학고 합격을 위한 내신 커트라인은 학교마다 다릅니다. 과학고 내신 기준과 합격 가능 점수를 정리했습니다.",
};

export default function GradeCutGuide() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <article>
        <h1 className="text-3xl font-bold mb-6">
          과학고 내신 커트라인
        </h1>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-2">
            과학고 내신 커트라인이란?
          </h2>
          <p>
            과학고는 내신 성적을 통해 1차 합격자를 선별하며,
            상위권 학생만 다음 전형으로 진입할 수 있습니다.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-2">
            과학고에서 보는 주요 과목
          </h2>
          <ul className="list-disc pl-5">
            <li>수학</li>
            <li>과학</li>
            <li>전반적인 학업 성취도</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-2">
            일반적인 과학고 내신 기준
          </h2>
          <ul className="list-disc pl-5">
            <li>상위 1~3%: 합격 가능성 높음</li>
            <li>상위 4~7%: 학교별로 가능</li>
            <li>상위 8% 이후: 합격 확률 낮음</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">
            내 점수로 합격 가능할까?
          </h2>
          <p>
            과학고는 단순 평균보다 학기별 성적 흐름과
            수학·과학 비중이 중요합니다.
          </p>

          <a
            href="/"
            className="inline-block mt-4 text-blue-600 font-semibold underline"
          >
            과학고 합격률 계산기 바로가기 →
          </a>
        </section>
      </article>
    </main>
  );
}
