import type { Metadata } from 'next'
import Link from 'next/link'
import { AdMediumRect, AdResponsiveTop, StickyBannerAd } from '../../../components/KakaoAds'

export const metadata: Metadata = {
  title: '외고 합격률 계산법 완벽 가이드 (2026)',
  description:
    '외국어고 합격률은 어떻게 계산할까? 외고 내신 반영 방식과 합격 가능성 계산 방법을 정리했습니다.',
  keywords: [
    '외고 합격률 계산',
    '외고 내신',
    '외고 합격 가능성',
    '외국어고',
  ],
  openGraph: {
    title: '외고 합격률 계산법',
    description:
      '외고 합격 가능성을 내신 기준으로 분석하는 가이드',
    url: 'https://highschool-score.com/guide/foreign-language',
    siteName: '특목고 합격률 계산기',
    type: 'article',
  },
}

export default function ForeignLanguageGuidePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold mb-6">
        외고 합격률 계산법 완벽 가이드
      </h1>

      <p className="mb-6 text-gray-700">
        외국어고(외고)는 과학고와 달리
        <strong> 영어 및 언어 과목 비중</strong>이 매우 큽니다.
        이 페이지에서는 외고 합격률 계산의 핵심을 설명합니다.
      </p>

      <AdResponsiveTop />

      <h2 className="text-xl font-semibold mt-10 mb-3">
        외고는 어떤 내신을 중요하게 볼까?
      </h2>
      <ul className="list-disc pl-6 text-gray-700">
        <li>영어: 가장 높은 반영 비율</li>
        <li>국어: 언어 이해력 평가</li>
        <li>사회: 학교별 선택 반영</li>
      </ul>

      <h2 className="text-xl font-semibold mt-10 mb-3">
        외고 합격률은 어떻게 계산할까?
      </h2>
      <p className="text-gray-700">
        외고 합격률 계산은
        <strong> 영어 성적 가중치 + 학년별 비율</strong>을
        종합적으로 반영해야 합니다.
        단순 평균 등급은 실제 결과와 차이가 큽니다.
      </p>

      <h2 className="text-xl font-semibold mt-10 mb-3">
        외고 합격 가능성 간단 체크
      </h2>

      <Link
        href="/"
        className="inline-block rounded-lg bg-black px-6 py-3 text-white font-semibold"
      >
        특목고 합격률 계산기 사용하기
      </Link>

      <AdMediumRect />

      <h2 className="text-xl font-semibold mt-12 mb-3">
        외고 vs 과학고 차이
      </h2>
      <ul className="list-disc pl-6 text-gray-700">
        <li>외고: 언어·영어 중심</li>
        <li>과학고: 수학·과학 중심</li>
        <li>전형 구조 및 면접 방향 완전히 다름</li>
      </ul>

      <div className="mt-12 border-t pt-6 text-sm text-gray-600">
        👉 과학고 기준이 궁금하다면{' '}
        <Link href="/guide/grade-cut" className="underline">
          과학고 내신 커트라인
        </Link>
        을 확인하세요.
      </div>

      <div className="pb-20" />
      <StickyBannerAd />
    </main>
  )
}
