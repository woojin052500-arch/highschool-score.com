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
    { id: "korean", name: "국어" },
    { id: "english", name: "영어" },
    { id: "math", name: "수학" },
    { id: "science", name: "과학" },
    { id: "social", name: "사회" },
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

  if (!selectedSchool) {
    return (
      <main className="min-h-screen p-6" style={{ backgroundColor: "#ffffff", color: "#000000" }}>
        <div className="max-w-4xl mx-auto space-y-6">
          <h1 className="text-3xl font-black text-center">지원 학교를 선택하세요</h1>
          <div className="grid md:grid-cols-3 gap-4">
            {schools.map(school => (
              <button
                key={school.id}
                onClick={() => setSelectedSchoolId(school.id)}
                className="bg-white rounded-2xl p-5 shadow hover:shadow-lg text-left transition"
                style={{ color: "#000000" }}
              >
                <p className="text-xs">{school.type}</p>
                <p className="font-black text-lg">{school.name}</p>
                <p className="text-xs mt-1">{school.location}</p>
              </button>
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen py-10 px-4" style={{ backgroundColor: "#ffffff", color: "#000000" }}>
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

        <h1 className="text-3xl font-black">{selectedSchool.name} 합격률 계산기</h1>

        {semesters.map(sem => (
          <div key={sem} className="bg-white p-4 rounded-xl shadow" style={{ color: "#000000" }}>
            <p className="font-bold mb-2">{sem}</p>
            <div className="grid grid-cols-5 gap-2">
              {subjects.map(subj => (
                <input
                  key={subj.id}
                  type="number"
                  placeholder={subj.name}
                  className="border p-2 rounded text-center"
                  style={{ color: "#000000" }}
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
          <div className="bg-white p-6 rounded-2xl shadow space-y-3" style={{ color: "#000000" }}>
            <p className="text-center font-black text-lg">예측 결과</p>
            <p className="text-center">점수: {result.score}</p>
            <p className="text-center">합격 확률: {result.probability}%</p>
          </div>
        )}
      </div>
    </main>
  );
}
