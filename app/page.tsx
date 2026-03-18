"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { schools, School } from "../data/school";
import {
  calculateScore,
  calculateAcceptanceProbability,
  analyzeScores,
  GradeSemesterInput,
  SubjectScore,
  ScoreAnalysis,
} from "../lib/calculateScore";
import DetailedAnalysis from "../components/DetailedAnalysis";

// ─── Types ────────────────────────────────────────────────────────────────────
type AppMode = "home" | "calculator" | "recommend" | "detail";
type SchoolType =
  | "전체"
  | "영재학교"
  | "과학고"
  | "외고"
  | "국제고"
  | "자사고(전국)"
  | "특성화고";

// ─── Constants ────────────────────────────────────────────────────────────────
const createEmptySemester = (): SubjectScore => ({
  korean: 0,
  english: 0,
  math: 0,
  science: 0,
  social: 0,
});

const SEMESTER_LABELS: (keyof GradeSemesterInput)[] = [
  "1학년 1학기",
  "1학년 2학기",
  "2학년 1학기",
  "2학년 2학기",
  "3학년 1학기",
  "3학년 2학기",
];

const CORE_SUBJECTS = [
  { id: "korean", name: "국어" },
  { id: "english", name: "영어" },
  { id: "math", name: "수학" },
  { id: "science", name: "과학" },
];

const OPTIONAL_SUBJECTS = [
  { id: "none", name: "선택과목 없음" },
  { id: "social", name: "사회" },
  { id: "history", name: "역사" },
  { id: "hanmun", name: "한문" },
];

const REGIONS = [
  "전체", "서울", "경기", "인천", "부산", "대전", "대구", "광주", "전북",
  "세종", "강원", "충남", "경북", "전남", "울산",
];

// ─── Donate Button ────────────────────────────────────────────────────────────
function MonsterDonateButton() {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText("토스뱅크 1908-1226-7777 예금주 : 염우진").then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="flex flex-col items-center gap-3 my-4">
      <p className="text-sm text-gray-500 text-center max-w-xs leading-relaxed">
        🔋 <strong>개발자 부스팅 시켜주기</strong>
        <br />
        학원 끝나고 밤새 코딩하려면 몬스터 한 캔이 시급합니다...😭
        <br />
        71만 뷰 트래픽을 견디는 중학생 개발자에게 에너지 한 캔 선물해 주세요! 감사합니다. 💚
      </p>
      <button
        type="button"
        onClick={handleCopy}
        style={{
          backgroundColor: copied ? "#39FF14" : "#000000",
          color: copied ? "#000000" : "#39FF14",
          border: "2px solid #39FF14",
          padding: "12px 24px",
          borderRadius: "30px",
          fontWeight: "bold",
          fontSize: "15px",
          cursor: "pointer",
          transition: "all 0.3s ease",
          boxShadow: copied
            ? "0 0 20px rgba(57, 255, 20, 0.8)"
            : "0 0 10px rgba(57, 255, 20, 0.5)",
        }}
      >
        {copied ? "✅ 계좌 복사 완료!" : "🥤 몬스터 한 캔 선물하기 (계좌 복사)"}
      </button>
    </div>
  );
}

// ─── Ad Components ────────────────────────────────────────────────────────────
function KakaoAdBanner({
  unit,
  width,
  height,
  containerClass,
}: {
  unit: string;
  width: number;
  height: number;
  containerClass?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.innerHTML = "";
    const ins = document.createElement("ins");
    ins.className = "kakao_ad_area";
    ins.style.display = "none";
    ins.setAttribute("data-ad-unit", unit);
    ins.setAttribute("data-ad-width", String(width));
    ins.setAttribute("data-ad-height", String(height));
    ref.current.appendChild(ins);
    const script = document.createElement("script");
    script.src = "//t1.daumcdn.net/kas/static/ba.min.js";
    script.async = true;
    ref.current.appendChild(script);
  }, [unit, width, height]);

  return <div ref={ref} className={containerClass} />;
}

