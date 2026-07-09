import type { Metadata } from 'next'
import Link from 'next/link'
import { AdMediumRect, AdResponsiveTop, StickyBannerAd } from '../../../components/KakaoAds'

export const metadata: Metadata = {
  title: '과학고 내신 커트라인 총정리 (2026 기준)',
  description:
    '과학고 내신 커트라인은 어느 정도일까? 과학고 합격 커트라인 범위와 내신 반영 방식, 합격 가능성 계산까지 한 번에 정리했습니다.',
  keywords: [
    '과학고 내신 커트라인',
    '과학고 합격 커트라인',
    '과학고 내신',
    '과학고 합격률',
  ],
  openGraph: {
    title: '과학고 내신 커트라인 총정리',
    description:
      '과학고 합격을 위한 실제 내신 커트라인과 합격 가능성 계산 가이드',
    url: 'https://highschool-score.com/guide/grade-cut',
    siteName: '특목고 합격률 계산기',
    type: 'article',
  },
}

export default function GradeCutGuidePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold mb-6">
        과학고 내신 커트라인 총정리 (2026 기준)
      </h1>

      <p className="mb-6 text-gray-700">
        과학고 진학을 준비하는 중학생들이 가장 궁금해하는 것은
        <strong> 과학고 내신 커트라인</strong>입니다.
        이 페이지에서는 과학고 내신 반영 방식과
        실제 합격 커트라인 범위를 정리합니다.
      </p>

      <AdResponsiveTop />

      <h2 className="text-xl font-semibold mt-10 mb-3">
        과학고는 내신을 어떻게 반영하나?
      </h2>
      <p className="text-gray-700">
        대부분의 과학고는 중학교 1~3학년 성적을 종합 반영하며,
        국어·수학·영어·과학 과목의 비중이 높습니다.
        학교별로 학년별 가중치와 과목 가중치가 다르기 때문에
        단순 평균만으로는 정확한 판단이 어렵습니다.
      </p>

      <h2 className="text-xl font-semibold mt-10 mb-3">
        과학고 합격 커트라인 실제 범위
      </h2>
      <ul className="list-disc pl-6 text-gray-700">
        <li>상위 과학고: 평균 내신 1.1 ~ 1.3</li>
        <li>중위권 과학고: 평균 내신 1.3 ~ 1.6</li>
        <li>지역 과학고: 평균 내신 1.5 ~ 1.8</li>
      </ul>

      <p className="mt-3 text-gray-600">
        ※ 이는 일반적인 경향이며, 학교·연도별로 달라질 수 있습니다.
      </p>

      <h2 className="text-xl font-semibold mt-10 mb-3">
        내 성적으로 합격 가능할까?
      </h2>
      <p className="text-gray-700 mb-4">
        단순 커트라인 비교보다,
        <strong> 학교별 가중치를 반영한 계산</strong>이 중요합니다.
      </p>

      <Link
        href="/"
        className="inline-block rounded-lg bg-black px-6 py-3 text-white font-semibold"
      >
        과학고 합격률 계산기 바로가기
      </Link>

      <AdMediumRect />

      <h2 className="text-xl font-semibold mt-12 mb-3">
        과학고 준비 시 주의할 점
      </h2>
      <ul className="list-disc pl-6 text-gray-700">
        <li>학교별 전형 요소는 매년 미세하게 달라짐</li>
        <li>내신 외에 면접·자기소개서 영향 존재</li>
        <li>무조건 상위권 과학고만 노리는 전략은 위험</li>
      </ul>

      <div className="mt-12 border-t pt-6 text-sm text-gray-600">
        👉 외고 진학이 궁금하다면{' '}
        <Link href="/guide/foreign-language" className="underline">
          외고 합격률 계산법
        </Link>
        을 확인하세요.
      </div>

      <div className="pb-20" />
      <StickyBannerAd />
    </main>
  )
}
