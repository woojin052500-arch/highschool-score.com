"use client";

import { useState } from 'react';
import Head from 'next/head';
import Script from 'next/script';
import { schools } from '../data/school'; // 기존 school.tsx 데이터 사용
import {
  calculateScore,
  calculateAcceptanceProbability,
  GradeSemesterInput,
} from '../lib/calculateScore';

export default function Home() {
  const semesters: (keyof GradeSemesterInput)[] = [
    '1학년 1학기', '1학년 2학기', '2학년 1학기', '2학년 2학기', '3학년 1학기', '3학년 2학기'
  ];

  const subjects = [
    { id: 'korean', name: '국어' },
    { id: 'english', name: '영어' },
    { id: 'math', name: '수학' },
    { id: 'science', name: '과학' },
    { id: 'social', name: '사회' }
  ] as const;

  // 상태 관리
  const [calcType, setCalcType] = useState<'과학고' | '외고'>('과학고');
  const [selectedSchoolId, setSelectedSchoolId] = useState(schools.find(s => s.type === '과학고')?.id || '');
  const [grades, setGrades] = useState<GradeSemesterInput>(
    semesters.reduce((acc, sem) => ({
      ...acc,
      [sem]: { korean: 0, math: 0, english: 0, science: 0, social: 0 }
    }), {} as GradeSemesterInput)
  );
  const [result, setResult] = useState<{ score: number; probability: number } | null>(null);

  // 입력 변경 함수
  function handleChange(sem: keyof GradeSemesterInput, subject: string, val: number) {
    setGrades(prev => ({
      ...prev,
      [sem]: { ...prev[sem], [subject]: val },
    }));
  }

  // 계산 함수
  function handleCalculate() {
    const school = schools.find(s => s.id === selectedSchoolId);
    if (!school) return;
    const score = calculateScore(school, grades);
    const probability = calculateAcceptanceProbability(school, score);
    setResult({ score, probability });
  }

  const filteredSchools = schools.filter(s => s.type === calcType);

  return (
    <>
      <Head>
        <title>특목고 점수&합격률 계산기</title>
      </Head>

      <main className="min-h-screen bg-gray-50 py-10 px-4 font-sans">
        <div className="max-w-2xl mx-auto space-y-8">
          
          {/* 타이틀 */}
          <div className="text-center">
            <h1 className="text-3xl font-black text-blue-700">High School Score</h1>
            <p className="text-gray-500 mt-2 text-sm">성적을 입력하고 합격 확률을 확인하세요</p>
          </div>

          {/* 1. 과학고/외고 선택 탭 */}
          <div className="flex p-1 bg-gray-200 rounded-2xl shadow-inner">
            <button
              onClick={() => { setCalcType('과학고'); setSelectedSchoolId(schools.find(s => s.type === '과학고')?.id || ''); }}
              className={`flex-1 py-4 rounded-xl font-bold transition-all ${calcType === '과학고' ? 'bg-white text-blue-600 shadow-md' : 'text-gray-500 hover:text-gray-700'}`}
            >
              과학고 계산기
            </button>
            <button
              onClick={() => { setCalcType('외고'); setSelectedSchoolId(schools.find(s => s.type === '외고')?.id || ''); }}
              className={`flex-1 py-4 rounded-xl font-bold transition-all ${calcType === '외고' ? 'bg-white text-blue-600 shadow-md' : 'text-gray-500 hover:text-gray-700'}`}
            >
              외고 계산기
            </button>
          </div>

          {/* 2. 학교 선택 섹션 */}
          <section className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <label className="block text-sm font-bold text-gray-700 mb-3 ml-1">학교 선택</label>
            <select
              className="w-full p-4 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-black"
              value={selectedSchoolId}
              onChange={e => setSelectedSchoolId(e.target.value)}
            >
              {filteredSchools.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </section>

          {/* 3. 성적 입력 (회색 영역) */}
          <section className="bg-gray-100 p-6 rounded-3xl space-y-6">
            <div className="flex justify-between items-center px-2 border-b border-gray-200 pb-3 text-gray-800 font-bold">
              <span>학기별 성적 입력</span>
              <span className="text-xs text-gray-400 font-normal">국 | 영 | 수 | 과 | 사</span>
            </div>

            <div className="space-y-4">
              {semesters.map(sem => (
                <div key={sem} className="bg-white p-4 rounded-2xl shadow-sm space-y-3 border border-gray-100">
                  <h3 className="text-sm font-black text-blue-600 ml-1">{sem}</h3>
                  <div className="grid grid-cols-5 gap-2">
                    {subjects.map(subj => (
                      <div key={subj.id} className="flex flex-col items-center">
                        <span className="text-[10px] text-gray-400 mb-1">{subj.name}</span>
                        <input
                          type="number"
                          placeholder="0"
                          className="w-full p-2 border border-gray-200 rounded-lg text-center text-sm focus:ring-1 focus:ring-blue-400 outline-none text-black bg-gray-50"
                          onChange={e => handleChange(sem, subj.id, Number(e.target.value))}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. 계산 버튼 */}
          <button
            onClick={handleCalculate}
            className="w-full py-5 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl font-black text-xl hover:shadow-xl transition-all active:scale-95 shadow-lg"
          >
            점수 계산 및 합격률 확인
          </button>

          {/* 결과 카드 */}
          {result && (
            <div className="p-8 rounded-3xl shadow-2xl bg-white border-2 border-blue-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h3 className="font-black text-2xl mb-4 text-gray-900 text-center">
                {schools.find(s => s.id === selectedSchoolId)?.name} 분석 결과
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between text-lg">
                  <span className="text-gray-600">내신 점수</span>
                  <span className="font-bold text-blue-600">{result.score}점</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-lg">
                    <span className="text-gray-600">합격 확률</span>
                    <span className={`font-bold ${result.probability >= 80 ? 'text-green-500' : result.probability >= 50 ? 'text-yellow-500' : 'text-red-500'}`}>
                      {result.probability}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 h-4 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-1000 ${
                        result.probability >= 80 ? 'bg-green-500' : result.probability >= 50 ? 'bg-yellow-400' : 'bg-red-500'
                      }`}
                      style={{ width: `${result.probability}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          <footer className="text-center text-gray-400 text-xs py-10 border-t border-gray-100">
            © {new Date().getFullYear()} 염우진 · 특목고 점수 계산기
          </footer>
        </div>
      </main>
    </>
  );
}
