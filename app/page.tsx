"use client";

import { useState, useMemo } from "react";
import { schools } from "../data/school";
import { calculateScore, calculateAcceptanceProbability, GradeSemesterInput } from "../lib/calculateScore";

export default function Home() {
  const semesters: (keyof GradeSemesterInput)[] = [
    "1학년 1학기",
    "1학년 2학기",
    "2학년 1학기",
    "2학년 2학기",
    "3학년 1학기",
    "3학년 2학기",
  ];

  const subjects = [
    { id: "korean", name: "국어", color: "text-red-500" },
    { id: "english", name: "영어", color: "text-blue-500" },
    { id: "math", name: "수학", color: "text-green-500" },
    { id: "science", name: "과학", color: "text-yellow-500" },
    { id: "social", name: "사회", color: "text-purple-500" },
  ] as const;

  const [selectedSchoolId, setSelectedSchoolId] = useState("");
  const [grades, setGrades] = useState<GradeSemesterInput>(
    semesters.reduce((acc, sem) => ({
      ...acc,
      [sem]: { korean: 0, math: 0, english: 0, science: 0, social: 0 },
    }), {} as GradeSemesterInput)
  );

  const [result, setResult] = useState<{ score: number; probability: number } | null>(null);

  const selectedSchool = useMemo(
    () => schools.find(s => s.id === selectedSchoolId),
    [selectedSchoolId]
  );

  function handleCalculate() {
    if (!selectedSchool) return;
    const score = calculateScore(selectedSchool, grades);
    const probability = calculateAcceptanceProbability(selectedSchool, score);
    setResult({ score, probability });
  }

  // 첫 화면 – 학교 선택 & 사용법 안내
  if (!selectedSchool) {
    return (
      <main className="min-h-screen p-6 bg-white text-black">
        <div className="max-w-4xl mx-auto space-y-6">

          {/* 사용법 안내 */}
          <div className="bg-indigo-50 border-l-4 border-indigo-400 p-4 rounded shadow">
            <p className="font-bold text-indigo-700">사용법 안내</p>
            <ul className="list-disc list-inside text-sm text-indigo-900">
              <li>원하는 학교를 선택하세요.</li>
              <li>각 학기별 내신 점수를 입력하세요.</li>
              <li>과목별 점수는 0~100 점 범위로 입력합니다.</li>
              <li>합격률 분석 버튼을 눌러 예상 점수와 합격 확률을 확인하세요.</li>
            </ul>
          </div>

          <h1 className="text-3xl font-black text-center text-indigo-700">
            지원 학교를 선택하세요
          </h1>

          <div className="grid md:grid-cols-3 gap-4">
            {schools.map(school => (
              <button
                key={school.id}
                onClick={() => setSelectedSchoolId(school.id)}
                className="bg-white rounded-2xl p-5 shadow hover:shadow-lg text-left transition"
              >
                <p className="text-xs text-gray-500">{school.type}</p>
                <p className="font-black text-lg text-indigo-600">{school.name}</p>
                <p className="text-xs text-gray-400 mt-1">{school.location}</p>
              </button>
            ))}
          </div>
        </div>
      </main>
    );
  }

  // 계산기 화면
  return (
    <main className="min-h-screen py-10 px-4 bg-white text-black">
      <div className="max-w-2xl mx-auto space-y-6">

        <button
          onClick={() => {
            setSelectedSchoolId("");
            setResult(null);
          }}
          className="text-sm text-indigo-600 font-bold"
        >
          ← 학교 다시 선택
        </button>

        <h1 className="text-3xl font-black text-indigo-700">{selectedSchool.name} 합격률 계산기</h1>

        {semesters.map(sem => (
          <div key={sem} className="bg-white p-4 rounded-xl shadow">
            <p className="font-bold mb-2 text-orange-600">{sem}</p>
            <div className="grid grid-cols-5 gap-2">
              {subjects.map(subj => (
                <input
                  key={subj.id}
                  type="number"
                  placeholder={subj.name}
                  className={`border p-2 rounded text-center ${subj.color}`}
                  onChange={e =>
                    setGrades(prev => ({
                      ...prev,
                      [sem]: { ...prev[sem], [subj.id]: Number(e.target.value) },
                    }))
                  }
                />
              ))}
            </div>
          </div>
        ))}

        <button
          onClick={handleCalculate}
          className="w-full py-4 bg-slate-900 text-white rounded-xl font-black"
        >
          합격률 분석
        </button>

        {result && (
          <div className="bg-white p-6 rounded-2xl shadow space-y-3">
            <p className="text-center font-black text-lg text-indigo-700">예측 결과</p>
            <p className="text-center text-red-600">점수: {result.score}</p>
            <p className="text-center text-green-600">합격 확률: {result.probability}%</p>
          </div>
        )}
      </div>
    </main>
  );
}
