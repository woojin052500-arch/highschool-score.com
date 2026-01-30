"use client";

import { useState, useMemo } from 'react';
import { schools } from '../data/school'; 
import { calculateScore, calculateAcceptanceProbability, GradeSemesterInput } from '../lib/calculateScore';

export default function Home() {
  // 학기 및 과목 정의
  const semesters: (keyof GradeSemesterInput)[] = [
    '1학년 1학기', '1학년 2학기', '2학년 1학기', '2학년 2학기', '3학년 1학기', '3학년 2학기'
  ];

  const subjects = [
    { id: 'korean', name: '국어' }, { id: 'english', name: '영어' },
    { id: 'math', name: '수학' }, { id: 'science', name: '과학' }, { id: 'social', name: '사회' }
  ] as const;

  // 상태 관리
  const [calcType, setCalcType] = useState<'과학고' | '외고'>('과학고');
  const [selectedSchoolId, setSelectedSchoolId] = useState('');
  const [grades, setGrades] = useState<GradeSemesterInput>(
    semesters.reduce((acc, sem) => ({
      ...acc, [sem]: { korean: 0, math: 0, english: 0, science: 0, social: 0 }
    }), {} as GradeSemesterInput)
  );
  const [result, setResult] = useState<{ score: number; probability: number } | null>(null);

  // 선택된 학교 객체 찾기
  const selectedSchool = useMemo(() => 
    schools.find(s => s.id === selectedSchoolId), [selectedSchoolId]
  );

  // 탭 변경 시 리스트 필터링
  const filteredSchools = schools.filter(s => s.type === calcType);

  // 계산 실행 함수
  function handleCalculate() {
    if (!selectedSchool) return;
    const score = calculateScore(selectedSchool, grades);
    const probability = calculateAcceptanceProbability(selectedSchool, score);
    setResult({ score, probability });
  }

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 text-slate-900 font-sans">
      <div className="max-w-2xl mx-auto space-y-8">
        
        {/* 사이트 제목 */}
        <div className="text-center space-y-2" role = "name">
          <h1 className="text-4xl font-black text-indigo-700 tracking-tight">특목고 합격률 계산기</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">High School Admission Analyzer</p>
        </div>

        {/* 1. 사용법 안내 섹션 */}
        <section className="bg-indigo-600 rounded-[2rem] p-7 text-white shadow-xl shadow-indigo-100 transition-all hover:scale-[1.01]">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <span className="mr-2"></span> 서비스 사용법
          </h2>
          <div className="space-y-3 text-indigo-50 text-sm leading-relaxed font-medium">
            <p className="flex items-start"><span className="mr-2 text-indigo-300 font-bold">01.</span> 상단 탭에서 본인이 지망하는 학교의 유형(과학고/외고)을 선택하세요.</p>
            <p className="flex items-start"><span className="mr-2 text-indigo-300 font-bold">02.</span> 12개 명문 특목고 리스트 중 분석을 원하는 학교를 클릭하세요.</p>
            <p className="flex items-start"><span className="mr-2 text-indigo-300 font-bold">03.</span> 아래 성적 입력 섹션에서 각 학기별 성취도를 숫자로 입력하세요.</p>
            <p className="flex items-start"><span className="mr-2 text-indigo-300 font-bold">04.</span> 학교별 고유 가중치가 적용된 합격 리포트를 실시간으로 확인하세요.</p>
          </div>
        </section>

        {/* 2. 학교 유형 선택 탭 */}
        <div className="flex p-1.5 bg-slate-200 rounded-2xl shadow-inner" role = "choose">
          {(['과학고', '외고'] as const).map((type) => (
            <button
              key={type}
              onClick={() => { setCalcType(type); setSelectedSchoolId(''); setResult(null); }}
              className={`flex-1 py-4 rounded-xl font-black transition-all duration-300 ${
                calcType === type ? "bg-white text-indigo-600 shadow-md" : "text-slate-500 hover:text-slate-600"
              }`}
            >
              {type} 계산기
            </button>
          ))}
        </div>

        {/* 3. 학교 선택 및 상세 정보 카드 */}
        <section className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm space-y-6">
          <div role = "button">
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 ml-1 tracking-widest">Target School Selection</label>
            <select
              className="w-full p-4 rounded-2xl border-2 border-slate-100 focus:border-indigo-500 outline-none transition-all bg-slate-50 font-bold text-slate-700"
              value={selectedSchoolId}
              onChange={e => { setSelectedSchoolId(e.target.value); setResult(null); }}
            >
              <option value="">분석할 학교를 선택해 주세요 (총 12개교)</option>
              {filteredSchools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>

          {selectedSchool && (
            <div className="p-6 bg-slate-900 rounded-3xl text-white animate-in fade-in slide-in-from-top-3 duration-500 shadow-2xl">
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-2xl font-black text-indigo-300">{selectedSchool.name}</h3>
                <div className="flex gap-2">
                  <span className="bg-slate-800 px-3 py-1 rounded-full text-[10px] font-bold text-slate-400 border border-slate-700 uppercase">{selectedSchool.type}</span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="space-y-3">
                  <p className="flex items-center"><span className="w-20 font-bold text-slate-500 text-[10px] uppercase tracking-tighter">Location</span> <span className="font-medium text-slate-200">{selectedSchool.location}</span></p>
                  <p className="flex items-center"><span className="w-20 font-bold text-slate-500 text-[10px] uppercase tracking-tighter">Students</span> <span className="font-medium text-slate-200">{selectedSchool.studentCount}</span></p>
                  <p className="flex items-center"><span className="w-20 font-bold text-slate-500 text-[10px] uppercase tracking-tighter">History</span> <span className="font-medium text-slate-200">{selectedSchool.history}</span></p>
                </div>
                <div className="pt-4 md:pt-0 md:pl-6 md:border-l md:border-slate-800">
                  <p className="text-xs leading-relaxed text-slate-400 italic">
                    "{selectedSchool.description}"
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 4. 성적 입력 (회색 컨테이너 배경) */}
        <section className="bg-slate-200/50 p-6 rounded-[3rem] space-y-6 border border-slate-200">
          <div className="flex justify-between items-center px-2">
            <h3 className="font-black text-slate-700 text-lg">기록부 성적 입력</h3>
            <span className="text-[9px] bg-slate-300 px-2.5 py-1 rounded-full font-black text-slate-500 uppercase tracking-widest">Dashboard</span>
          </div>

          <div className="space-y-4">
            {semesters.map(sem => (
              <div key={sem} className="bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100 hover:border-indigo-200 transition-all group">
                <h4 className="text-[10px] font-black text-indigo-500 mb-4 ml-1 uppercase tracking-[0.2em]">{sem}</h4>
                <div className="grid grid-cols-5 gap-3">
                  {subjects.map(subj => (
                    <div key={subj.id} className="space-y-2">
                      <p className="text-[10px] font-black text-slate-400 text-center uppercase tracking-tighter">{subj.name}</p>
                      <input
                        type="number"
                        placeholder="0"
                        className="w-full p-3 bg-slate-50 border-2 border-slate-50 rounded-xl text-center font-bold text-sm focus:border-indigo-400 focus:bg-white outline-none transition-all placeholder:text-slate-300"
                        onChange={e => setGrades(prev => ({ 
                          ...prev, 
                          [sem]: { ...prev[sem], [subj.id]: Number(e.target.value) } 
                        }))}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. 분석 버튼 */}
        <button
          onClick={handleCalculate}
          disabled={!selectedSchoolId}
          className="w-full py-7 bg-slate-900 text-white rounded-[2.5rem] font-black text-xl hover:bg-black hover:shadow-2xl hover:-translate-y-1 transition-all active:scale-95 disabled:bg-slate-300 disabled:shadow-none disabled:translate-y-0 shadow-xl"
        >
          {selectedSchoolId ? `${selectedSchool?.name} 합격률 분석 시작` : "먼저 학교를 선택해 주세요"}
        </button>

        {/* 결과 분석 섹션 */}
        {result && (
          <div className="p-10 rounded-[3rem] shadow-2xl bg-white border-4 border-indigo-50 animate-in zoom-in slide-in-from-bottom-5 duration-700">
            <div className="text-center mb-10">
              <h3 className="font-black text-3xl text-slate-900 mb-2">종합 합격 분석 리포트</h3>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">Confidential Analysis</p>
            </div>
            
            <div className="space-y-10">
               {/* 수치 요약 */}
               <div className="flex justify-around items-center py-8 border-y border-slate-100">
                 <div className="text-center">
                   <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Score</p>
                   <p className="text-4xl font-black text-slate-900">{result.score}</p>
                 </div>
                 <div className="w-[1px] h-12 bg-slate-100"></div>
                 <div className="text-center">
                   <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Probability</p>
                   <p className={`text-4xl font-black ${result.probability >= 80 ? 'text-emerald-500' : 'text-indigo-600'}`}>
                     {result.probability}%
                   </p>
                 </div>
               </div>

               {/* 게이지 바 */}
               <div className="space-y-4">
                 <div className="flex justify-between items-end px-1">
                   <span className="text-[10px] font-black text-slate-500 uppercase">Analysis Gauge</span>
                   <span className="text-[10px] font-bold text-slate-300 tracking-widest">SAFETY ↔ DANGER</span>
                 </div>
                 <div className="overflow-hidden h-5 flex rounded-full bg-slate-100 p-1 border border-slate-50">
                   <div 
                    style={{ width: `${result.probability}%` }} 
                    className={`shadow-lg flex flex-col text-center whitespace-nowrap text-white justify-center transition-all duration-1000 ease-out rounded-full ${
                      result.probability >= 80 ? 'bg-emerald-500' : 'bg-indigo-600'
                    }`}
                   ></div>
                 </div>
                 <p className="text-center text-[11px] text-slate-400 font-medium">
                   ※ 위 결과는 학교별 가중치가 적용된 예측치이며, 실제 전형 결과와 다를 수 있습니다.
                 </p>
               </div>
            </div>
          </div>
        )}

        <footer className="text-center pt-8 pb-12 border-t border-slate-100">
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em]">
            © {new Date().getFullYear()} Pass Meter · Developed by Yeom Woo Jin All rights reserved.
          </p>
        </footer>
      </div>
      <section className="mt-12 text-gray-700 leading-relaxed">
        <h2 className="text-2xl font-bold mb-4">특목고 합격 확률 계산기란?</h2>
        <p className="mb-3">
          본 사이트는 중학생을 대상으로 과학고·외국어고 진학을
          준비하는 학생들을 위해 제작된 특목고 내신 기반 합격 확률 계산기입니다.
        </p>
        <p className="mb-3">
          1학년부터 3학년까지의 학기별 성적을 입력하면
          학교별 가중치를 반영하여 예상 합격 점수와 확률을 제공합니다.
        </p>
        <p>
          실제 합격 컷라인 데이터를 참고하여 계산되며,
          진학 상담 및 목표 설정에 참고용으로 활용할 수 있습니다.
        </p>
      </section>
    </main>
  );
}
