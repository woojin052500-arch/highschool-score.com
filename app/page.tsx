"use client";

import { useState, useMemo } from "react";
import { schools } from "../data/school";
import {
  calculateScore,
  calculateAcceptanceProbability,
  GradeSemesterInput,
} from "../lib/calculateScore";

export default function Home() {
  const semesters: (keyof GradeSemesterInput)[] = [
    "1학년 1학기",
    "1학년 2학기",
    "2학년 1학기",
    "2학년 2학기",
    "3학년 1학기",
    "3학년 2학기",
  ];

  // 공통 필수 과목
  const coreSubjects = [
    { id: "korean", name: "국어" },
    { id: "english", name: "영어" },
    { id: "math", name: "수학" },
    { id: "science", name: "과학" },
  ];

  // 선택 과목
  const optionalSubjects = [
    { id: "social", name: "사회" },
    { id: "history", name: "역사" },
    { id: "hanmun", name: "한문" },
    { id: "none", name: "해당없음" },
  ];

  // 학기별 선택 과목 상태
  const [selectedOptional, setSelectedOptional] = useState<
    Record<string, string>
  >({});

  // 3학년 2학기 사용 여부
  const [enableThirdSecond, setEnableThirdSecond] = useState(false);

  // 점수 상태
  const [grades, setGrades] = useState<GradeSemesterInput>(
    semesters.reduce(
      (acc, sem) => ({
        ...acc,
        [sem]: {},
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
    const score = calculateScore(selectedSchool, grades);
    const probability = calculateAcceptanceProbability(selectedSchool, score);
    setResult({ score, probability });
  }

  // ---------------- 학교 선택 화면 ----------------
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
                <p className="text-sm text-gray-400 mt-1">
                  {school.location}
                </p>
              </button>
            ))}
          </div>
        </div>
      </main>
    );
  }

  // ---------------- 계산기 화면 ----------------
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

        <h1 className="text-3xl font-extrabold text-blue-900">
          {selectedSchool.name} 합격률 계산기
        </h1>

        {semesters.map((sem) => {
          const isThirdSecond = sem === "3학년 2학기";

          return (
            <div key={sem} className="bg-gray-50 p-5 rounded-xl shadow-md">

              {/* 3학년 2학기 체크박스 항상 표시 */}
              {isThirdSecond && (
                <div className="mb-4">
                  <label className="flex items-center gap-2 font-semibold text-blue-700">
                    <input
                      type="checkbox"
                      checked={enableThirdSecond}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setEnableThirdSecond(checked);

                        // 체크 해제 시 점수 초기화
                        if (!checked) {
                          setGrades((prev) => ({
                            ...prev,
                            [sem]: {},
                          }));
                          setSelectedOptional((prev) => ({
                            ...prev,
                            [sem]: "",
                          }));
                        }
                      }}
                    />
                    3학년 2학기 성적 입력
                  </label>
                </div>
              )}

              {/* 3-2이고 체크 안되어 있으면 입력 숨김 */}
              {isThirdSecond && !enableThirdSecond ? null : (
                <>
                  <p className="font-bold mb-3 text-blue-700">{sem}</p>

                  {/* 필수 과목 */}
                  <div className="grid grid-cols-4 gap-3 mb-4">
                    {coreSubjects.map((subj) => (
                      <input
                        key={subj.id}
                        type="number"
                        placeholder={subj.name}
                        min={0}
                        max={100}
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

                  {/* 선택 과목 선택 */}
                  <select
                    value={selectedOptional[sem] || ""}
                    onChange={(e) =>
                      setSelectedOptional((prev) => ({
                        ...prev,
                        [sem]: e.target.value,
                      }))
                    }
                    className="border p-2 rounded mb-3"
                  >
                    <option value="">선택과목 선택</option>
                    {optionalSubjects.map((subj) => (
                      <option key={subj.id} value={subj.id}>
                        {subj.name}
                      </option>
                    ))}
                  </select>

                  {/* 선택 과목 점수 입력 */}
                  {selectedOptional[sem] &&
                    selectedOptional[sem] !== "none" && (
                      <input
                        type="number"
                        placeholder={
                          optionalSubjects.find(
                            (s) => s.id === selectedOptional[sem]
                          )?.name
                        }
                        min={0}
                        max={100}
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
                <p className="font-bold text-blue-800">
                  {result.score}
                </p>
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
    </main>
  );
}
