'use client'

import { useState } from 'react'
import Head from 'next/head'
import { schools } from '../data/school'
import {
  calculateScore,
  calculateAcceptanceProbability,
  GradeSemesterInput,
} from '../lib/calculateScore'

export default function Home() {
  const semesters: (keyof GradeSemesterInput)[] = [
    '1학년 1학기',
    '1학년 2학기',
    '2학년 1학기',
    '2학년 2학기',
    '3학년 1학기',
    '3학년 2학기',
  ]

  const subjects = ['국어', '영어', '수학', '과학', '사회'] as const

  // 계산기 유형 선택
  const [calculatorType, setCalculatorType] = useState<'과학고' | '외고'>('과학고')
  const [selectedSchoolId, setSelectedSchoolId] = useState(schools[0].id)
  const [grades, setGrades] = useState<GradeSemesterInput>({
    '1학년 1학기': { korean: 0, math: 0, english: 0, science: 0, social: 0 },
    '1학년 2학기': { korean: 0, math: 0, english: 0, science: 0, social: 0 },
    '2학년 1학기': { korean: 0, math: 0, english: 0, science: 0, social: 0 },
    '2학년 2학기': { korean: 0, math: 0, english: 0, science: 0, social: 0 },
    '3학년 1학기': { korean: 0, math: 0, english: 0, science: 0, social: 0 },
    '3학년 2학기': { korean: 0, math: 0, english: 0, science: 0, social: 0 },
  })

  const [result, setResult] = useState<{ score: number; probability: number } | null>(null)

  function handleChange(
    sem: keyof GradeSemesterInput,
    subject: keyof typeof grades['1학년 1학기'],
    val: number
  ) {
    setGrades(prev => ({
      ...prev,
      [sem]: { ...prev[sem], [subject]: val },
    }))
  }

  function handleCalculate() {
    const school = schools.find(s => s.id === selectedSchoolId)!
    const score = calculateScore(school, grades)
    const probability = calculateAcceptanceProbability(school, score)
    setResult({ score, probability })
  }

  const getBarColor = (prob: number) => {
    if (prob >= 80) return 'bg-green-500'
    if (prob >= 50) return 'bg-yellow-400'
    return 'bg-red-500'
  }

  const currentSchool = schools.find(s => s.id === selectedSchoolId)

  return (
    <>
      <Head>
        <title>특목고 점수&합격률 계산기</title>
      </Head>

      <main className="max-w-6xl mx-auto p-8 font-sans">
        {/* 페이지 설명 */}
        <section className="text-center mb-8">
          <h1 className="text-3xl font-bold text-blue-700 mb-2">
            특목고 점수&합격률 계산기
          </h1>
          <p className="text-gray-700 text-lg">
            이 사이트는 특목고 점수 기반 합격 확률 계산기입니다.
            1~3학년 내신 점수를 입력하면 각 학교별 합격 확률을 확인할 수 있습니다.
          </p>
        </section>

        {/* 계산기 유형 선택 */}
        <div className="flex justify-center gap-4 mb-6">
          <button
            className={`px-6 py-2 rounded font-semibold ${
              calculatorType === '과학고'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-gray-200 text-gray-800'
            }`}
            onClick={() => setCalculatorType('과학고')}
          >
            과학고 계산기
          </button>
          <button
            className={`px-6 py-2 rounded font-semibold ${
              calculatorType === '외고'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-gray-200 text-gray-800'
            }`}
            onClick={() => setCalculatorType('외고')}
          >
            외고 계산기
          </button>
        </div>

        {/* 학교 선택 */}
        <div className="mb-6">
          <label className="block font-semibold mb-2 text-gray-700">학교 선택</label>
          <select
            className="w-full border rounded p-2 bg-white shadow focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={selectedSchoolId}
            onChange={e => setSelectedSchoolId(e.target.value)}
          >
            {schools
              .filter(s => s.type === calculatorType)
              .map(s => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
          </select>
        </div>

        {/* 학교 특징 및 사진 */}
        {currentSchool && (
          <div className="flex flex-col md:flex-row items-center bg-gray-50 p-4 rounded-lg shadow mb-6">
            <div className="flex-1 mb-4 md:mb-0">
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                {currentSchool.name}
              </h3>
              <p className="text-gray-700 mb-1">
                학기별 가중치: {currentSchool.gradeWeights.semesterWeights.join(', ')}
              </p>
              <p className="text-gray-700">
                과목별 가중치: 국어({currentSchool.subjectWeights.korean}),
                수학({currentSchool.subjectWeights.math}),
                영어({currentSchool.subjectWeights.english}),
                과학({currentSchool.subjectWeights.science}),
                사회({currentSchool.subjectWeights.social})
              </p>
            </div>
            <div className="flex-1">
              {/* 학교 사진 예시 */}
              <img
                src={`/images/${currentSchool.id}.jpg`}
                alt={currentSchool.name}
                className="rounded-lg shadow w-full max-w-sm"
              />
            </div>
          </div>
        )}

        {/* 성적 입력 */}
        <div className="bg-gray-100 p-6 rounded-lg shadow mb-6">
          {semesters.map(s => (
            <div key={s} className="mb-4">
              <h2 className="font-semibold mb-2 text-gray-700">{s}</h2>
              <div className="grid grid-cols-5 gap-2">
                {subjects.map(subj => (
                  <input
                    key={subj}
                    type="number"
                    placeholder={`${subj} 점수`}
                    className="border rounded p-2 text-center focus:outline-none focus:ring-2 focus:ring-blue-300"
                    onChange={e =>
                      handleChange(
                        s,
                        subj.toLowerCase() as keyof typeof grades['1학년 1학기'],
                        Number(e.target.value)
                      )
                    }
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* 계산 버튼 */}
        <button
          onClick={handleCalculate}
          className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-indigo-600 hover:to-blue-500 text-white py-4 rounded text-lg font-bold mb-6 transition-colors shadow-lg"
        >
          점수 계산
        </button>

        {/* 결과 */}
        {result && (
          <div className="p-6 rounded-lg shadow-lg bg-gradient-to-r from-gray-100 to-gray-200 mb-6">
            <h3 className="font-bold text-xl mb-2 text-gray-800">
              {currentSchool?.name}
            </h3>
            <p className="mb-1 text-gray-700">내신 점수: {result.score}</p>
            <p className="mb-2 text-gray-700">합격 확률: {result.probability}%</p>
            <div className="w-full bg-gray-300 h-6 rounded mb-2">
              <div
                className={`${getBarColor(result.probability)} h-6 rounded transition-all`}
                style={{ width: `${result.probability}%` }}
              />
            </div>
          </div>
        )}

        <footer className="mt-8 text-center text-gray-500">
          © 염우진
        </footer>
      </main>
    </>
  )
}
