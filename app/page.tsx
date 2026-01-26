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

  const subjects = ['korean', 'math', 'english', 'science', 'social'] as const

  const [grades, setGrades] = useState<GradeSemesterInput>({
    '1학년 1학기': { korean: 0, math: 0, english: 0, science: 0, social: 0 },
    '1학년 2학기': { korean: 0, math: 0, english: 0, science: 0, social: 0 },
    '2학년 1학기': { korean: 0, math: 0, english: 0, science: 0, social: 0 },
    '2학년 2학기': { korean: 0, math: 0, english: 0, science: 0, social: 0 },
    '3학년 1학기': { korean: 0, math: 0, english: 0, science: 0, social: 0 },
    '3학년 2학기': { korean: 0, math: 0, english: 0, science: 0, social: 0 },
  })

  const [selectedSchoolId, setSelectedSchoolId] = useState(schools[0].id)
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

  return (
    <>
      <Head>
        <title>High School Score</title>
      </Head>

      <main className="max-w-4xl mx-auto p-8 font-sans">
        <h1 className="text-3xl font-bold mb-8 text-center text-blue-700">
          High School Score
        </h1>

        {/* 학교 선택 */}
        <div className="mb-6">
          <label className="block font-semibold mb-2 text-gray-700">학교 선택</label>
          <select
            className="w-full border rounded p-2 bg-white shadow focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={selectedSchoolId}
            onChange={e => setSelectedSchoolId(e.target.value)}
          >
            {schools.map(s => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* 학기별 성적 입력 */}
        {semesters.map(s => (
          <div key={s} className="mb-4">
            <h2 className="font-semibold mb-2 text-gray-700">{s}</h2>
            <div className="grid grid-cols-5 gap-2">
              {subjects.map(subj => (
                <input
                  key={subj}
                  type="number"
                  placeholder={subj}
                  className="border rounded p-2 text-center focus:outline-none focus:ring-2 focus:ring-blue-300"
                  onChange={e => handleChange(s, subj, Number(e.target.value))}
                />
              ))}
            </div>
          </div>
        ))}

        <button
          onClick={handleCalculate}
          className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-indigo-600 hover:to-blue-500 text-white py-3 rounded mt-4 mb-6 font-semibold transition-colors"
        >
          계산하기
        </button>

        {/* 결과 카드 */}
        {result && (
          <div className="p-6 rounded-lg shadow-lg bg-gradient-to-r from-gray-100 to-gray-200">
            <h3 className="font-bold text-xl mb-2 text-gray-800">
              {schools.find(s => s.id === selectedSchoolId)?.name}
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

        <footer className="mt-8 text-center text-gray-500">© 염우진</footer>
      </main>
    </>
  )
}