function KakaoAdLarge() {
  return (
    <KakaoAdBanner
      unit="DAN-LMPuJ53hk4gqnVud"
      width={320}
      height={100}
      containerClass="flex justify-center my-6"
    />
  );
}

function KakaoAdSmall() {
  return (
    <KakaoAdBanner
      unit="DAN-t6Tsn453R7nQhkDk"
      width={320}
      height={50}
      containerClass="flex justify-center my-4"
    />
  );
}

function StickyBannerAd() {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center bg-white border-t border-gray-200 py-1">
      <KakaoAdBanner
        unit="DAN-t6Tsn453R7nQhkDk"
        width={320}
        height={50}
      />
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function buildProcessedGrades(
  raw: GradeSemesterInput,
  optional: Record<string, string>,
  maxYear: number
): Partial<GradeSemesterInput> {
  const sems = SEMESTER_LABELS.filter((s) => parseInt(s[0]) <= maxYear);
  const result: Partial<GradeSemesterInput> = {};
  for (const sem of sems) {
    const base = { ...raw[sem] };
    const opt = optional[sem];
    if (!opt || opt === "none") {
      base.history = undefined;
      base.hanmun = undefined;
    } else if (opt === "social") {
      base.history = undefined;
      base.hanmun = undefined;
    } else if (opt === "history") {
      base.social = 0;
      base.hanmun = undefined;
    } else if (opt === "hanmun") {
      base.social = 0;
      base.history = undefined;
    }
    result[sem] = base;
  }
  return result;
}

function recommendSchools(
  grades: Partial<GradeSemesterInput>,
  region: string
): { school: School; score: number; tier: "안정" | "적정" | "도전" }[] {
  return schools
    .map((school) => {
      const score = calculateScore(school, grades);
      const prob = calculateAcceptanceProbability(school, score);
      const regionBonus =
        region !== "전체" && school.region === region ? 3 : 0;
      const adjProb = Math.min(prob + regionBonus, 99);
      const tier: "안정" | "적정" | "도전" =
        adjProb >= 70 ? "안정" : adjProb >= 40 ? "적정" : "도전";
      return { school, score, tier };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 9);
}

function typeBadgeClass(type: string) {
  if (type === "영재학교") return "bg-blue-100 text-blue-700";
  if (type === "과학고") return "bg-green-100 text-green-700";
  if (type === "외고") return "bg-orange-100 text-orange-700";
  if (type === "국제고") return "bg-purple-100 text-purple-700";
  if (type === "자사고(전국)") return "bg-red-100 text-red-700";
  if (type === "특성화고") return "bg-yellow-100 text-yellow-700";
  return "bg-gray-100 text-gray-600";
}

function tierBadgeClass(tier: string) {
  if (tier === "안정") return "bg-green-100 text-green-700";
  if (tier === "적정") return "bg-yellow-100 text-yellow-700";
  return "bg-red-100 text-red-600";
}

function tierBorderClass(tier: string) {
  if (tier === "안정") return "border-green-200";
  if (tier === "적정") return "border-yellow-200";
  return "border-red-200";
}

// ─── FilterButton ─────────────────────────────────────────────────────────────
function FilterBtn({
  active,
  onClick,
  children,
  small,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  small?: boolean;
}) {
  const size = small ? "px-3 py-1 text-xs" : "px-4 py-1.5 text-sm";
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${size} rounded-full font-bold border transition-colors ${
        active
          ? "bg-blue-800 text-white border-blue-800"
          : "bg-white text-gray-600 border-gray-300 hover:border-blue-700 hover:text-blue-700"
      }`}
    >
      {children}
    </button>
  );
}

// ─── GradeInput ───────────────────────────────────────────────────────────────
function GradeInput({
  gradeYear,
  grades,
  setGrades,
  selectedOptional,
  setSelectedOptional,
}: {
  gradeYear: number;
  grades: GradeSemesterInput;
  setGrades: (g: GradeSemesterInput) => void;
  selectedOptional: Record<string, string>;
  setSelectedOptional: (o: Record<string, string>) => void;
}) {
  const sems = SEMESTER_LABELS.filter((s) => parseInt(s[0]) <= gradeYear);

  return (
    <div className="space-y-4">
      {sems.map((sem) => (
        <div
          key={sem}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5"
        >
          <span className="inline-block bg-blue-800 text-white text-xs font-bold px-3 py-1 rounded-full mb-4">
            {sem}
          </span>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            {CORE_SUBJECTS.map((subj) => (
              <div key={subj.id} className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500">
                  {subj.name}
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="0"
                  className="border border-gray-200 rounded-lg px-3 py-2 text-center text-sm focus:outline-none focus:border-blue-500 bg-gray-50"
                  onChange={(e) =>
                    setGrades({
                      ...grades,
                      [sem]: {
                        ...grades[sem],
                        [subj.id]: Number(e.target.value),
                      },
                    })
                  }
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-500">
                선택과목
              </label>
              <select
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50 focus:outline-none focus:border-blue-500"
                value={selectedOptional[sem] ?? "none"}
                onChange={(e) => {
                  setSelectedOptional({
                    ...selectedOptional,
                    [sem]: e.target.value,
                  });
                  setGrades({
                    ...grades,
                    [sem]: {
                      ...grades[sem],
                      social: 0,
                      history: undefined,
                      hanmun: undefined,
                    },
                  });
                }}
              >
                {OPTIONAL_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedOptional[sem] && selectedOptional[sem] !== "none" && (
              <div className="flex flex-col gap-1 flex-1">
                <label className="text-xs font-semibold text-gray-500">
                  {
                    OPTIONAL_SUBJECTS.find(
                      (s) => s.id === selectedOptional[sem]
                    )?.name
                  }{" "}
                  점수
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="0"
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50 focus:outline-none focus:border-blue-500 w-full"
                  onChange={(e) =>
                    setGrades({
                      ...grades,
                      [sem]: {
                        ...grades[sem],
                        [selectedOptional[sem]]: Number(e.target.value),
                      },
                    })
                  }
                />
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── AnalysisPanel ────────────────────────────────────────────────────────────
function AnalysisPanel({ analysis }: { analysis: ScoreAnalysis }) {
  const trendColorClass =
    analysis.trend === "상승"
      ? "text-green-600"
      : analysis.trend === "하락"
      ? "text-red-500"
      : "text-yellow-500";
  const trendArrow =
    analysis.trend === "상승" ? "▲" : analysis.trend === "하락" ? "▼" : "▶";

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
      <h3 className="text-lg font-extrabold text-blue-900">성적 분석</h3>

      <div className="bg-blue-50 rounded-xl px-4 py-3 flex flex-wrap items-center gap-3">
        <span className={`font-extrabold text-lg ${trendColorClass}`}>
          {trendArrow}
        </span>
        <span className="font-bold text-gray-700 text-sm">
          성적 추이:{" "}
          <span className={`font-extrabold ${trendColorClass}`}>
            {analysis.trend}
          </span>
        </span>
        <span className="text-sm text-gray-500 ml-auto">
          {analysis.trendDetail}
        </span>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="flex-1 min-w-32 bg-green-50 border border-green-100 rounded-xl p-4">
          <p className="text-xs font-bold text-green-700 mb-2">강점 과목</p>
          <div className="flex flex-wrap gap-1">
            {analysis.strengths.map((s) => (
              <span
                key={s}
                className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
        <div className="flex-1 min-w-32 bg-red-50 border border-red-100 rounded-xl p-4">
          <p className="text-xs font-bold text-red-600 mb-2">취약 과목</p>
          <div className="flex flex-wrap gap-1">
            {analysis.weaknesses.map((s) => (
              <span
                key={s}
                className="bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded-full"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {Object.entries(analysis.subjectAverages)
          .filter(([, v]) => v > 0)
          .map(([name, val]) => (
            <div key={name} className="flex items-center gap-3">
              <span className="w-8 text-xs text-right text-gray-500 shrink-0">
                {name}
              </span>
              <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-blue-700 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${val}%` }}
                />
              </div>
              <span className="w-8 text-xs font-bold text-blue-800 shrink-0">
                {val}
              </span>
            </div>
          ))}
      </div>

      {analysis.semesterScores.length > 1 && (
        <div className="flex flex-wrap gap-2 bg-gray-50 rounded-xl p-3">
          {analysis.semesterScores.map((s, i) => (
            <div
              key={i}
              className="flex flex-col items-center flex-1 min-w-12"
            >
              <span className="text-xs text-gray-400">
                {SEMESTER_LABELS[i]?.slice(3)}
              </span>
              <span className="text-base font-extrabold text-blue-800">
                {s}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── NavBar ───────────────────────────────────────────────────────────────────
function NavBar({
  title,
  onBack,
  backLabel = "홈으로",
}: {
  title: string;
  onBack: () => void;
  backLabel?: string;
}) {
  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4">
      <button
        type="button"
        onClick={onBack}
        className="text-sm text-gray-500 hover:text-blue-800 font-semibold transition-colors"
      >
        &larr; {backLabel}
      </button>
      <span className="font-extrabold text-blue-900 text-base">{title}</span>
    </nav>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="mt-12 pb-16 py-6 border-t border-gray-200 text-center text-sm text-gray-400 space-y-2">
      <p>© 2026 염우진 · All rights reserved</p>
      <div className="flex justify-center gap-6 flex-wrap">
        <a
          href="mailto:woojin052501@gmail.com"
          className="hover:text-blue-700 transition-colors"
        >
          woojin052501@gmail.com
        </a>
        <a
          href="https://instagram.com/dev_wj25"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-blue-700 transition-colors"
        >
          @dev_wj25
        </a>
      </div>
    </footer>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Home() {
  const [mode, setMode] = useState<AppMode>("home");

  // Calculator
  const [selectedSchoolId, setSelectedSchoolId] = useState("");
  const [schoolFilter, setSchoolFilter] = useState<SchoolType>("전체");
  const [schoolSearch, setSchoolSearch] = useState("");
  const [gradeYear, setGradeYear] = useState(3);
  const [grades, setGrades] = useState<GradeSemesterInput>(
    SEMESTER_LABELS.reduce(
      (acc, sem) => ({ ...acc, [sem]: createEmptySemester() }),
      {} as GradeSemesterInput
    )
  );
  const [selectedOptional, setSelectedOptional] = useState<
    Record<string, string>
  >({});
  const [calcResult, setCalcResult] = useState<{
    score: number;
    probability: number;
    analysis: ScoreAnalysis;
  } | null>(null);

  // Recommend
  const [recGradeYear, setRecGradeYear] = useState(3);
  const [recGrades, setRecGrades] = useState<GradeSemesterInput>(
    SEMESTER_LABELS.reduce(
      (acc, sem) => ({ ...acc, [sem]: createEmptySemester() }),
      {} as GradeSemesterInput
    )
  );
  const [recOptional, setRecOptional] = useState<Record<string, string>>({});
  const [recRegion, setRecRegion] = useState("전체");
  const [recType, setRecType] = useState<SchoolType>("전체");
  const [recResult, setRecResult] = useState<
    { school: School; score: number; tier: "안정" | "적정" | "도전" }[] | null
  >(null);
  const [recAnalysis, setRecAnalysis] = useState<ScoreAnalysis | null>(null);

  const selectedSchool = useMemo(
    () => schools.find((s) => s.id === selectedSchoolId),
    [selectedSchoolId]
  );

  const filteredSchools = useMemo(
    () =>
      schools.filter((s) => {
        const matchType = schoolFilter === "전체" || s.type === schoolFilter;
        const matchSearch =
          schoolSearch === "" ||
          s.name.includes(schoolSearch) ||
          s.location.includes(schoolSearch);
        return matchType && matchSearch;
      }),
    [schoolFilter, schoolSearch]
  );

  function handleCalculate() {
    if (!selectedSchool) return;
    const pg = buildProcessedGrades(grades, selectedOptional, gradeYear);
    const score = calculateScore(selectedSchool, pg);
    const probability = calculateAcceptanceProbability(selectedSchool, score);
    const analysis = analyzeScores(pg, selectedSchool.subjectWeights);
    setCalcResult({ score, probability, analysis });
  }

  function handleRecommend() {
    const pg = buildProcessedGrades(recGrades, recOptional, recGradeYear);
    const all = recommendSchools(pg, recRegion);
    const filtered =
      recType === "전체" ? all : all.filter((r) => r.school.type === recType);
    setRecResult(filtered);
    const mockWeights = {
      korean: 1.5,
      math: 1.5,
      english: 1.5,
      science: 1.5,
      social: 1,
    };
    setRecAnalysis(analyzeScores(pg, mockWeights));
  }

  // ── DETAIL ──────────────────────────────────────────────────────────────────
  if (mode === "detail" && calcResult && selectedSchool) {
    return (
      <>
        <DetailedAnalysis
          analysis={calcResult.analysis}
          school={selectedSchool}
          score={calcResult.score}
          probability={calcResult.probability}
          onBack={() => setMode("calculator")}
        />
        <StickyBannerAd />
      </>
    );
  }

  // ── HOME ────────────────────────────────────────────────────────────────────
  if (mode === "home") {
    return (
      <>
        <main className="min-h-screen bg-white flex flex-col">
          <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 pb-20">
            <div className="text-center mb-8 max-w-xl">
              <span className="inline-block bg-blue-800 text-white text-xs font-bold tracking-widest px-4 py-1.5 rounded-full mb-6">
                특목고 합격률 계산기
              </span>
              <h1 className="text-4xl sm:text-5xl font-black text-blue-900 leading-tight mb-4">
                나에게 맞는
                <br />
                특목고를 찾아보세요
              </h1>
              <p className="text-gray-500 text-base mb-6">
                영재학교 · 과학고 · 외고 · 국제고 · 자사고 · 특성화고 합격
                가능성을 내신 성적으로 분석합니다.
              </p>
              <MonsterDonateButton />
            </div>

            <KakaoAdSmall />

            <div className="flex flex-col sm:flex-row gap-5 w-full max-w-2xl">
              <button
                type="button"
                onClick={() => setMode("calculator")}
                className="flex-1 bg-blue-800 hover:bg-blue-900 text-white rounded-2xl p-8 text-left transition-colors shadow-lg"
              >
                <p className="text-2xl font-black mb-2">합격률 계산기</p>
                <p className="text-blue-200 text-sm leading-relaxed">
                  희망 학교를 선택하고 내신 성적을 입력해 합격 가능성을
                  분석합니다
                </p>
                <p className="mt-6 text-blue-300 text-sm font-semibold">
                  시작하기 &rarr;
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode("recommend")}
                className="flex-1 bg-white hover:bg-blue-50 text-blue-900 border-2 border-blue-800 rounded-2xl p-8 text-left transition-colors shadow-lg"
              >
                <p className="text-2xl font-black mb-2">맞춤 학교 추천</p>
                <p className="text-gray-500 text-sm leading-relaxed">
                  성적과 지역을 입력하면 최적의 특목고를 자동으로 추천해
                  드립니다
                </p>
                <p className="mt-6 text-blue-700 text-sm font-semibold">
                  추천받기 &rarr;
                </p>
              </button>
            </div>
          </div>
          <Footer />
        </main>
        <StickyBannerAd />
      </>
    );
  }

  // ── CALCULATOR ──────────────────────────────────────────────────────────────
  if (mode === "calculator") {
    return (
      <>
        <main className="min-h-screen bg-gray-50 flex flex-col">
          <NavBar
            title="합격률 계산기"
            onBack={() => {
              setMode("home");
              setSelectedSchoolId("");
              setCalcResult(null);
            }}
          />

          {!selectedSchool ? (
            <div className="max-w-5xl mx-auto w-full px-6 py-8 flex-1 pb-20">
              <h2 className="text-2xl font-extrabold text-blue-900 mb-6">
                지원 학교 선택
              </h2>

              <div className="flex flex-wrap gap-3 mb-6">
                <div className="flex gap-2 flex-wrap">
                  {(
                    [
                      "전체",
                      "영재학교",
                      "과학고",
                      "외고",
                      "국제고",
                      "자사고(전국)",
                      "특성화고",
                    ] as SchoolType[]
                  ).map((t) => (
                    <FilterBtn
                      key={t}
                      active={schoolFilter === t}
                      onClick={() => setSchoolFilter(t)}
                      small
                    >
                      {t}
                    </FilterBtn>
                  ))}
                </div>
                <input
                  className="flex-1 min-w-48 border border-gray-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-blue-500 bg-white"
                  placeholder="학교명 또는 지역 검색..."
                  value={schoolSearch}
                  onChange={(e) => setSchoolSearch(e.target.value)}
                />
              </div>

              <KakaoAdLarge />

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filteredSchools.map((school) => (
                  <button
                    key={school.id}
                    type="button"
                    onClick={() => setSelectedSchoolId(school.id)}
                    className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 text-left hover:shadow-md hover:border-blue-300 transition-all duration-200"
                  >
                    <span
                      className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full mb-2 ${typeBadgeClass(school.type)}`}
                    >
                      {school.type}
                    </span>
                    <p className="font-extrabold text-base text-blue-900 mb-1">
                      {school.name}
                    </p>
                    <p className="text-xs text-gray-400 mb-0.5">
                      {school.location}
                    </p>
                    <p className="text-xs text-gray-400">{school.history}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto w-full px-6 py-8 flex-1 space-y-6 pb-20">
              <button
                type="button"
                onClick={() => {
                  setSelectedSchoolId("");
                  setCalcResult(null);
                }}
                className="text-sm text-blue-700 font-semibold hover:underline"
              >
                &larr; 학교 다시 선택
              </button>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <span
                  className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full mb-2 ${typeBadgeClass(selectedSchool.type)}`}
                >
                  {selectedSchool.type}
                </span>
                <h2 className="text-2xl font-black text-blue-900 mb-2">
                  {selectedSchool.name}
                </h2>
                <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-3">
                  <span>{selectedSchool.location}</span>
                  <span>{selectedSchool.studentCount}</span>
                  <span>{selectedSchool.history}</span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {selectedSchool.description}
                </p>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-sm font-bold text-gray-600">
                  현재 학년
                </span>
                {[1, 2, 3].map((y) => (
                  <FilterBtn
                    key={y}
                    active={gradeYear === y}
                    onClick={() => setGradeYear(y)}
                  >
                    {y}학년
                  </FilterBtn>
                ))}
              </div>

              <GradeInput
                gradeYear={gradeYear}
                grades={grades}
                setGrades={setGrades}
                selectedOptional={selectedOptional}
                setSelectedOptional={setSelectedOptional}
              />

              <button
                type="button"
                onClick={handleCalculate}
                className="w-full py-4 bg-blue-800 hover:bg-blue-900 text-white rounded-xl font-extrabold text-base transition-colors shadow-md"
              >
                합격률 분석하기
              </button>

              {calcResult && (
                <>
                  <KakaoAdLarge />

                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h3 className="font-extrabold text-lg text-blue-900 mb-5">
                      {selectedSchool.name} 합격 분석
                    </h3>
                    <div className="flex justify-around mb-5">
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">환산 점수</p>
                        <p className="text-4xl font-black text-blue-800">
                          {calcResult.score}
                        </p>
                      </div>
                      <div className="w-px bg-gray-200" />
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">합격 확률</p>
                        <p className="text-4xl font-black text-blue-800">
                          {calcResult.probability}%
                        </p>
                      </div>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-3 mb-6 overflow-hidden">
                      <div
                        className="bg-blue-700 h-3 rounded-full transition-all duration-700"
                        style={{ width: `${calcResult.probability}%` }}
                      />
                    </div>

                    <button
                      onClick={() => setMode("detail")}
                      className="w-full py-3 bg-gradient-to-r from-blue-700 to-indigo-800 text-white rounded-xl font-black text-sm shadow-lg hover:scale-[1.02] transition-transform mb-4"
                    >
                      프리미엄 정밀 분석 리포트 열람하기 (Free)
                    </button>

                    <p className="text-sm text-center text-gray-500">
                      {calcResult.probability >= 70
                        ? "안정권입니다. 현재 성적을 유지하세요."
                        : calcResult.probability >= 40
                        ? "적정권입니다. 조금 더 노력하면 합격 가능합니다."
                        : "도전권입니다. 취약 과목 집중 보완이 필요합니다."}
                    </p>
                  </div>
                  <AnalysisPanel analysis={calcResult.analysis} />
                </>
              )}

              {!calcResult && <KakaoAdLarge />}
            </div>
          )}

          <Footer />
        </main>
        <StickyBannerAd />
      </>
    );
  }

  // ── RECOMMEND ───────────────────────────────────────────────────────────────
  return (
    <>
      <main className="min-h-screen bg-gray-50 flex flex-col">
        <NavBar title="맞춤 학교 추천" onBack={() => setMode("home")} />

        <div className="max-w-3xl mx-auto w-full px-6 py-8 flex-1 space-y-6 pb-20">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm font-bold text-gray-600 w-16">
                현재 학년
              </span>
              <div className="flex gap-2">
                {[1, 2, 3].map((y) => (
                  <FilterBtn
                    key={y}
                    active={recGradeYear === y}
                    onClick={() => setRecGradeYear(y)}
                  >
                    {y}학년
                  </FilterBtn>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-3 flex-wrap">
              <span className="text-sm font-bold text-gray-600 w-16 pt-1">
                지역
              </span>
              <div className="flex flex-wrap gap-2">
                {REGIONS.map((r) => (
                  <FilterBtn
                    key={r}
                    active={recRegion === r}
                    onClick={() => setRecRegion(r)}
                    small
                  >
                    {r}
                  </FilterBtn>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm font-bold text-gray-600 w-16">유형</span>
              <div className="flex gap-2 flex-wrap">
                {(
                  [
                    "전체",
                    "영재학교",
                    "과학고",
                    "외고",
                    "국제고",
                    "자사고(전국)",
                    "특성화고",
                  ] as SchoolType[]
                ).map((t) => (
                  <FilterBtn
                    key={t}
                    active={recType === t}
                    onClick={() => setRecType(t)}
                    small
                  >
                    {t}
                  </FilterBtn>
                ))}
              </div>
            </div>
          </div>

          <GradeInput
            gradeYear={recGradeYear}
            grades={recGrades}
            setGrades={setRecGrades}
            selectedOptional={recOptional}
            setSelectedOptional={setRecOptional}
          />

          <button
            type="button"
            onClick={handleRecommend}
            className="w-full py-4 bg-blue-800 hover:bg-blue-900 text-white rounded-xl font-extrabold text-base transition-colors shadow-md"
          >
            맞춤 학교 추천받기
          </button>

          {recResult && (
            <div className="space-y-4">
              <h3 className="text-xl font-extrabold text-blue-900">
                추천 결과{" "}
                <span className="text-gray-400 font-semibold text-base">
                  ({recResult.length}개교)
                </span>
              </h3>

              <KakaoAdLarge />

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {recResult.map(({ school, score, tier }) => (
                  <div
                    key={school.id}
                    className={`bg-white rounded-2xl shadow-sm border p-5 ${tierBorderClass(tier)}`}
                  >
                    <div className="flex gap-2 items-center mb-3">
                      <span
                        className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${tierBadgeClass(tier)}`}
                      >
                        {tier}
                      </span>
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-full ${typeBadgeClass(school.type)}`}
                      >
                        {school.type}
                      </span>
                    </div>
                    <p className="font-extrabold text-blue-900 text-sm mb-1">
                      {school.name}
                    </p>
                    <p className="text-xs text-gray-400 mb-3">
                      {school.location}
                    </p>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-400">환산점수</span>
                      <span className="font-extrabold text-blue-800">
                        {score}점
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {recAnalysis && <AnalysisPanel analysis={recAnalysis} />}

          {!recResult && <KakaoAdLarge />}
        </div>

        <Footer />
      </main>
      <StickyBannerAd />
    </>
  );
}