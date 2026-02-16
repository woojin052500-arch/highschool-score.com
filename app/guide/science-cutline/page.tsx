import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "과학고 내신 커트라인 완벽 정리 | 합격 가능 점수 기준",
  description:
    "과학고 지원 시 필요한 내신 커트라인과 합격 안정권 점수를 정리했습니다. 실제 합격 데이터 기반 분석과 계산기 연동.",
};

export default function ScienceCutlinePage() {
  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 text-slate-900">
      <div className="max-w-3xl mx-auto space-y-10">

        <header className="space-y-3">
          <h1 className="text-3xl font-black text-indigo-700">
            과학고 내신 커트라인 완벽 정리
          </h1>
          <p className="text-slate-500">
            과학고 합격을 결정짓는 핵심 요소인 내신 커트라인과 안정권 점수 분석
          </p>
        </header>

        <section className="bg-white p-6 rounded-2xl shadow space-y-4">
          <h2 className="text-xl font-bold">과학고 내신 반영 방식</h2>
          <p className="text-sm leading-relaxed text-slate-700">
            과학고는 일반적으로 수학·과학 과목의 비중이 높으며,
            학기별 성적 평균 및 세부능력특기사항이 종합적으로 평가됩니다.
          </p>
        </section>

        <section className="bg-white p-6 rounded-2xl shadow space-y-4">
          <h2 className="text-xl font-bold">합격 안정권 vs 도전권</h2>
          <p className="text-sm leading-relaxed text-slate-700">
            안정권은 최근 합격자 평균을 상회하는 구간,
            도전권은 커트라인 근접 구간으로 분류됩니다.
          </p>
        </section>

        <section className="bg-white p-6 rounded-2xl shadow space-y-4">
          <h2 className="text-xl font-bold">평균 합격 점수 범위</h2>
          <p className="text-sm leading-relaxed text-slate-700">
            학교별 차이는 있으나 상위권 과학고 기준으로 내신 상위 5~10% 이내가
            주요 경쟁 구간을 형성합니다.
          </p>
        </section>

        <section className="bg-indigo-600 text-white p-6 rounded-2xl shadow space-y-3">
          <h2 className="text-lg font-bold">내 점수로 합격 가능성 확인</h2>
          <p className="text-sm opacity-90">
            계산기를 통해 실제 반영 방식 기반 합격 확률을 확인하세요.
          </p>
          <Link
            href="/"
            className="inline-block bg-white text-indigo-600 px-5 py-3 rounded-xl font-bold"
          >
            합격률 계산기 바로가기
          </Link>
        </section>

        <footer className="text-xs text-slate-400 text-center pt-10">
          © {new Date().getFullYear()} Pass Meter · Yeom Woo Jin
        </footer>
      </div>
    </main>
  );
}
