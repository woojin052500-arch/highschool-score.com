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
    { id: "korean", name: "국어", placeholderColor: "text-red-400" },
    { id: "english", name: "영어", placeholderColor: "text-blue-400" },
    { id: "math", name: "수학", placeholderColor: "text-green-400" },
    { id: "science", name: "과학", placeholderColor: "text-yellow-400" },
    { id: "social", name: "사회", placeholderColor: "text-purple-400" },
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

  // --- 첫 화면 ---
  if (!selectedSchool) {
    return (
      <main className="min-h-screen p-6 bg-white text-black">
        <div className="max-w-5xl mx-auto space-y-8">

          {/* 사용법 안내 */}
          <div className="bg-purple-50 border-l-4 border-purple-400 p-6 rounded-xl shadow-md">
            <p className="font-bold text-purple-700 text-lg mb-2">사용법 안내</p>
            <ul className="list-disc list-inside text-purple-900 space-y-1 text-sm">
              <li>원하는 학교를 선택하세요.</li>
              <li>각 학기별 내신 점수를 입력하세요.</li>
              <li>과목별 점수는 0~100 점 범위로 입력합니다.</li>
              <li>합격률 분석 버튼을 눌러 예상 점수와 합격 확률을 확인하세요.</li>
            </ul>
          </div>

          <h1 className="text-4xl font-extrabold text-center text-blue-900">지원 학교 선택</h1>

          <div className="grid md:grid-cols-3 gap-6">
            {schools.map(school => (
              <button
                key={school.id}
                onClick={() => setSelectedSchoolId(school.id)}
                className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition transform hover:-translate-y-1 text-left"
              >
                <p className="text-sm text-gray-500">{school.type}</p>
                <p className="font-extrabold text-xl text-blue-800 mt-1">{school.name}</p>
                <p className="text-sm text-gray-400 mt-1">{school.location}</p>
              </button>
            ))}
          </div>
        </div>
      </main>
    );
  }

  // --- 계산기 화면 ---
  return (
    <main className="min-h-screen py-10 px-6 bg-white text-black">
      <div className="max-w-3xl mx-auto space-y-8">

        <button
          onClick={() => {
            setSelectedSchoolId("");
            setResult(null);
          }}
          className="text-sm text-blue-600 font-semibold hover:underline"
        >
          ← 학교 다시 선택
        </button>

        <h1 className="text-3xl md:text-4xl font-extrabold text-blue-900">{selectedSchool.name} 합격률 계산기</h1>

        {semesters.map(sem => (
          <div key={sem} className="bg-gray-50 p-5 rounded-xl shadow-md">
            <p className="font-bold mb-3 text-blue-700">{sem}</p>
            <div className="grid grid-cols-5 gap-3">
              {subjects.map(subj => (
                <input
                  key={subj.id}
                  type="number"
                  placeholder={subj.name}
                  className={`border border-gray-300 p-2 rounded text-center font-semibold text-blue-900 placeholder-${subj.placeholderColor} focus:outline-none focus:ring-2 focus:ring-blue-300`}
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
          className="w-full py-4 bg-blue-800 text-white rounded-xl font-extrabold hover:bg-blue-900 transition"
        >
          합격률 분석
        </button>

        {result && (
          <div className="bg-gray-100 p-6 rounded-xl shadow-lg space-y-3 text-center">
            <p className="font-extrabold text-xl text-blue-900">예측 결과</p>
            <p className="text-red-600 font-bold text-lg">점수: {result.score}</p>
            <p className="text-green-600 font-bold text-lg">합격 확률: {result.probability}%</p>
          </div>
        )}
      </div>
    </main>
  );
}
