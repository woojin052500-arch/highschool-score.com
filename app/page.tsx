"use client";

import { useState, useMemo, useEffect } from 'react';
import { schools } from '../data/school'; 
import { calculateScore, calculateAcceptanceProbability, GradeSemesterInput } from '../lib/calculateScore';

export default function Home() {
  // 학기 및 과목 정의
  const semesters: (keyof GradeSemesterInput)[] = [
    '1학년 1학기', '1학년 2학기', '2학년 1학기',
    '2학년 2학기', '3학년 1학기', '3학년 2학기'
  ];

  const subjects = [
    { id: 'korean', name: '국어' },
    { id: 'english', name: '영어' },
    { id: 'math', name: '수학' },
    { id: 'science', name: '과학' },
    { id: 'social', name: '사회' }
  ] as const;

  // 상태
  const [calcType, setCalcType] = useState<'과학고' | '외고'>('과학고');
  const [selectedSchoolId, setSelectedSchoolId] = useState('');
  const [grades, setGrades] = useState<GradeSemesterInput>(
    semesters.reduce((acc, sem) => ({
      ...acc,
      [sem]: { korean: 0, math: 0, english: 0, science: 0, social: 0 }
    }), {} as GradeSemesterInput)
  );
  const [result, setResult] = useState<{ score: number; probability: number } | null>(null);

  // 선택 학교
  const selectedSchool = useMemo(
    () => schools.find(s => s.id === selectedSchoolId),
    [selectedSchoolId]
  );

  // SEO용 title 생성
  const pageTitle = useMemo(() => {
    if (selectedSchool) {
      return `${selectedSchool.name} 합격률 계산기 | 내신 기준 분석`;
    }
    return calcType === '과학고'
      ? '과학고 합격률 계산기 | 내신 점수 기준'
      : '외고 합격률 계산기 | 외국어고 내신 기준';
  }, [calcType, selectedSchool]);

  // 실제 title 반영
  useEffect(() => {
    document.title = pageTitle;
  }, [pageTitle]);

  // 학교 필터
  const filteredSchools = schools.filter(s => s.type === calcType);

  function handleCalculate() {
    if (!selectedSchool) return;
    const score = calculateScore(selectedSchool, grades);
    const probability = calculateAcceptanceProbability(selectedSchool, score);
    setResult({ score, probability });
  }

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 text-slate-900 font-sans">
      <div className="max-w-2xl mx-auto space-y-8">

        {/* 제목 */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-black text-indigo-700 tracking-tight">
            {selectedSchool
              ? `${selectedSchool.name} 합격률 계산기`
              : `${calcType} 합격률 계산기`}
          </h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">
            High School Admission Analyzer
          </p>
        </div>

        {/* 사용법 */}
        <section className="bg-indigo-600 rounded-[2rem] p-7 text-white shadow-xl">
          <h2 className="text-xl font-bold mb-4">서비스 사용법</h2>
          <div className="space-y-2 text-sm">
            <p>01. 학교 유형을 선택하세요.</p>
            <p>02. 분석할 학교를 선택하세요.</p>
            <p>03. 학기별 성적을 입력하세요.</p>
            <p>04. 합격 확률을 확인하세요.</p>
          </div>
        </section>

        {/* 탭 */}
        <div className="flex p-1.5 bg-slate-200 rounded-2xl">
          {(['과학고', '외고'] as const).map(type => (
            <button
              key={type}
              onClick={() => {
                setCalcType(type);
                setSelectedSchoolId('');
                setResult(null);
              }}
              className={`flex-1 py-4 rounded-xl font-black ${
                calcType === type
                  ? 'bg-white text-indigo-600 shadow'
                  : 'text-slate-500'
              }`}
            >
              {type} 계산기
            </button>
          ))}
        </div>

        {/* 학교 선택 */}
        <section className="bg-white p-6 rounded-[2rem] border space-y-4">
          <select
            className="w-full p-4 rounded-xl border"
            value={selectedSchoolId}
            onChange={e => {
              setSelectedSchoolId(e.target.value);
              setResult(null);
            }}
          >
            <option value="">학교 선택 (총 12개교)</option>
            {filteredSchools.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </section>

        {/* 성적 입력 */}
        <section className="space-y-4">
          {semesters.map(sem => (
            <div key={sem} className="bg-white p-4 rounded-xl">
              <h4 className="font-bold mb-2">{sem}</h4>
              <div className="grid grid-cols-5 gap-2">
                {subjects.map(subj => (
                  <input
                    key={subj.id}
                    type="number"
                    placeholder={subj.name}
                    className="p-2 border rounded text-center"
                    onChange={e =>
                      setGrades(prev => ({
                        ...prev,
                        [sem]: { ...prev[sem], [subj.id]: Number(e.target.value) }
                      }))
                    }
                  />
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* 계산 버튼 */}
        <button
          onClick={handleCalculate}
          disabled={!selectedSchoolId}
          className="w-full py-5 bg-slate-900 text-white rounded-xl font-black"
        >
          합격률 분석
        </button>

        {/* 결과 요약 + 바 */}
        {result && selectedSchool && (
          <div className="bg-white rounded-2xl p-6 shadow-lg space-y-6 border">
        
            {/* 학교명 */}
            <h3 className="text-center text-lg font-black text-slate-800">
              {selectedSchool.name} 합격 분석
            </h3>
        
            {/* 점수 / 합격률 */}
            <div className="grid grid-cols-2 divide-x border rounded-xl overflow-hidden">
              <div className="py-6 text-center">
                <p className="text-[11px] font-black text-slate-400 uppercase mb-1">
                  Score
                </p>
                <p className="text-3xl font-black text-slate-900">
                  {result.score}
                </p>
              </div>
        
              <div className="py-6 text-center">
                <p className="text-[11px] font-black text-slate-400 uppercase mb-1">
                  Acceptance
                </p>
                <p
                  className={`text-3xl font-black ${
                    result.probability >= 80
                      ? 'text-emerald-500'
                      : result.probability >= 60
                      ? 'text-indigo-500'
                      : 'text-rose-400'
                  }`}
                >
                  {result.probability}%
                </p>
              </div>
            </div>
        
            {/* 합격률 바 */}
            <div className="space-y-2">
              <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
                <div
                  style={{ width: `${result.probability}%` }}
                  className={`h-full transition-all duration-700 ease-out rounded-full ${
                    result.probability >= 80
                      ? 'bg-emerald-500'
                      : result.probability >= 60
                      ? 'bg-indigo-500'
                      : 'bg-rose-400'
                  }`}
                />
              </div>
        
              <p className="text-center text-[11px] text-slate-400">
                ※ 학교별 가중치를 반영한 참고용 예측치입니다.
              </p>
            </div>
          </div>
        )}




        <footer className="text-center text-xs text-slate-400 pt-8">
          © {new Date().getFullYear()} Pass Meter · Yeom Woo Jin
        </footer>
      </div>
    </main>
  );
}
