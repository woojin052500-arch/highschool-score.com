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
type SchoolTypeFilter =
  | "전체"
  | "영재학교"
  | "과학고"
  | "외고"
  | "국제고"
  | "자사고(전국)"
  | "자사고(지역)"
  | "특성화고"
  | "마이스터고"
  | "예술고";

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
  "전체","서울","경기","인천","부산","대전","대구","광주","전북",
  "세종","강원","충남","경북","전남","전남","울산","경남",
];

const TYPE_FILTERS: SchoolTypeFilter[] = [
  "전체","영재학교","과학고","외고","국제고","자사고(전국)","자사고(지역)","특성화고","마이스터고","예술고",
];

// ─── Type theme configs ────────────────────────────────────────────────────────
const TYPE_CONFIG: Record<string, { pill: string; dot: string; icon: string }> = {
  "영재학교":    { pill: "bg-violet-100 text-violet-700", dot: "bg-violet-500", icon: "🔬" },
  "과학고":      { pill: "bg-blue-100 text-blue-700",   dot: "bg-blue-500",   icon: "🧪" },
  "외고":        { pill: "bg-amber-100 text-amber-700", dot: "bg-amber-500",  icon: "🌐" },
  "국제고":      { pill: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-500", icon: "✈️" },
  "자사고(전국)":{ pill: "bg-rose-100 text-rose-700",   dot: "bg-rose-500",   icon: "🏛️" },
  "자사고(지역)":{ pill: "bg-orange-100 text-orange-700", dot: "bg-orange-500", icon: "🏫" },
  "특성화고":    { pill: "bg-teal-100 text-teal-700",   dot: "bg-teal-500",   icon: "💻" },
  "마이스터고":  { pill: "bg-cyan-100 text-cyan-700",   dot: "bg-cyan-500",   icon: "⚙️" },
  "예술고":      { pill: "bg-pink-100 text-pink-700",   dot: "bg-pink-500",   icon: "🎨" },
};

const TIER_CONFIG = {
  "안정": { pill: "bg-emerald-100 text-emerald-700", border: "border-emerald-200", bar: "bg-emerald-500", label: "✅ 안정" },
  "적정": { pill: "bg-amber-100 text-amber-700",    border: "border-amber-200",   bar: "bg-amber-400",  label: "🎯 적정" },
  "도전": { pill: "bg-rose-100 text-rose-700",      border: "border-rose-200",    bar: "bg-rose-400",   label: "🔥 도전" },
};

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
      base.history = undefined; base.hanmun = undefined;
    } else if (opt === "social") {
      base.history = undefined; base.hanmun = undefined;
    } else if (opt === "history") {
      base.social = 0; base.hanmun = undefined;
    } else if (opt === "hanmun") {
      base.social = 0; base.history = undefined;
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
      const regionBonus = region !== "전체" && school.region === region ? 3 : 0;
      const adjProb = Math.min(prob + regionBonus, 99);
      const tier: "안정" | "적정" | "도전" =
        adjProb >= 70 ? "안정" : adjProb >= 40 ? "적정" : "도전";
      return { school, score, tier };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 9);
}

// ─── Donate ───────────────────────────────────────────────────────────────────
function MonsterDonateButton() {
  const [copied, setCopied] = useState(false);
  function handleCopy() {
    navigator.clipboard.writeText("토스뱅크 1908-1226-7777 예금주 : 염우진").then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }
  return (
    <div className="flex flex-col items-center gap-2 my-3">
      <p className="text-xs text-gray-400 text-center leading-relaxed">
        🔋 학원 끝나고 밤새 코딩하는 개발자에게 몬스터 한 캔 부탁드려요 😭
      </p>
      <button
        type="button"
        onClick={handleCopy}
        style={{
          background: copied ? "linear-gradient(135deg,#39FF14,#00e600)" : "linear-gradient(135deg,#0a0a0a,#1a1a2e)",
          color: copied ? "#000" : "#39FF14",
          border: "1.5px solid #39FF14",
          padding: "10px 22px",
          borderRadius: "99px",
          fontWeight: "800",
          fontSize: "13px",
          cursor: "pointer",
          transition: "all 0.25s",
          boxShadow: "0 0 12px rgba(57,255,20,0.35)",
          letterSpacing: "-0.2px",
        }}
      >
        {copied ? "✅ 복사 완료!" : "🥤 몬스터 한 캔 선물하기"}
      </button>
    </div>
  );
}

