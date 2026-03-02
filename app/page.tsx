"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { schools } from "../data/school";
import {
  calculateScore,
  calculateAcceptanceProbability,
  analyzeScores,
  recommendSchools,
  GradeSemesterInput,
  SubjectScore,
  ScoreAnalysis,
  RecommendResult,
} from "../lib/calculateScore";

// ─────────────────────────────────────────
// 상수 & 유틸
// ─────────────────────────────────────────
type Mode = "home" | "calculator" | "recommend";

const ALL_SEMS: (keyof GradeSemesterInput)[] = [
  "1학년 1학기", "1학년 2학기",
  "2학년 1학기", "2학년 2학기",
  "3학년 1학기", "3학년 2학기",
];

const CORE_SUBJS = [
  { id: "korean",  label: "국어" },
  { id: "english", label: "영어" },
  { id: "math",    label: "수학" },
  { id: "science", label: "과학" },
];

const OPT_SUBJS = [
  { id: "social",  label: "사회" },
  { id: "history", label: "역사" },
  { id: "hanmun",  label: "한문" },
  { id: "none",    label: "해당없음" },
];

const REGIONS = [
  "서울", "경기", "인천", "부산·경남", "대구·경북",
  "대전·충청", "광주·전라", "강원", "제주", "전국",
];

const mkEmpty = (): SubjectScore => ({
  korean: 0, english: 0, math: 0, science: 0, social: 0,
});

function semsForGrade(g: number): (keyof GradeSemesterInput)[] {
  if (g === 1) return ALL_SEMS.slice(0, 2);
  if (g === 2) return ALL_SEMS.slice(0, 4);
  return [...ALL_SEMS];
}

function typeTag(t: string) {
  if (t === "과학고") return "tag ts";
  if (t === "외고")   return "tag tf";
  return "tag ti";
}

function typeAccent(t: string) {
  if (t === "과학고") return "var(--science)";
  if (t === "외고")   return "var(--foreign)";
  return "var(--intl)";
}

// ─────────────────────────────────────────
// TiltCard: 3D hover tilt
// ─────────────────────────────────────────
interface TiltProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

function TiltCard({ children, className, style, onClick }: TiltProps) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const r  = el.getBoundingClientRect();
    const rx = ((e.clientY - r.top  - r.height / 2) / (r.height / 2)) * -6;
    const ry = ((e.clientX - r.left - r.width  / 2) / (r.width  / 2)) *  6;
    el.style.transform  = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    el.style.boxShadow  = "0 20px 60px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.08)";
  }

  function onLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "";
    el.style.boxShadow = "";
  }

  return (
    <div
      ref={ref}
      className={className}
      style={{ transition: "transform 0.4s ease, box-shadow 0.4s ease", transformStyle: "preserve-3d", ...style }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

// ─────────────────────────────────────────
// 학년 선택기
// ─────────────────────────────────────────
function GradeSelector({ value, onChange }: { value: number; onChange: (g: number) => void }) {
  return (
    <div className="sc" style={{ borderRadius: "var(--r2)", padding: "16px 20px", display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
      <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-2)" }}>현재 학년</span>
      <div style={{ display: "flex", gap: 7 }}>
        {[1, 2, 3].map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => onChange(g)}
            style={{
              width: 40, height: 40, borderRadius: "var(--r1)",
              border: value === g ? "1.5px solid var(--gold)" : "1px solid rgba(255,255,255,0.1)",
              background: value === g ? "linear-gradient(135deg,rgba(201,168,76,0.25),rgba(201,168,76,0.08))" : "rgba(255,255,255,0.04)",
              color: value === g ? "var(--gold-l)" : "var(--text-3)",
              fontWeight: 700, fontSize: 14, cursor: "pointer", transition: "all 0.2s",
              fontFamily: "inherit",
              boxShadow: value === g ? "0 0 12px var(--gold-glow)" : "none",
            }}
          >
            {g}
          </button>
        ))}
      </div>
      <span style={{ fontSize: 11, color: "var(--text-4)" }}>선택 학년까지의 학기만 입력합니다</span>
    </div>
  );
}

// ─────────────────────────────────────────
// 성적 입력 섹션
// ─────────────────────────────────────────
interface GradeInputProps {
  grades: GradeSemesterInput;
  onChange: (sem: keyof GradeSemesterInput, field: string, val: number) => void;
  selOpt: Record<string, string>;
  onOptChange: (sem: keyof GradeSemesterInput, val: string) => void;
  active: (keyof GradeSemesterInput)[];
}

