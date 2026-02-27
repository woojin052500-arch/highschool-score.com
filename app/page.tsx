"use client";

import { useState, useMemo } from "react";
import { schools } from "../data/school";
import {
  calculateScore,
  calculateAcceptanceProbability,
  GradeSemesterInput,
} from "../lib/calculateScore";

type SubjectScore = {
  korean: number;
  english: number;
  math: number;
  science: number;
  social?: number;
  history?: number;
  hanmun?: number;
};

const createEmptySemester = (): SubjectScore => ({
  korean: 0,
  english: 0,
  math: 0,
  science: 0,
});

export default function Home() {
  const semesters: (keyof GradeSemesterInput)[] = [
    "1학년 1학기",
    "1학년 2학기",
    "2학년 1학기",
    "2학년 2학기",
    "3학년 1학기",
    "3학년 2학기",
  ];

  const coreSubjects = [
    { id: "korean", name: "국어" },
    { id: "english", name: "영어" },
    { id: "math", name: "수학" },
    { id: "science", name: "과학" },
  ];

  const optionalSubjects = [
    { id: "social", name: "사회" },
    { id: "history", name: "역사" },
    { id: "hanmun", name: "한문" },
    { id: "none", name: "해당없음" },
  ];

  const [enableThirdSecond, setEnableThirdSecond] = useState(false);
  const [selectedOptional, setSelectedOptional] = useState<
    Record<string, string>
  >({});

  const [grades, setGrades] = useState<GradeSemesterInput>(
    semesters.reduce(
      (acc, sem) => ({
        ...acc,
        [sem]: createEmptySemester(),
      }),
      {} as GradeSemesterInput
    )
  );

  const [selectedSchoolId, setSelectedSchoolId] = useState("");
  const [result, setResult] = useState<{
    score: number;
    probability: number;
  } | null>(null);

  const selectedSchool = useMemo(
    () => schools.find((s) => s.id === selectedSchoolId),
    [selectedSchoolId]
  );

  function handleCalculate() {
    if (!selectedSchool) return;

    const filteredGrades = { ...grades };

    // ✅ 3학년 2학기 체크 안 하면 완전 제외
    if (!enableThirdSecond) {
      delete filteredGrades["3학년 2학기"];
    }

    const score = calculateScore(selectedSchool, filteredGrades);
    const probability = calculateAcceptanceProbability(selectedSchool, score);

    setResult({ score, probability });
  }

  if (!selectedSchool) {
    return (
      <main className="min-h-screen p-6 bg-white text-black">
        <div className="max-w-5xl mx-auto space-y-8">
          <h1 className="text-4xl font-extrabold text-center text-blue-900">
            지원 학교 선택
          </h1>

          <div className="grid md:grid-cols-3 gap-6">
            {schools.map((school) => (
              <button
                key={school.id}
                onClick={() => setSelectedSchoolId(school.id)}
                className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition"
              >
                <p className="text-sm text-gray-500">{school.type}</p>
                <p className="font-extrabold text-xl text-blue-800 mt-1">
                  {school.name}
                </p>
                <p className="text-sm text-gray-400 mt-1">{school.location}</p>
              </button>
            ))}
          </div>
        </div>
      </main>
    );
  }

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

        {/* 학교 정보 */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 shadow-md space-y-3">
          <h1 className="text-3xl font-extrabold text-blue-900">
            {selectedSchool.name}
          </h1>
          <p className="text-sm text-gray-600">📍 {selectedSchool.location}</p>
          <p className="text-sm text-gray-600">👥 {selectedSchool.studentCount}</p>
          <p className="text-sm text-gray-600">🏫 {selectedSchool.history}</p>
          <p className="text-gray-800 leading-relaxed mt-2">
            {selectedSchool.description}
          </p>
        </div>

        <h2 className="text-2xl font-bold text-blue-800 mt-6">
          합격률 계산기
        </h2>

        {semesters.map((sem) => {
          const isThirdSecond = sem === "3학년 2학기";

          return (
            <div key={sem} className="bg-gray-50 p-5 rounded-xl shadow-md">
              {isThirdSecond && (
                <div className="mb-4">
                  <label className="flex items-center gap-2 font-semibold text-blue-700">
                    <input
                      type="checkbox"
                      checked={enableThirdSecond}
                      onChange={(e) => setEnableThirdSecond(e.target.checked)}
                    />
                    3학년 2학기 성적 입력
                  </label>
                </div>
              )}

              {isThirdSecond && !enableThirdSecond ? null : (
                <>
                  <p className="font-bold mb-3 text-blue-700">{sem}</p>

                  {/* 핵심 과목 */}
                  <div className="grid grid-cols-4 gap-3 mb-4">
                    {coreSubjects.map((subj) => (
                      <input
                        key={subj.id}
                        type="number"
                        min={0}
                        max={100}
                        placeholder={subj.name}
                        className="border p-2 rounded text-center"
                        onChange={(e) =>
                          setGrades((prev) => ({
                            ...prev,
                            [sem]: {
                              ...prev[sem],
                              [subj.id]: Number(e.target.value),
                            },
                          }))
                        }
                      />
                    ))}
                  </div>

                  {/* 선택 과목 */}
                  <select
                    className="border p-2 rounded mb-3"
                    onChange={(e) => {
                      const value = e.target.value;

                      setSelectedOptional((prev) => ({
                        ...prev,
                        [sem]: value,
                      }));

                      // 🔥 선택과목 변경 시 기존 값 초기화
                      setGrades((prev) => ({
                        ...prev,
                        [sem]: {
                          ...prev[sem],
                          social: undefined,
                          history: undefined,
                          hanmun: undefined,
                        },
                      }));
                    }}
                  >
                    <option value="">선택과목 선택</option>
                    {optionalSubjects.map((subj) => (
                      <option key={subj.id} value={subj.id}>
                        {subj.name}
                      </option>
                    ))}
                  </select>

                  {selectedOptional[sem] &&
                    selectedOptional[sem] !== "none" && (
                      <input
                        type="number"
                        min={0}
                        max={100}
                        placeholder="선택과목 점수"
                        className="border p-2 rounded text-center w-full"
                        onChange={(e) =>
                          setGrades((prev) => ({
                            ...prev,
                            [sem]: {
                              ...prev[sem],
                              [selectedOptional[sem]]: Number(e.target.value),
                            },
                          }))
                        }
                      />
                    )}
                </>
              )}
            </div>
          );
        })}

        <button
          onClick={handleCalculate}
          className="w-full py-4 bg-blue-800 text-white rounded-xl font-bold hover:bg-blue-900 transition"
        >
          합격률 분석
        </button>

        {result && (
          <div className="bg-gray-50 p-6 rounded-xl shadow-lg">
            <p className="font-extrabold text-xl text-blue-900">
              {selectedSchool.name} 합격 분석
            </p>

            <div className="flex justify-around mt-4">
              <div>
                <p>점수</p>
                <p className="font-bold text-blue-800">{result.score}</p>
              </div>
              <div>
                <p>합격 확률</p>
                <p className="font-bold text-blue-800">
                  {result.probability}%
                </p>
              </div>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-5 mt-4">
              <div
                className="bg-blue-700 h-5 rounded-full transition-all duration-500"
                style={{ width: `${result.probability}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <footer className="mt-16 py-6 text-center text-sm text-gray-500">
        © 2026 염우진. All rights reserved.
      </footer>
    </main>
  );
}