// ─── Kakao Ads ────────────────────────────────────────────────────────────────
function KakaoAdBanner({ unit, width, height, containerClass }: { unit: string; width: number; height: number; containerClass?: string }) {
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
const KakaoAdLarge = () => (
  <KakaoAdBanner unit="DAN-LMPuJ53hk4gqnVud" width={320} height={100} containerClass="flex justify-center my-4" />
);
const KakaoAdSmall = () => (
  <KakaoAdBanner unit="DAN-t6Tsn453R7nQhkDk" width={320} height={50} containerClass="flex justify-center my-3" />
);
function StickyBannerAd() {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center bg-white/95 backdrop-blur border-t border-gray-100 py-1">
      <KakaoAdBanner unit="DAN-t6Tsn453R7nQhkDk" width={320} height={50} />
    </div>
  );
}

// ─── Chip ─────────────────────────────────────────────────────────────────────
function Chip({
  active, onClick, children, small,
}: { active: boolean; onClick: () => void; children: React.ReactNode; small?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center rounded-full font-bold transition-all duration-150 whitespace-nowrap
        ${small ? "px-3 py-1 text-xs" : "px-4 py-1.5 text-sm"}
        ${active
          ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
        }`}
    >
      {children}
    </button>
  );
}

// ─── TypeBadge ────────────────────────────────────────────────────────────────
function TypeBadge({ type }: { type: string }) {
  const cfg = TYPE_CONFIG[type] ?? { pill: "bg-gray-100 text-gray-600", icon: "🏫" };
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${cfg.pill}`}>
      <span>{cfg.icon}</span>{type}
    </span>
  );
}