function GradeInputSection({ grades, onChange, selOpt, onOptChange, active }: GradeInputProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {active.map((sem, idx) => {
        const delayClass = `d${Math.min(idx + 1, 6)}`;
        return (
          <div key={sem} className={`sc anim-up ${delayClass}`} style={{ borderRadius: "var(--r2)", padding: "16px 20px" }}>
            <p style={{ fontWeight: 700, fontSize: 12, color: "var(--gold)", marginBottom: 12, letterSpacing: "0.06em" }}>{sem}</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: 10 }}>
              {CORE_SUBJS.map((s) => (
                <div key={s.id} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: 10, fontWeight: 600, color: "var(--text-4)", letterSpacing: "0.06em" }}>{s.label}</label>
                  <input
                    type="number" min={0} max={100} placeholder="0"
                    className="inp"
                    style={{ padding: "8px", textAlign: "center", fontSize: 15, fontWeight: 700, borderRadius: "var(--r1)" }}
                    onChange={(e) => onChange(sem, s.id, Number(e.target.value))}
                  />
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "flex-end", flexWrap: "wrap" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label style={{ fontSize: 10, fontWeight: 600, color: "var(--text-4)", letterSpacing: "0.06em" }}>선택과목</label>
                <select
                  className="inp"
                  style={{ padding: "8px 34px 8px 10px", fontSize: 12, minWidth: 110, borderRadius: "var(--r1)", width: "auto" }}
                  value={selOpt[sem] ?? ""}
                  onChange={(e) => onOptChange(sem, e.target.value)}
                >
                  <option value="">선택</option>
                  {OPT_SUBJS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
              </div>
              {selOpt[sem] && selOpt[sem] !== "none" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: 10, fontWeight: 600, color: "var(--text-4)", letterSpacing: "0.06em" }}>
                    {OPT_SUBJS.find((o) => o.id === selOpt[sem])?.label} 점수
                  </label>
                  <input
                    key={`${sem}-${selOpt[sem]}`}
                    type="number" min={0} max={100} placeholder="0"
                    className="inp"
                    style={{ padding: "8px", textAlign: "center", width: 74, fontSize: 15, fontWeight: 700, borderRadius: "var(--r1)" }}
                    onChange={(e) => onChange(sem, selOpt[sem], Number(e.target.value))}
                  />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────
// 성적 분석 카드
// ─────────────────────────────────────────
function AnalysisCard({ analysis }: { analysis: ScoreAnalysis }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const t = setTimeout(() => setMounted(true), 200); return () => clearTimeout(t); }, []);

  const entries = Object.entries(analysis.subjectAvgs).filter(([, v]) => v > 0);
  const maxV    = entries.length > 0 ? Math.max(...entries.map(([, v]) => v)) : 1;

  const trendColor =
    analysis.trend === "improving" ? "var(--ok)" :
    analysis.trend === "declining" ? "var(--bad)" : "var(--text-2)";

  const trendIcon =
    analysis.trend === "improving" ? "↗" :
    analysis.trend === "declining" ? "↘" :
    analysis.trend === "stable"    ? "→" : "—";

  return (
    <div className="sc anim-sc" style={{ borderRadius: "var(--r3)", padding: "22px" }}>
      <p className="font-display" style={{ fontSize: 17, fontWeight: 600, color: "var(--text)", marginBottom: 18 }}>성적 분석</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
        <div style={{ background: "rgba(56,189,248,0.07)", border: "1px solid rgba(56,189,248,0.15)", borderRadius: "var(--r1)", padding: "12px 14px" }}>
          <p style={{ fontSize: 10, fontWeight: 700, color: "var(--science)", letterSpacing: "0.06em", marginBottom: 8 }}>💪 강점 과목</p>
          <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
            {analysis.strongSubjects.map((s) => (
              <span key={s} style={{ background: "var(--science)", color: "#0d1117", borderRadius: 5, padding: "2px 9px", fontSize: 12, fontWeight: 700 }}>{s}</span>
            ))}
          </div>
        </div>
        <div style={{ background: "rgba(248,113,113,0.07)", border: "1px solid rgba(248,113,113,0.15)", borderRadius: "var(--r1)", padding: "12px 14px" }}>
          <p style={{ fontSize: 10, fontWeight: 700, color: "var(--bad)", letterSpacing: "0.06em", marginBottom: 8 }}>📌 보완 필요</p>
          <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
            {analysis.weakSubjects.map((s) => (
              <span key={s} style={{ background: "var(--bad)", color: "#0d1117", borderRadius: 5, padding: "2px 9px", fontSize: 12, fontWeight: 700 }}>{s}</span>
            ))}
          </div>
        </div>
      </div>

      <p style={{ fontSize: 10, fontWeight: 700, color: "var(--text-4)", letterSpacing: "0.06em", marginBottom: 12 }}>과목별 평균</p>
      {entries.map(([name, val]) => {
        const isMax = val === maxV;
        const isMin = val === Math.min(...entries.map(([, v]) => v));
        const c = isMax ? "var(--science)" : isMin ? "var(--bad)" : "var(--gold)";
        return (
          <div key={name} style={{ marginBottom: 9 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ fontSize: 12, color: "var(--text-2)" }}>{name}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text)" }}>{val}점</span>
            </div>
            <div className="pt" style={{ height: 6 }}>
              <div className="pf" style={{ height: "100%", width: mounted ? `${(val / maxV) * 100}%` : "0%", background: `linear-gradient(90deg,${c}99,${c})` }} />
            </div>
          </div>
        );
      })}

      <div style={{ marginTop: 16, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "var(--r1)", padding: "11px 14px", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 22, color: trendColor, lineHeight: 1 }}>{trendIcon}</span>
        <div>
          <p style={{ fontSize: 10, fontWeight: 700, color: trendColor, letterSpacing: "0.06em", marginBottom: 2 }}>성적 추이</p>
          <p style={{ fontSize: 12, color: "var(--text-2)", lineHeight: 1.5 }}>{analysis.trendDetail}</p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 합격 결과 카드
// ─────────────────────────────────────────
function ResultCard({ schoolName, score, probability }: { schoolName: string; score: number; probability: number }) {
  const [disp, setDisp] = useState(0);
  useEffect(() => { const t = setTimeout(() => setDisp(probability), 120); return () => clearTimeout(t); }, [probability]);

  const R    = 44;
  const circ = 2 * Math.PI * R;
  const offset = circ * (1 - disp / 100);
  const gradId = `rg-${schoolName.replace(/\s/g, "")}`;

  const c =
    probability >= 70 ? "var(--ok)" :
    probability >= 40 ? "var(--warn)" : "var(--bad)";
  const cd =
    probability >= 70 ? "var(--ok-d)" :
    probability >= 40 ? "var(--warn-d)" : "var(--bad-d)";
  const label =
    probability >= 70 ? "합격 가능성 높음" :
    probability >= 40 ? "도전 가능" : "합격 어려움";

  const cutoff = schools.find((s) => s.name === schoolName)?.avgCutoff ?? null;

  return (
    <div className="goldc anim-sc" style={{ borderRadius: "var(--r3)", padding: "24px 22px" }}>
      <p className="font-display" style={{ fontSize: 17, fontWeight: 600, color: "var(--text)", marginBottom: 3 }}>합격 분석 — {schoolName}</p>
      <p style={{ fontSize: 11, color: "var(--text-4)", marginBottom: 22 }}>내신 가중 점수 기반 예상 합격률</p>

      <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
        {/* Ring */}
        <div style={{ position: "relative", width: 106, height: 106, flexShrink: 0 }}>
          <svg width={106} height={106} style={{ transform: "rotate(-90deg)" }}>
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={c} stopOpacity={0.55} />
                <stop offset="100%" stopColor={c} />
              </linearGradient>
            </defs>
            <circle cx={53} cy={53} r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={10} />
            <circle
              cx={53} cy={53} r={R}
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth={10}
              strokeDasharray={circ}
              strokeDashoffset={offset}
              strokeLinecap="round"
              style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)", filter: `drop-shadow(0 0 6px ${c}88)` }}
            />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 21, fontWeight: 900, color: c, lineHeight: 1 }}>{disp}%</span>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 130 }}>
          <div style={{ display: "inline-block", padding: "3px 13px", borderRadius: 20, background: cd, color: c, fontSize: 11, fontWeight: 700, marginBottom: 16, border: `1px solid ${c}44` }}>
            {label}
          </div>
          <div style={{ display: "flex", gap: 22 }}>
            <div>
              <p style={{ fontSize: 9, color: "var(--text-4)", letterSpacing: "0.07em", marginBottom: 3 }}>가중 점수</p>
              <p style={{ fontSize: 26, fontWeight: 900, color: "var(--text)", lineHeight: 1 }}>{score}</p>
            </div>
            <div style={{ width: 1, background: "rgba(255,255,255,0.06)" }} />
            <div>
              <p style={{ fontSize: 9, color: "var(--text-4)", letterSpacing: "0.07em", marginBottom: 3 }}>합격 기준</p>
              <p style={{ fontSize: 26, fontWeight: 900, color: "var(--text-3)", lineHeight: 1 }}>{cutoff ?? "—"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 학교 목록 (필터 + 검색)
// ─────────────────────────────────────────
function SchoolList({ onSelect }: { onSelect: (id: string) => void }) {
  const [filter, setFilter] = useState<"전체" | "과학고" | "외고" | "국제고">("전체");
  const [search, setSearch]  = useState("");

  const filtered = useMemo(() =>
    schools.filter((s) => {
      const tm = filter === "전체" || s.type === filter;
      const sm = !search || s.name.includes(search) || s.location.includes(search) || s.region.includes(search);
      return tm && sm;
    }),
    [filter, search]
  );

  return (
    <div>
      <div style={{ display: "flex", gap: 7, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 6 }}>
          {(["전체", "과학고", "외고", "국제고"] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={filter === t ? "" : "ghost"}
              onClick={() => setFilter(t)}
              style={{
                padding: "6px 13px", borderRadius: 8,
                fontFamily: "inherit",
                ...(filter === t ? {
                  border: "1.5px solid var(--gold)",
                  background: "linear-gradient(135deg,rgba(201,168,76,0.22),rgba(201,168,76,0.07))",
                  color: "var(--gold-l)", fontWeight: 700, fontSize: 12, cursor: "pointer", transition: "all 0.2s",
                  boxShadow: "0 0 10px var(--gold-glow)",
                } : { fontSize: 12, cursor: "pointer" }),
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <input
          type="text"
          placeholder="학교명·지역 검색"
          className="inp"
          style={{ padding: "7px 13px", fontSize: 12, borderRadius: 8, flex: 1, minWidth: 150 }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 11 }}>
        {filtered.map((school, idx) => {
          const dc = `d${Math.min((idx % 6) + 1, 6)}`;
          return (
            <TiltCard
              key={school.id}
              className={`gc anim-up ${dc}`}
              style={{ borderRadius: "var(--r2)", cursor: "pointer" }}
              onClick={() => onSelect(school.id)}
            >
              <div style={{ padding: "16px 18px" }}>
                <span className={typeTag(school.type)}>{school.type}</span>
                <p style={{ fontWeight: 700, fontSize: 13, color: "var(--text)", marginTop: 8, marginBottom: 3, lineHeight: 1.35 }}>{school.name}</p>
                <p style={{ fontSize: 11, color: "var(--text-4)", marginBottom: 11 }}>📍 {school.location}</p>
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 11 }}>
                  {school.specialties.slice(0, 2).map((sp) => (
                    <span key={sp} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 4, padding: "2px 7px", fontSize: 10, color: "var(--text-4)" }}>{sp}</span>
                  ))}
                </div>
                <div style={{ paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 10, color: "var(--text-4)" }}>{school.history.split(" ")[0]}</span>
                  <span style={{ fontSize: 11, color: typeAccent(school.type), fontWeight: 600 }}>선택 →</span>
                </div>
              </div>
            </TiltCard>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// Navbar
// ─────────────────────────────────────────
function NavBar({ mode, onHome }: { mode: Mode; onHome: () => void }) {
  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 100,
      background: "rgba(13,17,23,0.88)",
      backdropFilter: "blur(20px)",
      borderBottom: "1px solid rgba(255,255,255,0.06)",
      padding: "13px 24px",
      display: "flex", alignItems: "center", gap: 12,
    }}>
      <button
        type="button"
        onClick={onHome}
        style={{ background: "none", border: "none", color: "var(--gold)", fontWeight: 600, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, padding: 0, fontFamily: "inherit" }}
      >
        ← 홈
      </button>
      <span style={{ width: 1, height: 14, background: "rgba(255,255,255,0.1)", display: "inline-block" }} />
      <span style={{ fontSize: 12, color: "var(--text-3)" }}>
        {mode === "calculator" ? "합격률 계산기" : "맞춤 학교 추천"}
      </span>
    </nav>
  );
}

// ─────────────────────────────────────────
// Footer
// ─────────────────────────────────────────
function Footer() {
  return (
    <footer style={{ marginTop: 70, borderTop: "1px solid rgba(255,255,255,0.06)", padding: "26px 24px", textAlign: "center", position: "relative", zIndex: 1 }}>
      <p style={{ fontSize: 11, color: "var(--text-4)", marginBottom: 10, letterSpacing: "0.04em" }}>© 2026 염우진. All rights reserved.</p>
      <div style={{ display: "flex", justifyContent: "center", gap: 22 }}>
        {[
          { href: "mailto:woojin052501@gmail.com", label: "✉ woojin052501@gmail.com" },
          { href: "https://instagram.com/dev_wj25",  label: "◎ @dev_wj25" },
        ].map((item) => (
          <a key={item.href} href={item.href} target={item.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
            style={{ fontSize: 11, color: "var(--text-4)", textDecoration: "none", transition: "color 0.2s" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--gold)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--text-4)"; }}
          >
            {item.label}
          </a>
        ))}
      </div>
    </footer>
  );
}

// ─────────────────────────────────────────
// Page (메인)
// ─────────────────────────────────────────
export default function Page() {
  const [mode, setMode]   = useState<Mode>("home");
  const [grade, setGrade] = useState(3);

  const [grades, setGrades] = useState<GradeSemesterInput>(
    ALL_SEMS.reduce((acc, s) => ({ ...acc, [s]: mkEmpty() }), {} as GradeSemesterInput)
  );
  const [selOpt, setSelOpt] = useState<Record<string, string>>({});

  // calculator
  const [schoolId, setSchoolId] = useState("");
  const [result, setResult]     = useState<{ score: number; probability: number } | null>(null);
  const [analysis, setAnalysis] = useState<ScoreAnalysis | null>(null);

  // recommend
  const [region, setRegion]     = useState("");
  const [recs, setRecs]         = useState<RecommendResult[]>([]);
  const [recAna, setRecAna]     = useState<ScoreAnalysis | null>(null);

  const selSchool  = useMemo(() => schools.find((s) => s.id === schoolId), [schoolId]);
  const activeSems = useMemo(() => semsForGrade(grade), [grade]);

  // 공통: 유효한 학기만 포함
  function filteredGrades(): Partial<GradeSemesterInput> {
    const f: Partial<GradeSemesterInput> = {};
    activeSems.forEach((sem) => {
      const b = { ...grades[sem] };
      const opt = selOpt[sem];
      if (!opt || opt === "none") { delete b.history; delete b.hanmun; }
      else if (opt === "social")  { delete b.history; delete b.hanmun; }
      else if (opt === "history") { b.social = 0; delete b.hanmun; }
      else if (opt === "hanmun")  { b.social = 0; delete b.history; }
      f[sem] = b;
    });
    return f;
  }

  function onGradeChange(sem: keyof GradeSemesterInput, field: string, val: number) {
    setGrades((p) => ({ ...p, [sem]: { ...p[sem], [field]: val } }));
  }
  function onOptChange(sem: keyof GradeSemesterInput, val: string) {
    setSelOpt((p) => ({ ...p, [sem]: val }));
    setGrades((p) => ({ ...p, [sem]: { ...p[sem], social: 0, history: undefined, hanmun: undefined } }));
  }

  function handleCalc() {
    if (!selSchool) return;
    const fg = filteredGrades();
    const sc = calculateScore(selSchool, fg);
    setResult({ score: sc, probability: calculateAcceptanceProbability(selSchool, sc) });
    setAnalysis(analyzeScores(fg));
  }

  function handleRec() {
    if (!region) return;
    const fg = filteredGrades();
    setRecs(recommendSchools(schools, fg, region));
    setRecAna(analyzeScores(fg));
  }

  function goHome() {
    setMode("home");
    setSchoolId(""); setResult(null); setAnalysis(null);
    setRecs([]);     setRecAna(null);
  }

  // ── HOME ──
  if (mode === "home") {
    return (
      <main style={{ minHeight: "100vh", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 860, margin: "0 auto", padding: "68px 24px 40px", position: "relative", zIndex: 1 }}>

          {/* 헤더 */}
          <div style={{ textAlign: "center", marginBottom: 66 }}>
            <div className="anim-up" style={{ display: "inline-block", background: "linear-gradient(135deg,rgba(201,168,76,0.15),rgba(201,168,76,0.05))", border: "1px solid rgba(201,168,76,0.25)", borderRadius: 20, padding: "4px 15px", fontSize: 10, fontWeight: 700, color: "var(--gold)", letterSpacing: "0.12em", marginBottom: 22 }}>
              SPECIAL HIGH SCHOOL GUIDE
            </div>
            <h1 className="font-display anim-up d1" style={{ fontSize: "clamp(38px,7vw,62px)", fontWeight: 700, color: "var(--text)", lineHeight: 1.12, marginBottom: 18, letterSpacing: "-0.02em" }}>
              특목고 입시<br />
              <em style={{ fontStyle: "italic", color: "var(--gold-l)" }}>가이드</em>
            </h1>
            <p className="anim-up d2" style={{ fontSize: 14, color: "var(--text-3)", lineHeight: 1.8 }}>
              내신 성적을 입력하고 합격 가능성을 확인하세요.<br />나에게 맞는 학교를 찾아드립니다.
            </p>
          </div>

          {/* 모드 선택 카드 */}
          <div className="anim-up d3" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(270px,1fr))", gap: 16, marginBottom: 48 }}>
            <TiltCard className="gc" style={{ borderRadius: "var(--r4)", cursor: "pointer" }} onClick={() => setMode("calculator")}>
              <div style={{ padding: "34px 30px", background: "linear-gradient(145deg,rgba(201,168,76,0.1),rgba(201,168,76,0.02))", borderRadius: "var(--r4)", border: "1px solid rgba(201,168,76,0.18)", boxShadow: "inset 0 1px 0 rgba(201,168,76,0.15)" }}>
                <div style={{ width: 50, height: 50, borderRadius: 13, background: "linear-gradient(135deg,rgba(201,168,76,0.25),rgba(201,168,76,0.08))", border: "1px solid rgba(201,168,76,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: 18, boxShadow: "0 4px 12px rgba(201,168,76,0.2)" }}>🏫</div>
                <p className="font-display" style={{ fontSize: 20, fontWeight: 600, color: "var(--text)", marginBottom: 9 }}>합격률 계산기</p>
                <p style={{ fontSize: 12, color: "var(--text-3)", lineHeight: 1.7, marginBottom: 22 }}>지원할 학교를 직접 선택하고<br />내신 성적으로 합격 확률을 계산합니다.</p>
                <span style={{ fontSize: 11, fontWeight: 700, color: "var(--gold)", display: "flex", alignItems: "center", gap: 5 }}>시작하기 →</span>
              </div>
            </TiltCard>

            <TiltCard className="gc" style={{ borderRadius: "var(--r4)", cursor: "pointer" }} onClick={() => setMode("recommend")}>
              <div style={{ padding: "34px 30px", background: "linear-gradient(145deg,rgba(56,189,248,0.07),rgba(56,189,248,0.01))", borderRadius: "var(--r4)", border: "1px solid rgba(56,189,248,0.14)", boxShadow: "inset 0 1px 0 rgba(56,189,248,0.12)" }}>
                <div style={{ width: 50, height: 50, borderRadius: 13, background: "linear-gradient(135deg,rgba(56,189,248,0.2),rgba(56,189,248,0.05))", border: "1px solid rgba(56,189,248,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: 18, boxShadow: "0 4px 12px rgba(56,189,248,0.15)" }}>🎯</div>
                <p className="font-display" style={{ fontSize: 20, fontWeight: 600, color: "var(--text)", marginBottom: 9 }}>맞춤 학교 추천</p>
                <p style={{ fontSize: 12, color: "var(--text-3)", lineHeight: 1.7, marginBottom: 22 }}>성적과 지역을 입력하면<br />나에게 맞는 특목고를 추천해드립니다.</p>
                <span style={{ fontSize: 11, fontWeight: 700, color: "var(--science)", display: "flex", alignItems: "center", gap: 5 }}>시작하기 →</span>
              </div>
            </TiltCard>
          </div>

          {/* 학교 수 배지 */}
          <div className="anim-up d4" style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
            {[
              { label: "과학고", c: "var(--science)", cnt: schools.filter((s) => s.type === "과학고").length },
              { label: "외고",   c: "var(--foreign)", cnt: schools.filter((s) => s.type === "외고").length },
              { label: "국제고", c: "var(--intl)",    cnt: schools.filter((s) => s.type === "국제고").length },
            ].map((it) => (
              <div key={it.label} style={{ padding: "7px 16px", background: "var(--glass)", border: "1px solid var(--border)", borderRadius: 20, display: "flex", alignItems: "center", gap: 7, backdropFilter: "blur(8px)" }}>
                <div style={{ width: 7, height: 7, borderRadius: "50%", background: it.c, boxShadow: `0 0 6px ${it.c}` }} />
                <span style={{ fontSize: 11, color: "var(--text-3)" }}>{it.label}</span>
                <span style={{ fontSize: 12, fontWeight: 800, color: it.c }}>{it.cnt}개교</span>
              </div>
            ))}
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  // ── CALCULATOR: 학교 선택 ──
  if (mode === "calculator" && !selSchool) {
    return (
      <main style={{ minHeight: "100vh", position: "relative", zIndex: 1 }}>
        <NavBar mode={mode} onHome={goHome} />
        <div style={{ maxWidth: 960, margin: "0 auto", padding: "32px 24px", position: "relative", zIndex: 1 }}>
          <h1 className="font-display anim-up" style={{ fontSize: 28, fontWeight: 600, color: "var(--text)", marginBottom: 5 }}>지원 학교 선택</h1>
          <p className="anim-up d1" style={{ fontSize: 12, color: "var(--text-3)", marginBottom: 24 }}>합격 확률을 계산할 학교를 선택하세요</p>
          <SchoolList onSelect={(id) => setSchoolId(id)} />
        </div>
        <Footer />
      </main>
    );
  }

  // ── CALCULATOR: 성적 입력 & 결과 ──
  if (mode === "calculator" && selSchool) {
    const tc = typeAccent(selSchool.type);
    return (
      <main style={{ minHeight: "100vh", position: "relative", zIndex: 1 }}>
        <NavBar mode={mode} onHome={goHome} />
        <div style={{ maxWidth: 660, margin: "0 auto", padding: "32px 24px", position: "relative", zIndex: 1 }}>

          <button type="button" className="ghost anim-up" onClick={() => { setSchoolId(""); setResult(null); setAnalysis(null); }}
            style={{ padding: "5px 13px", fontSize: 11, marginBottom: 18, borderRadius: 7 }}>
            ← 학교 다시 선택
          </button>

          {/* 학교 정보 */}
          <div className="sc anim-up d1" style={{ borderRadius: "var(--r3)", padding: "22px", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 9, marginBottom: 12, flexWrap: "wrap" }}>
              <span className={typeTag(selSchool.type)}>{selSchool.type}</span>
              <h1 className="font-display" style={{ fontSize: 21, fontWeight: 600, color: "var(--text)", lineHeight: 1.2 }}>{selSchool.name}</h1>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 12 }}>
              {[["📍", selSchool.location], ["👥", selSchool.studentCount], ["🏫", selSchool.history]].map(([icon, text]) => (
                <p key={text} style={{ fontSize: 11, color: "var(--text-3)", display: "flex", gap: 5 }}><span>{icon}</span><span>{text}</span></p>
              ))}
            </div>
            <p style={{ fontSize: 12, color: "var(--text-2)", lineHeight: 1.7, marginBottom: 12 }}>{selSchool.description}</p>
            <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 12 }}>
              {selSchool.specialties.map((sp) => (
                <span key={sp} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 5, padding: "2px 8px", fontSize: 10, color: "var(--text-3)" }}>{sp}</span>
              ))}
            </div>
            <div style={{ background: `${tc}14`, border: `1px solid ${tc}33`, borderRadius: 7, padding: "9px 13px", fontSize: 11, color: "var(--text-2)", lineHeight: 1.6 }}>
              <strong style={{ color: tc }}>전형 안내</strong> — {selSchool.admissionInfo}
            </div>
          </div>

          <h2 className="anim-up d2" style={{ fontSize: 16, fontWeight: 700, color: "var(--text)", marginBottom: 13 }}>성적 입력</h2>

          <div className="anim-up d2"><GradeSelector value={grade} onChange={setGrade} /></div>

          <div style={{ marginTop: 10 }}>
            <GradeInputSection grades={grades} onChange={onGradeChange} selOpt={selOpt} onOptChange={onOptChange} active={activeSems} />
          </div>

          <button type="button" className="btn anim-up" onClick={handleCalc}
            style={{ width: "100%", padding: "15px", fontSize: 14, marginTop: 18, borderRadius: "var(--r2)" }}>
            합격률 분석하기
          </button>

          {result && (
            <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 12 }}>
              <ResultCard schoolName={selSchool.name} score={result.score} probability={result.probability} />
              {analysis && <AnalysisCard analysis={analysis} />}
            </div>
          )}
        </div>
        <Footer />
      </main>
    );
  }

  // ── RECOMMEND ──
  return (
    <main style={{ minHeight: "100vh", position: "relative", zIndex: 1 }}>
      <NavBar mode={mode} onHome={goHome} />
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 24px", position: "relative", zIndex: 1 }}>

        <h1 className="font-display anim-up" style={{ fontSize: 28, fontWeight: 600, color: "var(--text)", marginBottom: 5 }}>맞춤 학교 추천</h1>
        <p className="anim-up d1" style={{ fontSize: 12, color: "var(--text-3)", marginBottom: 24 }}>성적과 거주 지역을 입력하면 적합한 특목고를 추천해드립니다</p>

        {/* 지역 선택 */}
        <div className="sc anim-up d1" style={{ borderRadius: "var(--r2)", padding: "18px 20px", marginBottom: 10 }}>
          <p style={{ fontWeight: 600, fontSize: 12, color: "var(--text-2)", marginBottom: 12, letterSpacing: "0.04em" }}>거주 지역</p>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {REGIONS.map((r) => (
              <button key={r} type="button" onClick={() => setRegion(r)}
                style={{
                  padding: "5px 12px", borderRadius: 7, cursor: "pointer", fontFamily: "inherit",
                  border: region === r ? "1.5px solid var(--gold)" : "1px solid rgba(255,255,255,0.08)",
                  background: region === r ? "linear-gradient(135deg,rgba(201,168,76,0.22),rgba(201,168,76,0.06))" : "rgba(255,255,255,0.03)",
                  color: region === r ? "var(--gold-l)" : "var(--text-3)",
                  fontSize: 12, fontWeight: 600, transition: "all 0.2s",
                  boxShadow: region === r ? "0 0 10px var(--gold-glow)" : "none",
                }}>
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="anim-up d2"><GradeSelector value={grade} onChange={setGrade} /></div>

        <div style={{ marginTop: 10 }}>
          <GradeInputSection grades={grades} onChange={onGradeChange} selOpt={selOpt} onOptChange={onOptChange} active={activeSems} />
        </div>

        <button type="button" className="btn anim-up" onClick={handleRec} disabled={!region}
          style={{ width: "100%", padding: "15px", fontSize: 14, marginTop: 18, borderRadius: "var(--r2)" }}>
          맞춤 학교 추천받기
        </button>

        {recs.length > 0 && (
          <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 10 }}>
            <h2 className="font-display" style={{ fontSize: 20, fontWeight: 600, color: "var(--text)", marginBottom: 4 }}>추천 결과</h2>

            {recs.map((rec, i) => {
              const mc =
                rec.match === "excellent" ? "var(--ok)" :
                rec.match === "good"      ? "var(--warn)" : "var(--bad)";
              const ml =
                rec.match === "excellent" ? "적극 추천" :
                rec.match === "good"      ? "도전 추천" : "목표 학교";
              const dc = `d${Math.min(i + 1, 6)}`;

              return (
                <div key={rec.school.id} className={`gc anim-up ${dc}`}
                  style={{ borderRadius: "var(--r2)", padding: "16px 18px", display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", borderLeft: `3px solid ${mc}` }}>

                  <div style={{ width: 34, height: 34, borderRadius: 9, background: `${mc}22`, color: mc, border: `1px solid ${mc}44`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 14, flexShrink: 0 }}>
                    {i + 1}
                  </div>

                  <div style={{ flex: 1, minWidth: 150 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4, flexWrap: "wrap" }}>
                      <span className={typeTag(rec.school.type)}>{rec.school.type}</span>
                      <span style={{ fontWeight: 700, fontSize: 13, color: "var(--text)" }}>{rec.school.name}</span>
                      <span style={{ fontSize: 10, fontWeight: 700, color: mc, background: `${mc}18`, border: `1px solid ${mc}30`, padding: "1px 8px", borderRadius: 20 }}>{ml}</span>
                    </div>
                    <p style={{ fontSize: 10, color: "var(--text-4)" }}>📍 {rec.school.location}</p>
                  </div>

                  <div style={{ display: "flex", gap: 18, flexShrink: 0 }}>
                    <div style={{ textAlign: "center" }}>
                      <p style={{ fontSize: 9, color: "var(--text-4)", letterSpacing: "0.06em", marginBottom: 2 }}>SCORE</p>
                      <p style={{ fontSize: 20, fontWeight: 900, color: "var(--text)", lineHeight: 1 }}>{rec.score}</p>
                    </div>
                    <div style={{ width: 1, background: "rgba(255,255,255,0.06)" }} />
                    <div style={{ textAlign: "center" }}>
                      <p style={{ fontSize: 9, color: "var(--text-4)", letterSpacing: "0.06em", marginBottom: 2 }}>합격률</p>
                      <p style={{ fontSize: 20, fontWeight: 900, color: mc, lineHeight: 1 }}>{rec.probability}%</p>
                    </div>
                  </div>
                </div>
              );
            })}

            {recAna && <AnalysisCard analysis={recAna} />}
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}
