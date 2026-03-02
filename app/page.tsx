"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { schools, School } from "../data/school";
import {
  calculateScore,
  calculateAcceptanceProbability,
  analyzeScores,
  recommendSchools,
  GradeSemesterInput,
  SubjectScore,
  ScoreAnalysis,
} from "../lib/calculateScore";

// ─────────────────────────────────────────
// Types & constants
// ─────────────────────────────────────────
type AppMode = "home" | "calculator" | "recommend";

const ALL_SEMS: (keyof GradeSemesterInput)[] = [
  "1학년 1학기","1학년 2학기",
  "2학년 1학기","2학년 2학기",
  "3학년 1학기","3학년 2학기",
];

const CORE = [
  { id: "korean",  name: "국어" },
  { id: "english", name: "영어" },
  { id: "math",    name: "수학" },
  { id: "science", name: "과학" },
];

const OPTS = [
  { id: "social",  name: "사회" },
  { id: "history", name: "역사" },
  { id: "hanmun",  name: "한문" },
  { id: "none",    name: "해당없음" },
];

const REGIONS = [
  "서울","경기","인천","부산·경남","대구·경북",
  "대전·충청","광주·전라","강원","제주","전국",
];

const mkEmpty = (): SubjectScore => ({
  korean: 0, english: 0, math: 0, science: 0, social: 0,
});

function semsForGrade(g: number) {
  if (g === 1) return ALL_SEMS.slice(0, 2);
  if (g === 2) return ALL_SEMS.slice(0, 4);
  return ALL_SEMS;
}

function typeColor(t: string) {
  if (t === "과학고") return "var(--science)";
  if (t === "외고")   return "var(--foreign)";
  return "var(--intl)";
}

function typeClass(t: string) {
  if (t === "과학고") return "tag-science";
  if (t === "외고")   return "tag-foreign";
  return "tag-intl";
}

// ─────────────────────────────────────────
// 3D Tilt card wrapper
// ─────────────────────────────────────────
function TiltCard({
  children,
  style,
  className,
  onClick,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rx = ((y - cy) / cy) * -5;
    const ry = ((x - cx) / cx) * 5;
    el.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    el.style.boxShadow = `0 16px 48px rgba(0,0,0,0.6), 0 4px 16px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.07)`;
  }

  function handleLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "";
    el.style.boxShadow = "";
  }

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transition: "transform 0.4s ease, box-shadow 0.4s ease",
        transformStyle: "preserve-3d",
        ...style,
      }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