// ─── GradeInput ───────────────────────────────────────────────────────────────
function GradeInput({
  gradeYear, grades, setGrades, selectedOptional, setSelectedOptional,
}: {
  gradeYear: number;
  grades: GradeSemesterInput;
  setGrades: (g: GradeSemesterInput) => void;
  selectedOptional: Record<string, string>;
  setSelectedOptional: (o: Record<string, string>) => void;
}) {
  const sems = SEMESTER_LABELS.filter((s) => parseInt(s[0]) <= gradeYear);
  return (
    <div className="space-y-3">
      {sems.map((sem) => (
        <div key={sem} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5">
            <span className="text-white text-sm font-extrabold tracking-tight">{sem}</span>
          </div>
          <div className="p-4 space-y-3">
            <div className="grid grid-cols-4 gap-2">
              {CORE_SUBJECTS.map((subj) => (
                <div key={subj.id} className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-gray-400 text-center">{subj.name}</label>
                  <input
                    type="number" min={0} max={100} placeholder="—"
                    className="border border-gray-200 rounded-xl px-0 py-2 text-center text-sm font-bold text-gray-800
                               focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent bg-gray-50
                               w-full transition-all"
                    onChange={(e) =>
                      setGrades({ ...grades, [sem]: { ...grades[sem], [subj.id]: Number(e.target.value) } })
                    }
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-2 items-end">
              <div className="flex flex-col gap-1 flex-shrink-0">
                <label className="text-[11px] font-bold text-gray-400">선택과목</label>
                <select
                  className="border border-gray-200 rounded-xl px-3 py-2 text-xs bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-300 font-semibold text-gray-700"
                  value={selectedOptional[sem] ?? "none"}
                  onChange={(e) => {
                    setSelectedOptional({ ...selectedOptional, [sem]: e.target.value });
                    setGrades({ ...grades, [sem]: { ...grades[sem], social: 0, history: undefined, hanmun: undefined } });
                  }}
                >
                  {OPTIONAL_SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              {selectedOptional[sem] && selectedOptional[sem] !== "none" && (
                <div className="flex flex-col gap-1 flex-1">
                  <label className="text-[11px] font-bold text-gray-400">
                    {OPTIONAL_SUBJECTS.find((s) => s.id === selectedOptional[sem])?.name} 점수
                  </label>
                  <input
                    type="number" min={0} max={100} placeholder="—"
                    className="border border-gray-200 rounded-xl px-3 py-2 text-sm font-bold text-gray-800 text-center
                               focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-gray-50 w-full"
                    onChange={(e) =>
                      setGrades({ ...grades, [sem]: { ...grades[sem], [selectedOptional[sem]]: Number(e.target.value) } })
                    }
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── AnalysisPanel ────────────────────────────────────────────────────────────
function AnalysisPanel({ analysis }: { analysis: ScoreAnalysis }) {
  const trendColor = analysis.trend === "상승" ? "text-emerald-600" : analysis.trend === "하락" ? "text-rose-500" : "text-amber-500";
  const trendArrow = analysis.trend === "상승" ? "▲" : analysis.trend === "하락" ? "▼" : "▶";
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
      <h3 className="text-base font-extrabold text-gray-900">성적 분석</h3>
      <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-4 py-3">
        <span className={`text-lg font-black ${trendColor}`}>{trendArrow}</span>
        <span className="text-sm font-bold text-gray-700">성적 추이:</span>
        <span className={`text-sm font-extrabold ${trendColor}`}>{analysis.trend}</span>
        <span className="text-xs text-gray-400 ml-auto">{analysis.trendDetail}</span>
      </div>
      <div className="flex gap-3">
        <div className="flex-1 bg-emerald-50 rounded-xl p-3">
          <p className="text-[11px] font-bold text-emerald-700 mb-2">강점 과목</p>
          <div className="flex flex-wrap gap-1">
            {analysis.strengths.map((s) => (
              <span key={s} className="bg-emerald-100 text-emerald-700 text-[11px] font-bold px-2 py-0.5 rounded-full">{s}</span>
            ))}
          </div>
        </div>
        <div className="flex-1 bg-rose-50 rounded-xl p-3">
          <p className="text-[11px] font-bold text-rose-600 mb-2">취약 과목</p>
          <div className="flex flex-wrap gap-1">
            {analysis.weaknesses.map((s) => (
              <span key={s} className="bg-rose-100 text-rose-600 text-[11px] font-bold px-2 py-0.5 rounded-full">{s}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="space-y-2">
        {Object.entries(analysis.subjectAverages).filter(([, v]) => v > 0).map(([name, val]) => (
          <div key={name} className="flex items-center gap-3">
            <span className="w-7 text-[11px] text-right text-gray-500 shrink-0">{name}</span>
            <div className="flex-1 bg-gray-100 rounded-full h-1.5 overflow-hidden">
              <div className="bg-indigo-500 h-1.5 rounded-full transition-all duration-700" style={{ width: `${val}%` }} />
            </div>
            <span className="w-8 text-xs font-extrabold text-indigo-700 shrink-0">{val}</span>
          </div>
        ))}
      </div>
      {analysis.semesterScores.length > 1 && (
        <div className="flex gap-2 bg-gray-50 rounded-xl p-3">
          {analysis.semesterScores.map((s, i) => (
            <div key={i} className="flex flex-col items-center flex-1">
              <span className="text-[10px] text-gray-400">{SEMESTER_LABELS[i]?.slice(3)}</span>
              <span className="text-sm font-extrabold text-indigo-700">{s}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── NavBar ───────────────────────────────────────────────────────────────────
function NavBar({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100 px-5 py-4 flex items-center gap-3">
      <button
        type="button"
        onClick={onBack}
        className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors text-gray-600"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>
      <span className="font-extrabold text-gray-900 text-[17px] tracking-tight">{title}</span>
    </nav>
  );
}

// ─── BottomNav ────────────────────────────────────────────────────────────────
function BottomNav({ mode, setMode }: { mode: AppMode; setMode: (m: AppMode) => void }) {
  return (
    <div className="fixed bottom-12 left-0 right-0 z-40 flex justify-center pointer-events-none">
      <div className="pointer-events-auto flex items-center gap-1 bg-white/95 backdrop-blur rounded-2xl shadow-xl shadow-black/10 border border-gray-100 px-2 py-2">
        {[
          { key: "home", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>, label: "홈" },
          { key: "calculator", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="12" y2="14"/></svg>, label: "계산기" },
          { key: "recommend", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>, label: "추천" },
        ].map(({ key, icon, label }) => {
          const active = mode === key || (mode === "detail" && key === "calculator");
          return (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key as AppMode)}
              className={`flex flex-col items-center gap-0.5 px-5 py-2 rounded-xl transition-all duration-150 ${
                active ? "bg-indigo-600 text-white shadow-sm" : "text-gray-500 hover:text-gray-800"
              }`}
            >
              {icon}
              <span className="text-[10px] font-bold">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="mt-8 pb-32 py-5 border-t border-gray-100 text-center text-xs text-gray-400 space-y-1.5">
      <p className="font-semibold">© 2026 염우진 · All rights reserved</p>
      <div className="flex justify-center gap-5 flex-wrap">
        <a href="mailto:woojin052501@gmail.com" className="hover:text-indigo-600 transition-colors">woojin052501@gmail.com</a>
        <a href="https://instagram.com/dev_wj25" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 transition-colors">@dev_wj25</a>
      </div>
    </footer>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Home() {
  const [mode, setMode] = useState<AppMode>("home");

  // Calculator state
  const [selectedSchoolId, setSelectedSchoolId] = useState("");
  const [schoolFilter, setSchoolFilter] = useState<SchoolTypeFilter>("전체");
  const [schoolSearch, setSchoolSearch] = useState("");
  const [gradeYear, setGradeYear] = useState(3);
  const [grades, setGrades] = useState<GradeSemesterInput>(
    SEMESTER_LABELS.reduce((acc, sem) => ({ ...acc, [sem]: createEmptySemester() }), {} as GradeSemesterInput)
  );
  const [selectedOptional, setSelectedOptional] = useState<Record<string, string>>({});
  const [calcResult, setCalcResult] = useState<{ score: number; probability: number; analysis: ScoreAnalysis } | null>(null);

  // Recommend state
  const [recGradeYear, setRecGradeYear] = useState(3);
  const [recGrades, setRecGrades] = useState<GradeSemesterInput>(
    SEMESTER_LABELS.reduce((acc, sem) => ({ ...acc, [sem]: createEmptySemester() }), {} as GradeSemesterInput)
  );
  const [recOptional, setRecOptional] = useState<Record<string, string>>({});
  const [recRegion, setRecRegion] = useState("전체");
  const [recType, setRecType] = useState<SchoolTypeFilter>("전체");
  const [recResult, setRecResult] = useState<{ school: School; score: number; tier: "안정" | "적정" | "도전" }[] | null>(null);
  const [recAnalysis, setRecAnalysis] = useState<ScoreAnalysis | null>(null);

  const selectedSchool = useMemo(() => schools.find((s) => s.id === selectedSchoolId), [selectedSchoolId]);

  const filteredSchools = useMemo(
    () => schools.filter((s) => {
      const matchType = schoolFilter === "전체" || s.type === schoolFilter;
      const matchSearch = schoolSearch === "" || s.name.includes(schoolSearch) || s.location.includes(schoolSearch);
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
    const filtered = recType === "전체" ? all : all.filter((r) => r.school.type === recType);
    setRecResult(filtered);
    setRecAnalysis(analyzeScores(pg, { korean: 1.5, math: 1.5, english: 1.5, science: 1.5, social: 1 }));
  }

  // ── DETAIL ────────────────────────────────────────────────────────────────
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
        <BottomNav mode={mode} setMode={(m) => { setMode(m); }} />
        <StickyBannerAd />
      </>
    );
  }

  // ── HOME ──────────────────────────────────────────────────────────────────
  if (mode === "home") {
    const stats = [
      { value: schools.filter(s => s.type === "영재학교").length + "개교", label: "영재학교" },
      { value: schools.filter(s => s.type === "과학고").length + "개교", label: "과학고" },
      { value: schools.filter(s => s.type.includes("자사고")).length + "개교", label: "자사고" },
      { value: schools.length + "개교", label: "전체 등록" },
    ];
    return (
      <>
        <main className="min-h-screen bg-gray-50">
          {/* Hero */}
          <div className="bg-white">
            <div className="max-w-lg mx-auto px-6 pt-14 pb-8">
              <div className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1.5 rounded-full mb-5">
                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
                특목고 합격률 계산기
              </div>
              <h1 className="text-[32px] font-black text-gray-900 leading-tight mb-3 tracking-tight">
                나에게 맞는<br />
                <span className="text-indigo-600">특목고</span>를 찾아보세요
              </h1>
              <p className="text-sm text-gray-500 leading-relaxed mb-5">
                영재학교·과학고·외고·국제고·자사고·특성화고·마이스터고<br />
                내신 성적으로 합격 가능성을 정밀 분석합니다
              </p>
              <MonsterDonateButton />
            </div>

            {/* Stats strip */}
            <div className="border-t border-gray-100 px-6 py-4">
              <div className="max-w-lg mx-auto grid grid-cols-4 gap-2">
                {stats.map((s) => (
                  <div key={s.label} className="text-center">
                    <p className="text-base font-black text-indigo-600">{s.value}</p>
                    <p className="text-[11px] text-gray-500 font-semibold">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="max-w-lg mx-auto px-5 py-6 pb-40 space-y-4">
            <KakaoAdSmall />

            {/* Action cards */}
            <button
              type="button"
              onClick={() => setMode("calculator")}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl p-6 text-left transition-all shadow-lg shadow-indigo-200 active:scale-[0.98]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-bold text-indigo-200 tracking-widest uppercase mb-1 block">Calculator</span>
                  <p className="text-xl font-black mb-1.5">합격률 계산기</p>
                  <p className="text-indigo-200 text-xs leading-relaxed">
                    희망 학교 선택 후 내신 입력으로<br />합격 가능성을 분석합니다
                  </p>
                </div>
                <div className="w-11 h-11 bg-white/15 rounded-xl flex items-center justify-center flex-shrink-0">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="12" y2="14"/></svg>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-1 text-indigo-200 text-xs font-bold">
                시작하기
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMode("recommend")}
              className="w-full bg-white hover:bg-gray-50 text-gray-900 border border-gray-200 rounded-2xl p-6 text-left transition-all shadow-sm active:scale-[0.98]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-bold text-indigo-500 tracking-widest uppercase mb-1 block">Recommend</span>
                  <p className="text-xl font-black mb-1.5">맞춤 학교 추천</p>
                  <p className="text-gray-500 text-xs leading-relaxed">
                    성적·지역·유형 필터로<br />나에게 최적의 학교를 추천합니다
                  </p>
                </div>
                <div className="w-11 h-11 bg-indigo-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-1 text-indigo-600 text-xs font-bold">
                추천받기
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
              </div>
            </button>

            {/* School type quick links */}
            <div className="bg-white rounded-2xl border border-gray-100 p-4">
              <p className="text-xs font-extrabold text-gray-500 mb-3 uppercase tracking-widest">등록 학교 유형</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(TYPE_CONFIG).map(([type, cfg]) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => { setMode("calculator"); setSchoolFilter(type as SchoolTypeFilter); }}
                    className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full ${cfg.pill} active:scale-95 transition-transform`}
                  >
                    {cfg.icon} {type}
                    <span className="opacity-60 font-normal">
                      {schools.filter(s => s.type === type).length}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <Footer />
          </div>
        </main>
        <BottomNav mode={mode} setMode={setMode} />
        <StickyBannerAd />
      </>
    );
  }

  // ── CALCULATOR ──────────────────────────────────────────────────────────────
  if (mode === "calculator") {
    return (
      <>
        <main className="min-h-screen bg-gray-50">
          <NavBar title="합격률 계산기" onBack={() => { setMode("home"); setSelectedSchoolId(""); setCalcResult(null); }} />

          {!selectedSchool ? (
            <div className="max-w-3xl mx-auto px-4 py-5 pb-40">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">학교 선택</p>

              {/* Filter chips */}
              <div className="flex gap-2 overflow-x-auto pb-2 mb-3 scrollbar-hide">
                {TYPE_FILTERS.map((t) => (
                  <Chip key={t} active={schoolFilter === t} onClick={() => setSchoolFilter(t)} small>
                    {t !== "전체" && (TYPE_CONFIG[t]?.icon + " ")}{t}
                  </Chip>
                ))}
              </div>

              {/* Search */}
              <div className="relative mb-4">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input
                  className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
                  placeholder="학교명 또는 지역 검색..."
                  value={schoolSearch}
                  onChange={(e) => setSchoolSearch(e.target.value)}
                />
              </div>

              <KakaoAdLarge />

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {filteredSchools.map((school) => {
                  const cfg = TYPE_CONFIG[school.type];
                  return (
                    <button
                      key={school.id}
                      type="button"
                      onClick={() => setSelectedSchoolId(school.id)}
                      className="bg-white rounded-2xl p-4 border border-gray-100 text-left hover:border-indigo-300 hover:shadow-md transition-all duration-150 active:scale-[0.98] group"
                    >
                      <div className="flex items-center justify-between mb-2.5">
                        <TypeBadge type={school.type} />
                        <span className="text-[10px] text-gray-400 font-semibold">{school.region}</span>
                      </div>
                      <p className="font-extrabold text-[15px] text-gray-900 mb-1 group-hover:text-indigo-700 transition-colors leading-tight">
                        {school.name}
                      </p>
                      <p className="text-[11px] text-gray-400 mb-0.5 leading-snug line-clamp-1">{school.location}</p>
                      <p className="text-[11px] text-gray-400">{school.studentCount}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="max-w-xl mx-auto px-4 py-5 pb-40 space-y-4">
              <button
                type="button"
                onClick={() => { setSelectedSchoolId(""); setCalcResult(null); }}
                className="flex items-center gap-1 text-sm text-indigo-600 font-bold hover:underline"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
                학교 다시 선택
              </button>

              {/* School info card */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div
                  className="px-5 pt-5 pb-4"
                  style={{ background: "linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%)" }}
                >
                  <TypeBadge type={selectedSchool.type} />
                  <h2 className="text-xl font-black text-gray-900 mt-2 mb-1 leading-tight">{selectedSchool.name}</h2>
                  <div className="flex flex-wrap gap-2 text-[11px] text-gray-500 font-semibold">
                    <span>📍 {selectedSchool.region}</span>
                    <span>👥 {selectedSchool.studentCount}</span>
                  </div>
                </div>
                <div className="px-5 pb-5 pt-3">
                  <p className="text-xs text-gray-500 leading-relaxed">{selectedSchool.description}</p>
                </div>
              </div>

              {/* Grade year selector */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                <p className="text-xs font-extrabold text-gray-500 uppercase tracking-widest mb-3">현재 학년</p>
                <div className="flex gap-2">
                  {[1, 2, 3].map((y) => (
                    <Chip key={y} active={gradeYear === y} onClick={() => setGradeYear(y)}>
                      {y}학년
                    </Chip>
                  ))}
                </div>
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
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-extrabold text-base transition-all shadow-lg shadow-indigo-200 active:scale-[0.98]"
              >
                합격률 분석하기
              </button>

              {calcResult && (
                <>
                  <KakaoAdLarge />

                  {/* Result card */}
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-5 pt-5 pb-1">
                      <p className="text-xs font-extrabold text-gray-400 uppercase tracking-widest mb-4">분석 결과</p>
                      <div className="flex justify-around mb-4">
                        <div className="text-center">
                          <p className="text-[11px] text-gray-400 font-semibold mb-1">환산 점수</p>
                          <p className="text-4xl font-black text-indigo-600 tabular-nums">{calcResult.score}</p>
                        </div>
                        <div className="w-px bg-gray-100" />
                        <div className="text-center">
                          <p className="text-[11px] text-gray-400 font-semibold mb-1">합격 확률</p>
                          <p className="text-4xl font-black text-indigo-600 tabular-nums">{calcResult.probability}%</p>
                        </div>
                      </div>
                      {/* Progress bar */}
                      <div className="w-full bg-gray-100 rounded-full h-2 mb-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full transition-all duration-700 ${
                            calcResult.probability >= 70 ? "bg-emerald-500" : calcResult.probability >= 40 ? "bg-amber-400" : "bg-rose-400"
                          }`}
                          style={{ width: `${calcResult.probability}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-gray-400 mb-4">
                        <span>0%</span><span>도전</span><span>적정</span><span>안정</span><span>100%</span>
                      </div>
                    </div>

                    <div className="px-5 pb-5 space-y-2">
                      <button
                        onClick={() => setMode("detail")}
                        className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-extrabold text-sm shadow-lg shadow-indigo-100 hover:opacity-90 transition-opacity active:scale-[0.98]"
                      >
                        🔍 정밀 분석 리포트 보기 (Free)
                      </button>
                      <p className="text-xs text-center text-gray-500">
                        {calcResult.probability >= 70
                          ? "✅ 안정권입니다. 현재 성적을 유지하세요."
                          : calcResult.probability >= 40
                          ? "🎯 적정권입니다. 조금 더 노력하면 합격 가능합니다."
                          : "🔥 도전권입니다. 취약 과목 집중 보완이 필요합니다."}
                      </p>
                    </div>
                  </div>

                  <AnalysisPanel analysis={calcResult.analysis} />
                </>
              )}

              {!calcResult && <KakaoAdLarge />}
              <Footer />
            </div>
          )}
        </main>
        <BottomNav mode={mode} setMode={(m) => { if (m !== "calculator") { setSelectedSchoolId(""); setCalcResult(null); } setMode(m); }} />
        <StickyBannerAd />
      </>
    );
  }

  // ── RECOMMEND ──────────────────────────────────────────────────────────────
  return (
    <>
      <main className="min-h-screen bg-gray-50">
        <NavBar title="맞춤 학교 추천" onBack={() => setMode("home")} />

        <div className="max-w-2xl mx-auto px-4 py-5 pb-40 space-y-4">

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-4">
            {/* Grade year */}
            <div>
              <p className="text-[11px] font-extrabold text-gray-400 uppercase tracking-widest mb-2">현재 학년</p>
              <div className="flex gap-2">
                {[1, 2, 3].map((y) => (
                  <Chip key={y} active={recGradeYear === y} onClick={() => setRecGradeYear(y)}>{y}학년</Chip>
                ))}
              </div>
            </div>

            {/* Region */}
            <div>
              <p className="text-[11px] font-extrabold text-gray-400 uppercase tracking-widest mb-2">지역</p>
              <div className="flex flex-wrap gap-1.5">
                {REGIONS.filter((v, i, a) => a.indexOf(v) === i).map((r) => (
                  <Chip key={r} active={recRegion === r} onClick={() => setRecRegion(r)} small>{r}</Chip>
                ))}
              </div>
            </div>

            {/* Type */}
            <div>
              <p className="text-[11px] font-extrabold text-gray-400 uppercase tracking-widest mb-2">학교 유형</p>
              <div className="flex flex-wrap gap-1.5">
                {TYPE_FILTERS.map((t) => (
                  <Chip key={t} active={recType === t} onClick={() => setRecType(t)} small>
                    {t !== "전체" && TYPE_CONFIG[t]?.icon + " "}{t}
                  </Chip>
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
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-extrabold text-base transition-all shadow-lg shadow-indigo-200 active:scale-[0.98]"
          >
            맞춤 학교 추천받기
          </button>

          {recResult && (
            <div className="space-y-3">
              <p className="text-xs font-extrabold text-gray-400 uppercase tracking-widest">
                추천 결과 <span className="text-indigo-500">{recResult.length}개교</span>
              </p>
              <KakaoAdLarge />
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {recResult.map(({ school, score, tier }) => {
                  const tc = TIER_CONFIG[tier];
                  return (
                    <div
                      key={school.id}
                      className={`bg-white rounded-2xl border shadow-sm p-4 ${tc.border}`}
                    >
                      <div className="flex gap-2 items-center mb-3">
                        <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${tc.pill}`}>
                          {tc.label}
                        </span>
                        <TypeBadge type={school.type} />
                      </div>
                      <p className="font-extrabold text-[15px] text-gray-900 mb-1 leading-tight">{school.name}</p>
                      <p className="text-[11px] text-gray-400 mb-3 line-clamp-1">{school.location}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-gray-400">환산점수</span>
                        <span className="font-extrabold text-indigo-600 text-sm">{score}점</span>
                      </div>
                      <div className="mt-2 w-full bg-gray-100 rounded-full h-1 overflow-hidden">
                        <div className={`h-1 rounded-full ${tc.bar}`} style={{ width: `${Math.min(score, 100)}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {recAnalysis && <AnalysisPanel analysis={recAnalysis} />}
          {!recResult && <KakaoAdLarge />}
          <Footer />
        </div>
      </main>
      <BottomNav mode={mode} setMode={setMode} />
      <StickyBannerAd />
    </>
  );
}
