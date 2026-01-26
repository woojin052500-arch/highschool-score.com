"use client"

import { useState } from "react";
import Head from "next/head";
import { schools, School } from "../data/school";
import {
  calculateScore,
  calculateAcceptanceProbability,
  GradeSemesterInput,
} from "../lib/calculateScore";

export default function Home() {
  const [schoolType, setSchoolType] = useState<"과학고" | "외고">("과학고");
  const [selectedSchoolId, setSelectedSchoolId] = useState(
    schools.find(s => s.type === "과학고")!.id
  );
  const semesters: (keyof GradeSemesterInput)[] = [
    "1학년 1학기",
    "1학년 2학기",
    "2학년 1학기",
    "2학년 2학기",
    "3학년 1학기",
    "3학년 2학기",
  ];
  const subjects = ["korean", "math", "english", "science", "social"] as const;

  const [grades, setGrades] = useState<GradeSemesterInput>({
    "1학년 1학기": { korean: 0, math: 0, english: 0, science: 0, social: 0 },
    "1학년 2학기": { korean: 0, math: 0, english: 0, science: 0, social: 0 },
    "2학년 1학기": { korean: 0, math: 0, english: 0, science: 0, social: 0 },
    "2학년 2학기": { korean: 0, math: 0, english: 0, science: 0, social: 0 },
    "3학년 1학기": { korean: 0, math: 0, english: 0, science: 0, social: 0 },
    "3학년 2학기": { korean: 0, math: 0, english: 0, science: 0, social: 0 },
  });

  const [result, setResult] = useState<{ score: number; probability: number } | null>(null);

  function handleChange(
    sem: keyof GradeSemesterInput,
    subject: keyof typeof grades["1학년 1학기"],
    val: number
  ) {
    setGrades(prev => ({
      ...prev,
      [sem]: { ...prev[sem], [subject]: val },
    }));
  }

  function handleCalculate() {
    const school = schools.find(s => s.id === selectedSchoolId)!;
    const score = calculateScore(school, grades);
    const probability = calculateAcceptanceProbability(school, score);
    setResult({ score, probability });
  }

  const getBarColor = (prob: number) => {
    if (prob >= 80) return "bg-blue-600";
    if (prob >= 50) return "bg-blue-400";
    return "bg-gray-400";
  };

  const selectedSchool = schools.find(s => s.id === selectedSchoolId);

  return (
    <>
      <Head>
        <title>특목고 점수&합격률 계산기</title>
      </Head>

      <main className="max-w-4xl mx-auto p-8 font-sans">
        {/* 페이지 설명 */}
        <div className="mb-6 text-center text-gray-700">
          <p className="text-lg">
            이 사이트는 특목고 점수 기반 합격 확률 계산기입니다.
            1~3학년 내신 점수 입력 후 합격 확률을 확인할 수 있습니다.
          </p>
        </div>

        {/* 학교 종류 선택 */}
        <div className="flex justify-center gap-4 mb-6">
          {["과학고", "외고"].map(type => (
            <button
              key={type}
              onClick={() => {
                setSchoolType(type as "과학고" | "외고");
                const firstSchool = schools.find(s => s.type === type);
                setSelectedSchoolId(firstSchool!.id);
              }}
              className={`px-4 py-2 rounded font-semibold ${
                schoolType === type
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700"
              }`}
            >
              {type} 계산기
            </button>
          ))}
        </div>

        {/* 학교 선택 */}
        <div className="mb-6">
          <label className="block font-semibold mb-2">학교 선택</label>
          <select
            className="w-full border rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={selectedSchoolId}
            onChange={e => setSelectedSchoolId(e.target.value)}
          >
            {schools
              .filter(s => s.type === schoolType)
              .map(s => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
          </select>
        </div>

        {/* 학교 특징 */}
        {selectedSchool && (
          <div className="mb-6 p-4 bg-gray-100 rounded">
           
          <h3 className="font-bold mb-2 text-gray-800">{selectedSchool.name} 특징</h3>
          <ul className="list-disc list-inside text-gray-700">
            <li>학교 유형: {selectedSchool.type}</li>
            <li>
              주요 과목 가중치: 
              국어 {selectedSchool.subjectWeights.korean}, 
              수학 {selectedSchool.subjectWeights.math}, 
              영어 {selectedSchool.subjectWeights.english}, 
              과학 {selectedSchool.subjectWeights.science}, 
              사회 {selectedSchool.subjectWeights.social}
            </li>
            <li>학기별 가중치: {selectedSchool.gradeWeights.semesterWeights.join(", ")}</li>
          </ul>
        </div>
        )}

        {/* 학기별 성적 입력 */}
        <div className="mb-6 p-4 bg-gray-100 rounded">
          {semesters.map(s => (
            <div key={s} className="mb-4">
              <h4 className="font-semibold mb-2 text-gray-700">{s}</h4>
              <div className="grid grid-cols-5 gap-2">
                {subjects.map(subj => (
                  <div key={subj} className="flex flex-col">
                    <label className="text-sm text-gray-600 text-center">{subj}</label>
                    <input
                      type="number"
                      placeholder="0"
                      min={0}
                      max={100}
                      className="border rounded p-2 text-center focus:outline-none focus:ring-2 focus:ring-blue-400"
                      value={grades[s][subj]}
                      onChange={e => handleChange(s, subj, Number(e.target.value))}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* 점수 계산 버튼 */}
        <button
          onClick={handleCalculate}
          className="w-full py-3 mb-6 text-white font-semibold rounded bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-indigo-600 hover:to-blue-500 transition-colors"
        >
          점수 계산
        </button>

        {/* 결과 표시 */}
        {result && selectedSchool && (
          <div className="p-6 rounded-lg shadow-lg bg-gradient-to-r from-gray-100 to-gray-200">
            <h3 className="font-bold text-xl mb-2 text-gray-800">
              {selectedSchool.name} 합격 결과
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
  );
}