// ─────────────────────────────────────────
// GradeSelector
// ─────────────────────────────────────────
function GradeSelector({
  value,
  onChange,
}: {
  value: number;
  onChange: (g: number) => void;
}) {
  return (
    <div
      className="solid-card"
      style={{ borderRadius: "var(--r-md)", padding: "18px 22px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}
    >
      <span style={{ fontWeight: 600, fontSize: 14, color: "var(--text-secondary)" }}>현재 학년</span>
      <div style={{ display: "flex", gap: 8 }}>
        {[1, 2, 3].map((g) => (
          <button
            key={g}
            onClick={() => onChange(g)}
            style={{
              width: 42, height: 42,
              borderRadius: "var(--r-sm)",
              border: value === g ? "1.5px solid var(--gold)" : "1px solid rgba(255,255,255,0.1)",
              background: value === g
                ? "linear-gradient(135deg, rgba(201,168,76,0.25) 0%, rgba(201,168,76,0.1) 100%)"
                : "rgba(255,255,255,0.04)",
              color: value === g ? "var(--gold-light)" : "var(--text-muted)",
              fontWeight: 700, fontSize: 15,
              cursor: "pointer",
              transition: "all 0.2s",
              boxShadow: value === g ? "0 0 12px rgba(201,168,76,0.2)" : "none",
            }}
          >
            {g}
          </button>
        ))}
      </div>
      <span style={{ fontSize: 12, color: "var(--text-dim)" }}>
        선택 학년까지의 학기만 입력합니다
      </span>
    </div>
  );
}

// ─────────────────────────────────────────
// GradeInputSection
// ─────────────────────────────────────────
function GradeInputSection({
  grades, onChange, selOpt, onOptChange, active,
}: {
  grades: GradeSemesterInput;
  onChange: (sem: keyof GradeSemesterInput, field: string, val: number) => void;
  selOpt: Record<string, string>;
  onOptChange: (sem: keyof GradeSemesterInput, val: string) => void;
  active: (keyof GradeSemesterInput)[];
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {active.map((sem, idx) => (
        <div
          key={sem}
          className={`solid-card fade-up delay-${Math.min(idx + 1, 6)}`}
          style={{ borderRadius: "var(--r-md)", padding: "18px 22px" }}
        >
          <p style={{ fontWeight: 600, fontSize: 13, color: "var(--gold)", marginBottom: 14, letterSpacing: "0.04em" }}>
            {sem}
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 12 }}>
            {CORE.map((subj) => (
              <div key={subj.id} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                <label style={{ fontSize: 10, fontWeight: 600, color: "var(--text-dim)", letterSpacing: "0.06em" }}>
                  {subj.name}
                </label>
                <input
                  type="number" min={0} max={100} placeholder="0"
                  className="input-dark"
                  style={{ padding: "9px 8px", textAlign: "center", fontSize: 15, fontWeight: 700, borderRadius: "var(--r-sm)" }}
                  onChange={(e) => onChange(sem, subj.id, Number(e.target.value))}
                />
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <label style={{ fontSize: 10, fontWeight: 600, color: "var(--text-dim)", letterSpacing: "0.06em" }}>선택과목</label>
              <select
                className="input-dark"
                style={{ padding: "9px 34px 9px 12px", fontSize: 13, minWidth: 120, borderRadius: "var(--r-sm)" }}
                value={selOpt[sem] ?? ""}
                onChange={(e) => onOptChange(sem, e.target.value)}
              >
                <option value="">선택</option>
                {OPTS.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </div>
            {selOpt[sem] && selOpt[sem] !== "none" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                <label style={{ fontSize: 10, fontWeight: 600, color: "var(--text-dim)", letterSpacing: "0.06em" }}>
                  {OPTS.find((o) => o.id === selOpt[sem])?.name} 점수
                </label>
                <input
                  key={`${sem}-${selOpt[sem]}`}
                  type="number" min={0} max={100} placeholder="0"
                  className="input-dark"
                  style={{ padding: "9px 8px", textAlign: "center", width: 80, fontSize: 15, fontWeight: 700, borderRadius: "var(--r-sm)" }}
                  onChange={(e) => onChange(sem, selOpt[sem], Number(e.target.value))}
                />
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────
// AnalysisCard
// ─────────────────────────────────────────
function AnalysisCard({ analysis }: { analysis: ScoreAnalysis }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setTimeout(() => setMounted(true), 150); }, []);

  const entries = Object.entries(analysis.subjectAvgs).filter(([, v]) => v > 0);
  const maxV = Math.max(...entries.map(([, v]) => v), 1);

  const trendC =
    analysis.trend === "improving" ? "var(--success)" :
    analysis.trend === "declining" ? "var(--danger)" :
    "var(--text-secondary)";

  const trendIcon =
    analysis.trend === "improving" ? "↗" :
    analysis.trend === "declining" ? "↘" :
    analysis.trend === "stable" ? "→" : "—";

  return (
    <div className="solid-card scale-in" style={{ borderRadius: "var(--r-lg)", padding: "24px", marginTop: 0 }}>
      <p className="font-display" style={{ fontSize: 18, fontWeight: 600, color: "var(--text-primary)", marginBottom: 20 }}>
        성적 분석
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 22 }}>
        <div style={{
          background: "rgba(56,189,248,0.07)",
          border: "1px solid rgba(56,189,248,0.15)",
          borderRadius: "var(--r-sm)", padding: "14px 16px"
        }}>
          <p style={{ fontSize: 10, fontWeight: 700, color: "var(--science)", letterSpacing: "0.06em", marginBottom: 10 }}>💪 강점 과목</p>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {analysis.strongSubjects.map((s) => (
              <span key={s} style={{
                background: "var(--science)", color: "#0d1117",
                borderRadius: 6, padding: "3px 10px",
                fontSize: 12, fontWeight: 700
              }}>{s}</span>
            ))}
          </div>
        </div>
        <div style={{
          background: "rgba(248,113,113,0.07)",
          border: "1px solid rgba(248,113,113,0.15)",
          borderRadius: "var(--r-sm)", padding: "14px 16px"
        }}>
          <p style={{ fontSize: 10, fontWeight: 700, color: "var(--danger)", letterSpacing: "0.06em", marginBottom: 10 }}>📌 보완 필요</p>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {analysis.weakSubjects.map((s) => (
              <span key={s} style={{
                background: "var(--danger)", color: "#0d1117",
                borderRadius: 6, padding: "3px 10px",
                fontSize: 12, fontWeight: 700
              }}>{s}</span>
            ))}
          </div>
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <p style={{ fontSize: 10, fontWeight: 700, color: "var(--text-dim)", letterSpacing: "0.06em", marginBottom: 14 }}>과목별 평균</p>
        {entries.map(([name, val]) => {
          const pct = (val / maxV) * 100;
          const isMax = val === maxV;
          const isMin = val === Math.min(...entries.map(([, v]) => v));
          const barColor = isMax ? "var(--science)" : isMin ? "var(--danger)" : "var(--gold)";
          return (
            <div key={name} style={{ marginBottom: 11 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>{name}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>{val}점</span>
              </div>
              <div className="progress-track" style={{ height: 7 }}>
                <div
                  className="progress-fill"
                  style={{
                    height: "100%",
                    width: mounted ? `${pct}%` : "0%",
                    background: `linear-gradient(90deg, ${barColor}aa, ${barColor})`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: "var(--r-sm)",
        padding: "12px 16px",
        display: "flex", alignItems: "center", gap: 12
      }}>
        <span style={{ fontSize: 24, color: trendC, lineHeight: 1 }}>{trendIcon}</span>
        <div>
          <p style={{ fontSize: 10, fontWeight: 700, color: trendC, letterSpacing: "0.06em", marginBottom: 3 }}>성적 추이</p>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{analysis.trendDetail}</p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// ResultCard
// ─────────────────────────────────────────
function ResultCard({ schoolName, score, probability }: {
  schoolName: string; score: number; probability: number;
}) {
  const [disp, setDisp] = useState(0);
  useEffect(() => { const t = setTimeout(() => setDisp(probability), 120); return () => clearTimeout(t); }, [probability]);

  const R = 46;
  const circ = 2 * Math.PI * R;
  const offset = circ * (1 - disp / 100);

  const pColor =
    probability >= 70 ? "var(--success)" :
    probability >= 40 ? "var(--warning)" :
    "var(--danger)";
  const pLabel =
    probability >= 70 ? "합격 가능성 높음" :
    probability >= 40 ? "도전 가능" :
    "합격 어려움";

  const gradId = `ring-${probability}`;

  return (
    <div className="gold-card scale-in" style={{ borderRadius: "var(--r-lg)", padding: "26px 24px" }}>
      <p className="font-display" style={{ fontSize: 18, fontWeight: 600, color: "var(--text-primary)", marginBottom: 4 }}>
        합격 분석 — {schoolName}
      </p>
      <p style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 24 }}>내신 가중 점수 기반 예상 합격률</p>

      <div style={{ display: "flex", alignItems: "center", gap: 28, flexWrap: "wrap" }}>
        {/* SVG ring */}
        <div style={{ position: "relative", width: 110, height: 110, flexShrink: 0 }}>
          <svg width={110} height={110} style={{ transform: "rotate(-90deg)" }}>
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={pColor} stopOpacity="0.6" />
                <stop offset="100%" stopColor={pColor} />
              </linearGradient>
            </defs>
            <circle cx={55} cy={55} r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={11} />
            <circle
              cx={55} cy={55} r={R}
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth={11}
              strokeDasharray={circ}
              strokeDashoffset={offset}
              strokeLinecap="round"
              style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)", filter: `drop-shadow(0 0 6px ${pColor}66)` }}
            />
          </svg>
          <div style={{
            position: "absolute", inset: 0,
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center"
          }}>
            <span style={{ fontSize: 22, fontWeight: 900, color: pColor }}>{disp}%</span>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 140 }}>
          <div style={{
            display: "inline-block",
            padding: "4px 14px",
            borderRadius: 20,
            background: pColor === "var(--success)" ? "var(--success-dim)" :
                        pColor === "var(--warning)" ? "var(--warning-dim)" : "var(--danger-dim)",
            color: pColor,
            fontSize: 12, fontWeight: 700,
            marginBottom: 18,
            border: `1px solid ${pColor}44`,
          }}>
            {pLabel}
          </div>

          <div style={{ display: "flex", gap: 28 }}>
            <div>
              <p style={{ fontSize: 10, color: "var(--text-dim)", letterSpacing: "0.06em", marginBottom: 4 }}>가중 점수</p>
              <p style={{ fontSize: 28, fontWeight: 900, color: "var(--text-primary)", lineHeight: 1 }}>{score}</p>
            </div>
            <div style={{ width: 1, background: "rgba(255,255,255,0.06)" }} />
            <div>
              <p style={{ fontSize: 10, color: "var(--text-dim)", letterSpacing: "0.06em", marginBottom: 4 }}>합격 기준</p>
              <p style={{ fontSize: 28, fontWeight: 900, color: "var(--text-muted)", lineHeight: 1 }}>
                {schools.find((s) => s.name === schoolName)?.avgCutoff ?? "—"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// Footer
// ─────────────────────────────────────────
function Footer() {
  return (
    <footer style={{ marginTop: 80, borderTop: "1px solid rgba(255,255,255,0.06)", padding: "28px 24px", textAlign: "center", position: "relative", zIndex: 1 }}>
      <p style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 12, letterSpacing: "0.04em" }}>
        © 2026 염우진. All rights reserved.
      </p>
      <div style={{ display: "flex", justifyContent: "center", gap: 24, flexWrap: "wrap" }}>
        {[
          { href: "mailto:woojin052501@gmail.com", icon: "✉", label: "woojin052501@gmail.com" },
          { href: "https://instagram.com/dev_wj25", icon: "◎", label: "@dev_wj25" },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            target={item.href.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            style={{ fontSize: 12, color: "var(--text-dim)", textDecoration: "none", display: "flex", alignItems: "center", gap: 5, transition: "color 0.2s" }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--gold)")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--text-dim)")}
          >
            <span>{item.icon}</span> {item.label}
          </a>
        ))}
      </div>
    </footer>
  );
}

// ─────────────────────────────────────────
// SchoolList (with search + type filter)
// ─────────────────────────────────────────
function SchoolList({ onSelect }: { onSelect: (id: string) => void }) {
  const [filter, setFilter] = useState<"전체"|"과학고"|"외고"|"국제고">("전체");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => schools.filter((s) => {
    const tm = filter === "전체" || s.type === filter;
    const sm = !search || s.name.includes(search) || s.location.includes(search) || s.region.includes(search);
    return tm && sm;
  }), [filter, search]);

  return (
    <div>
      {/* Filter row */}
      <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 6 }}>
          {(["전체","과학고","외고","국제고"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={filter === t ? "" : "btn-ghost"}
              style={{
                padding: "6px 14px",
                borderRadius: 8,
                border: filter === t ? "1.5px solid var(--gold)" : undefined,
                background: filter === t ? "linear-gradient(135deg, rgba(201,168,76,0.22), rgba(201,168,76,0.08))" : undefined,
                color: filter === t ? "var(--gold-light)" : undefined,
                fontSize: 13, fontWeight: 600, cursor: "pointer",
                transition: "all 0.2s",
                boxShadow: filter === t ? "0 0 12px var(--gold-glow)" : undefined,
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <input
          type="text" placeholder="학교명·지역 검색"
          className="input-dark"
          style={{ padding: "7px 14px", fontSize: 13, borderRadius: 8, flex: 1, minWidth: 160 }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 12 }}>
        {filtered.map((school, idx) => (
          <TiltCard
            key={school.id}
            className={`glass-card fade-up delay-${Math.min((idx % 6) + 1, 6)}`}
            style={{ borderRadius: "var(--r-md)", cursor: "pointer" }}
            onClick={() => onSelect(school.id)}
          >
            <div style={{ padding: "18px 20px" }}>
              <div style={{ marginBottom: 8 }}>
                <span className={`tag ${typeClass(school.type)}`}>{school.type}</span>
              </div>
              <p style={{ fontWeight: 700, fontSize: 14, color: "var(--text-primary)", marginBottom: 4, lineHeight: 1.3 }}>
                {school.name}
              </p>
              <p style={{ fontSize: 11, color: "var(--text-dim)", marginBottom: 12 }}>
                📍 {school.location}
              </p>
              <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                {school.specialties.slice(0, 2).map((sp) => (
                  <span key={sp} style={{
                    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)",
                    borderRadius: 5, padding: "2px 8px", fontSize: 10, color: "var(--text-dim)"
                  }}>{sp}</span>
                ))}
              </div>
              <div style={{
                marginTop: 14, paddingTop: 12,
                borderTop: "1px solid rgba(255,255,255,0.05)",
                display: "flex", alignItems: "center", justifyContent: "space-between"
              }}>
                <span style={{ fontSize: 10, color: "var(--text-dim)" }}>{school.history.split(" ")[0]}</span>
                <span style={{ fontSize: 11, color: typeColor(school.type), fontWeight: 600 }}>
                  선택 →
                </span>
              </div>
            </div>
          </TiltCard>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// NAV BAR
// ─────────────────────────────────────────
function NavBar({ mode, onHome }: { mode: AppMode; onHome: () => void }) {
  if (mode === "home") return null;
  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 100,
      background: "rgba(13,17,23,0.85)",
      backdropFilter: "blur(20px)",
      borderBottom: "1px solid rgba(255,255,255,0.06)",
      padding: "14px 24px",
      display: "flex", alignItems: "center", gap: 14,
    }}>
      <button
        onClick={onHome}
        style={{
          background: "none", border: "none",
          color: "var(--gold)", fontWeight: 600, fontSize: 13,
          cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
          padding: 0,
        }}
      >
        ← 홈
      </button>
      <div style={{ width: 1, height: 16, background: "rgba(255,255,255,0.1)" }} />
      <span style={{ fontSize: 13, color: "var(--text-muted)" }}>
        {mode === "calculator" ? "합격률 계산기" : "맞춤 학교 추천"}
      </span>
    </nav>
  );
}

// ─────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────
export default function Home() {
  const [mode, setMode] = useState<AppMode>("home");
  const [currentGrade, setCurrentGrade] = useState(3);
  const [grades, setGrades] = useState<GradeSemesterInput>(
    ALL_SEMS.reduce((acc, s) => ({ ...acc, [s]: mkEmpty() }), {} as GradeSemesterInput)
  );
  const [selOpt, setSelOpt] = useState<Record<string, string>>({});

  // calculator
  const [schoolId, setSchoolId] = useState("");
  const [result, setResult] = useState<{ score: number; probability: number } | null>(null);
  const [analysis, setAnalysis] = useState<ScoreAnalysis | null>(null);

  // recommend
  const [region, setRegion] = useState("");
  const [recs, setRecs] = useState<ReturnType<typeof recommendSchools>>([]);
  const [recAnalysis, setRecAnalysis] = useState<ScoreAnalysis | null>(null);

  const selSchool = useMemo(() => schools.find((s) => s.id === schoolId), [schoolId]);
  const activeSems = useMemo(() => semsForGrade(currentGrade), [currentGrade]);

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

  function handleGrade(sem: keyof GradeSemesterInput, field: string, val: number) {
    setGrades((p) => ({ ...p, [sem]: { ...p[sem], [field]: val } }));
  }

  function handleOpt(sem: keyof GradeSemesterInput, val: string) {
    setSelOpt((p) => ({ ...p, [sem]: val }));
    setGrades((p) => ({ ...p, [sem]: { ...p[sem], social: 0, history: undefined, hanmun: undefined } }));
  }

  function handleCalc() {
    if (!selSchool) return;
    const fg = filteredGrades();
    setResult({ score: calculateScore(selSchool, fg), probability: calculateAcceptanceProbability(selSchool, calculateScore(selSchool, fg)) });
    setAnalysis(analyzeScores(fg));
  }

  function handleRec() {
    if (!region) return;
    const fg = filteredGrades();
    setRecs(recommendSchools(schools, fg, region));
    setRecAnalysis(analyzeScores(fg));
  }

  function goHome() {
    setMode("home");
    setSchoolId(""); setResult(null); setAnalysis(null);
    setRecs([]); setRecAnalysis(null);
  }

  // ─── HOME ───────────────────────────────
  if (mode === "home") {
    return (
      <main style={{ minHeight: "100vh", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "72px 24px 40px", position: "relative", zIndex: 1 }}>

          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: 72 }}>
            <div className="fade-up" style={{
              display: "inline-block",
              background: "linear-gradient(135deg, rgba(201,168,76,0.15), rgba(201,168,76,0.06))",
              border: "1px solid rgba(201,168,76,0.25)",
              borderRadius: 20,
              padding: "5px 16px",
              fontSize: 11, fontWeight: 700,
              color: "var(--gold)",
              letterSpacing: "0.12em",
              marginBottom: 24,
            }}>
              SPECIAL HIGH SCHOOL GUIDE
            </div>

            <h1 className="font-display fade-up delay-1" style={{
              fontSize: "clamp(40px, 7vw, 64px)",
              fontWeight: 700,
              color: "var(--text-primary)",
              lineHeight: 1.12,
              marginBottom: 20,
              letterSpacing: "-0.02em",
            }}>
              특목고 입시
              <br />
              <span style={{ fontStyle: "italic", color: "var(--gold-light)" }}>가이드</span>
            </h1>

            <p className="fade-up delay-2" style={{ fontSize: 15, color: "var(--text-muted)", lineHeight: 1.8, maxWidth: 400, margin: "0 auto" }}>
              내신 성적을 입력하고 합격 가능성을 확인하세요.
              <br />
              나에게 맞는 학교를 찾아드립니다.
            </p>
          </div>

          {/* Mode cards */}
          <div className="fade-up delay-3" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18, marginBottom: 52 }}>

            <TiltCard
              className="glass-card"
              style={{ borderRadius: "var(--r-xl)", cursor: "pointer", overflow: "visible" }}
              onClick={() => setMode("calculator")}
            >
              <div style={{
                padding: "36px 32px",
                background: "linear-gradient(145deg, rgba(201,168,76,0.1) 0%, rgba(201,168,76,0.02) 100%)",
                borderRadius: "var(--r-xl)",
                border: "1px solid rgba(201,168,76,0.18)",
                boxShadow: "inset 0 1px 0 rgba(201,168,76,0.15), var(--shadow-lg)",
                height: "100%",
              }}>
                <div style={{
                  width: 52, height: 52, borderRadius: 14,
                  background: "linear-gradient(135deg, rgba(201,168,76,0.25), rgba(201,168,76,0.1))",
                  border: "1px solid rgba(201,168,76,0.3)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 24, marginBottom: 20,
                  boxShadow: "0 4px 12px rgba(201,168,76,0.2)",
                }}>🏫</div>
                <p className="font-display" style={{ fontSize: 22, fontWeight: 600, color: "var(--text-primary)", marginBottom: 10 }}>
                  합격률 계산기
                </p>
                <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.7, marginBottom: 24 }}>
                  지원할 학교를 직접 선택하고<br />
                  내신 성적으로 합격 확률을 계산합니다.
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, color: "var(--gold)" }}>
                  시작하기 <span>→</span>
                </div>
              </div>
            </TiltCard>

            <TiltCard
              className="glass-card"
              style={{ borderRadius: "var(--r-xl)", cursor: "pointer" }}
              onClick={() => setMode("recommend")}
            >
              <div style={{
                padding: "36px 32px",
                background: "linear-gradient(145deg, rgba(56,189,248,0.07) 0%, rgba(56,189,248,0.01) 100%)",
                borderRadius: "var(--r-xl)",
                border: "1px solid rgba(56,189,248,0.14)",
                boxShadow: "inset 0 1px 0 rgba(56,189,248,0.12), var(--shadow-lg)",
                height: "100%",
              }}>
                <div style={{
                  width: 52, height: 52, borderRadius: 14,
                  background: "linear-gradient(135deg, rgba(56,189,248,0.2), rgba(56,189,248,0.06))",
                  border: "1px solid rgba(56,189,248,0.25)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 24, marginBottom: 20,
                  boxShadow: "0 4px 12px rgba(56,189,248,0.15)",
                }}>🎯</div>
                <p className="font-display" style={{ fontSize: 22, fontWeight: 600, color: "var(--text-primary)", marginBottom: 10 }}>
                  맞춤 학교 추천
                </p>
                <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.7, marginBottom: 24 }}>
                  성적과 지역을 입력하면<br />
                  나에게 맞는 특목고를 추천해드립니다.
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, color: "var(--science)" }}>
                  시작하기 <span>→</span>
                </div>
              </div>
            </TiltCard>
          </div>

          {/* School count badges */}
          <div className="fade-up delay-4" style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
            {[
              { label: "과학고", count: schools.filter(s => s.type === "과학고").length, c: "var(--science)" },
              { label: "외고",   count: schools.filter(s => s.type === "외고").length,   c: "var(--foreign)" },
              { label: "국제고", count: schools.filter(s => s.type === "국제고").length, c: "var(--intl)" },
            ].map((it) => (
              <div key={it.label} style={{
                padding: "8px 18px",
                background: "var(--glass-bg)",
                border: "1px solid var(--glass-border)",
                borderRadius: 20,
                display: "flex", alignItems: "center", gap: 8,
                backdropFilter: "blur(8px)",
              }}>
                <div style={{ width: 7, height: 7, borderRadius: "50%", background: it.c, boxShadow: `0 0 6px ${it.c}` }} />
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{it.label}</span>
                <span style={{ fontSize: 13, fontWeight: 800, color: it.c }}>{it.count}개교</span>
              </div>
            ))}
          </div>
        </div>

        <Footer />
      </main>
    );
  }

  // ─── CALCULATOR: school list ─────────────
  if (mode === "calculator" && !selSchool) {
    return (
      <main style={{ minHeight: "100vh", position: "relative", zIndex: 1 }}>
        <NavBar mode={mode} onHome={goHome} />
        <div style={{ maxWidth: 980, margin: "0 auto", padding: "36px 24px", position: "relative", zIndex: 1 }}>
          <h1 className="font-display fade-up" style={{ fontSize: 30, fontWeight: 600, color: "var(--text-primary)", marginBottom: 6 }}>
            지원 학교 선택
          </h1>
          <p className="fade-up delay-1" style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 28 }}>
            합격 확률을 계산할 학교를 선택하세요
          </p>
          <SchoolList onSelect={(id) => setSchoolId(id)} />
        </div>
        <Footer />
      </main>
    );
  }

  // ─── CALCULATOR: grade input + result ───
  if (mode === "calculator" && selSchool) {
    const tc = typeColor(selSchool.type);
    return (
      <main style={{ minHeight: "100vh", position: "relative", zIndex: 1 }}>
        <NavBar mode={mode} onHome={goHome} />
        <div style={{ maxWidth: 680, margin: "0 auto", padding: "36px 24px", position: "relative", zIndex: 1 }}>

          {/* Back */}
          <button
            onClick={() => { setSchoolId(""); setResult(null); setAnalysis(null); }}
            className="btn-ghost fade-up"
            style={{ padding: "6px 14px", fontSize: 12, marginBottom: 22, borderRadius: 8 }}
          >
            ← 학교 다시 선택
          </button>

          {/* School info card */}
          <div className="solid-card fade-up delay-1" style={{ borderRadius: "var(--r-lg)", padding: "24px", marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
              <span className={`tag ${typeClass(selSchool.type)}`}>{selSchool.type}</span>
              <h1 className="font-display" style={{ fontSize: 22, fontWeight: 600, color: "var(--text-primary)", lineHeight: 1.2 }}>
                {selSchool.name}
              </h1>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5px 20px", marginBottom: 14 }}>
              {[
                ["📍", selSchool.location],
                ["👥", selSchool.studentCount],
                ["🏫", selSchool.history],
              ].map(([icon, text]) => (
                <p key={text} style={{ fontSize: 12, color: "var(--text-muted)", display: "flex", gap: 5, alignItems: "flex-start" }}>
                  <span>{icon}</span><span>{text}</span>
                </p>
              ))}
            </div>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: 14 }}>
              {selSchool.description}
            </p>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
              {selSchool.specialties.map((sp) => (
                <span key={sp} style={{
                  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: 6, padding: "3px 9px", fontSize: 11, color: "var(--text-muted)"
                }}>{sp}</span>
              ))}
            </div>
            <div style={{
              background: `${tc}12`, border: `1px solid ${tc}30`,
              borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6
            }}>
              <strong style={{ color: tc }}>전형 안내</strong> — {selSchool.admissionInfo}
            </div>
          </div>

          <h2 className="fade-up delay-2" style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)", marginBottom: 16 }}>
            성적 입력
          </h2>

          <div className="fade-up delay-2">
            <GradeSelector value={currentGrade} onChange={setCurrentGrade} />
          </div>

          <div style={{ marginTop: 12 }}>
            <GradeInputSection
              grades={grades} onChange={handleGrade}
              selOpt={selOpt} onOptChange={handleOpt}
              active={activeSems}
            />
          </div>

          <button
            className="btn-gold fade-up"
            onClick={handleCalc}
            style={{ width: "100%", padding: "16px", fontSize: 15, marginTop: 20, borderRadius: "var(--r-md)", letterSpacing: "0.02em" }}
          >
            합격률 분석하기
          </button>

          {result && (
            <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 14 }}>
              <ResultCard schoolName={selSchool.name} score={result.score} probability={result.probability} />
              {analysis && <AnalysisCard analysis={analysis} />}
            </div>
          )}
        </div>
        <Footer />
      </main>
    );
  }

  // ─── RECOMMEND ──────────────────────────
  return (
    <main style={{ minHeight: "100vh", position: "relative", zIndex: 1 }}>
      <NavBar mode={mode} onHome={goHome} />
      <div style={{ maxWidth: 740, margin: "0 auto", padding: "36px 24px", position: "relative", zIndex: 1 }}>

        <h1 className="font-display fade-up" style={{ fontSize: 30, fontWeight: 600, color: "var(--text-primary)", marginBottom: 6 }}>
          맞춤 학교 추천
        </h1>
        <p className="fade-up delay-1" style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 28 }}>
          성적과 거주 지역을 입력하면 적합한 특목고를 추천해드립니다
        </p>

        {/* Region */}
        <div className="solid-card fade-up delay-1" style={{ borderRadius: "var(--r-md)", padding: "20px 22px", marginBottom: 12 }}>
          <p style={{ fontWeight: 600, fontSize: 13, color: "var(--text-secondary)", marginBottom: 14, letterSpacing: "0.04em" }}>
            거주 지역
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {REGIONS.map((r) => (
              <button
                key={r}
                onClick={() => setRegion(r)}
                style={{
                  padding: "6px 13px", borderRadius: 8, cursor: "pointer",
                  border: region === r ? "1.5px solid var(--gold)" : "1px solid rgba(255,255,255,0.08)",
                  background: region === r ? "linear-gradient(135deg, rgba(201,168,76,0.22), rgba(201,168,76,0.06))" : "rgba(255,255,255,0.03)",
                  color: region === r ? "var(--gold-light)" : "var(--text-muted)",
                  fontSize: 12, fontWeight: 600, transition: "all 0.2s",
                  boxShadow: region === r ? "0 0 10px var(--gold-glow)" : "none",
                }}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="fade-up delay-2">
          <GradeSelector value={currentGrade} onChange={setCurrentGrade} />
        </div>

        <div style={{ marginTop: 12 }}>
          <GradeInputSection
            grades={grades} onChange={handleGrade}
            selOpt={selOpt} onOptChange={handleOpt}
            active={activeSems}
          />
        </div>

        <button
          className="btn-gold fade-up"
          onClick={handleRec}
          disabled={!region}
          style={{ width: "100%", padding: "16px", fontSize: 15, marginTop: 20, borderRadius: "var(--r-md)" }}
        >
          맞춤 학교 추천받기
        </button>

        {recs.length > 0 && (
          <div style={{ marginTop: 28, display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 className="font-display" style={{ fontSize: 20, fontWeight: 600, color: "var(--text-primary)", marginBottom: 4 }}>
              추천 결과
            </h2>

            {recs.map((rec, i) => {
              const mc =
                rec.match === "excellent" ? "var(--success)" :
                rec.match === "good"      ? "var(--warning)" : "var(--danger)";
              const ml =
                rec.match === "excellent" ? "적극 추천" :
                rec.match === "good"      ? "도전 추천" : "목표 학교";

              return (
                <div
                  key={rec.school.id}
                  className={`glass-card fade-up delay-${Math.min(i + 1, 6)}`}
                  style={{
                    borderRadius: "var(--r-md)",
                    padding: "18px 20px",
                    display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap",
                    borderLeft: `3px solid ${mc}`,
                  }}
                >
                  <div className="rank-badge" style={{ background: `${mc}22`, color: mc, border: `1px solid ${mc}44` }}>
                    {i + 1}
                  </div>

                  <div style={{ flex: 1, minWidth: 160 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 5, flexWrap: "wrap" }}>
                      <span className={`tag ${typeClass(rec.school.type)}`}>{rec.school.type}</span>
                      <span style={{ fontWeight: 700, fontSize: 14, color: "var(--text-primary)" }}>{rec.school.name}</span>
                      <span style={{
                        fontSize: 10, fontWeight: 700, color: mc,
                        background: `${mc}18`, border: `1px solid ${mc}30`,
                        padding: "2px 9px", borderRadius: 20
                      }}>{ml}</span>
                    </div>
                    <p style={{ fontSize: 11, color: "var(--text-dim)" }}>📍 {rec.school.location}</p>
                  </div>

                  <div style={{ display: "flex", gap: 20, flexShrink: 0 }}>
                    <div style={{ textAlign: "center" }}>
                      <p style={{ fontSize: 9, color: "var(--text-dim)", letterSpacing: "0.06em", marginBottom: 3 }}>SCORE</p>
                      <p style={{ fontSize: 22, fontWeight: 900, color: "var(--text-primary)", lineHeight: 1 }}>{rec.score}</p>
                    </div>
                    <div style={{ width: 1, background: "rgba(255,255,255,0.06)" }} />
                    <div style={{ textAlign: "center" }}>
                      <p style={{ fontSize: 9, color: "var(--text-dim)", letterSpacing: "0.06em", marginBottom: 3 }}>합격률</p>
                      <p style={{ fontSize: 22, fontWeight: 900, color: mc, lineHeight: 1 }}>{rec.probability}%</p>
                    </div>
                  </div>
                </div>
              );
            })}

            {recAnalysis && <AnalysisCard analysis={recAnalysis} />}
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}
