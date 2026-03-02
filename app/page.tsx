"use client";

import { useState, useMemo } from "react";
import { schools, School } from "../data/school";
import {
  calculateScore,
  calculateAcceptanceProbability,
  analyzeScores,
  GradeSemesterInput,
  SubjectScore,
  ScoreAnalysis,
} from "../lib/calculateScore";

// ─── Types ────────────────────────────────────────────────────────────────────
type AppMode = "home" | "calculator" | "recommend";
type SchoolType = "전체" | "과학고" | "외고" | "국제고";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const createEmptySemester = (): SubjectScore => ({
  korean: 0, english: 0, math: 0, science: 0, social: 0,
});

const SEMESTER_LABELS: (keyof GradeSemesterInput)[] = [
  "1학년 1학기", "1학년 2학기",
  "2학년 1학기", "2학년 2학기",
  "3학년 1학기", "3학년 2학기",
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
const REGIONS = ["전체", "서울", "경기", "인천", "부산", "대전", "대구", "광주", "전북"];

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

// ─── Sub-components ───────────────────────────────────────────────────────────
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
  const sems = SEMESTER_LABELS.filter((s) => {
    const yr = parseInt(s[0]);
    return yr <= gradeYear;
  });

  return (
    <div className="space-y-5">
      {sems.map((sem) => (
        <div key={sem} className="grade-card">
          <div className="grade-card-header">
            <span className="sem-badge">{sem}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
            {CORE_SUBJECTS.map((subj) => (
              <div key={subj.id} className="input-wrap">
                <label className="input-label">{subj.name}</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="0"
                  className="score-input"
                  onChange={(e) =>
                    setGrades({
                      ...grades,
                      [sem]: { ...grades[sem], [subj.id]: Number(e.target.value) },
                    })
                  }
                />
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 items-end">
            <div className="input-wrap">
              <label className="input-label">선택과목</label>
              <select
                className="score-select"
                value={selectedOptional[sem] ?? "none"}
                onChange={(e) => {
                  setSelectedOptional({ ...selectedOptional, [sem]: e.target.value });
                  setGrades({
                    ...grades,
                    [sem]: { ...grades[sem], social: 0, history: undefined, hanmun: undefined },
                  });
                }}
              >
                {OPTIONAL_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            {selectedOptional[sem] && selectedOptional[sem] !== "none" && (
              <div className="input-wrap">
                <label className="input-label">
                  {OPTIONAL_SUBJECTS.find((s) => s.id === selectedOptional[sem])?.name} 점수
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="0"
                  className="score-input"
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

function AnalysisPanel({ analysis }: { analysis: ScoreAnalysis }) {
  const trendIcon =
    analysis.trend === "상승" ? "↗" : analysis.trend === "하락" ? "↘" : "→";
  const trendColor =
    analysis.trend === "상승"
      ? "#22c55e"
      : analysis.trend === "하락"
        ? "#ef4444"
        : "#f59e0b";

  const maxAvg = Math.max(...Object.values(analysis.subjectAverages).filter((v) => v > 0), 1);

  return (
    <div className="analysis-panel">
      <h3 className="analysis-title">📊 성적 분석</h3>

      {/* 성적 추이 */}
      <div className="trend-row">
        <span className="trend-icon" style={{ color: trendColor }}>{trendIcon}</span>
        <span className="trend-label">
          성적 추이: <strong style={{ color: trendColor }}>{analysis.trend}</strong>
        </span>
        <span className="trend-detail">{analysis.trendDetail}</span>
      </div>

      {/* 강점/약점 */}
      <div className="sw-row">
        <div className="sw-box strength">
          <p className="sw-title">💪 강점 과목</p>
          {analysis.strengths.map((s) => (
            <span key={s} className="sw-chip strength-chip">{s}</span>
          ))}
        </div>
        <div className="sw-box weakness">
          <p className="sw-title">⚠️ 취약 과목</p>
          {analysis.weaknesses.map((s) => (
            <span key={s} className="sw-chip weakness-chip">{s}</span>
          ))}
        </div>
      </div>

      {/* 과목별 평균 바 차트 */}
      <div className="bar-chart">
        {Object.entries(analysis.subjectAverages)
          .filter(([, v]) => v > 0)
          .map(([name, val]) => (
            <div key={name} className="bar-row">
              <span className="bar-label">{name}</span>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{ width: `${(val / 100) * 100}%` }}
                />
              </div>
              <span className="bar-value">{val}</span>
            </div>
          ))}
      </div>

      {/* 학기별 성적 */}
      {analysis.semesterScores.length > 1 && (
        <div className="sem-scores">
          {analysis.semesterScores.map((s, i) => (
            <div key={i} className="sem-score-item">
              <span className="sem-score-label">{SEMESTER_LABELS[i]?.slice(3)}</span>
              <span className="sem-score-val">{s}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Home() {
  const [mode, setMode] = useState<AppMode>("home");

  // ── Calculator state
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
  const [selectedOptional, setSelectedOptional] = useState<Record<string, string>>({});
  const [calcResult, setCalcResult] = useState<{
    score: number;
    probability: number;
    analysis: ScoreAnalysis;
  } | null>(null);

  // ── Recommend state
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

  const filteredSchools = useMemo(() => {
    return schools.filter((s) => {
      const matchType = schoolFilter === "전체" || s.type === schoolFilter;
      const matchSearch =
        schoolSearch === "" ||
        s.name.includes(schoolSearch) ||
        s.location.includes(schoolSearch);
      return matchType && matchSearch;
    });
  }, [schoolFilter, schoolSearch]);

  // ── Prepare grades for calculation (apply optional subject logic)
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
    const mockWeights = { korean: 1.5, math: 1.5, english: 1.5, science: 1.5, social: 1 };
    setRecAnalysis(analyzeScores(pg, mockWeights));
  }

  // ─── HOME ────────────────────────────────────────────────────────────────
  if (mode === "home") {
    return (
      <>
        <style>{styles}</style>
        <div className="page-home">
          <div className="home-bg-orb home-orb1" />
          <div className="home-bg-orb home-orb2" />
          <div className="home-bg-orb home-orb3" />

          <header className="home-header">
            <div className="logo-badge">특목고</div>
            <h1 className="home-title">합격률 계산기</h1>
            <p className="home-subtitle">
              과학고 · 외고 · 국제고 맞춤 분석 플랫폼
            </p>
          </header>

          <div className="mode-cards">
            <button className="mode-card" onClick={() => setMode("calculator")}>
              <div className="mode-card-icon">🎯</div>
              <h2 className="mode-card-title">합격률 계산기</h2>
              <p className="mode-card-desc">
                희망 학교를 선택하고 내신 성적을 입력해<br />
                합격 가능성을 정밀 분석합니다
              </p>
              <span className="mode-card-cta">시작하기 →</span>
            </button>
            <button className="mode-card mode-card-alt" onClick={() => setMode("recommend")}>
              <div className="mode-card-icon">🏫</div>
              <h2 className="mode-card-title">맞춤 학교 추천</h2>
              <p className="mode-card-desc">
                성적과 지역을 입력하면 AI가<br />
                최적의 특목고를 자동으로 추천합니다
              </p>
              <span className="mode-card-cta">추천받기 →</span>
            </button>
          </div>

          <footer className="site-footer">
            <p>© 2026 염우진 · All rights reserved</p>
            <div className="footer-links">
              <a href="mailto:woojin052501@gmail.com" className="footer-link">
                ✉️ woojin052501@gmail.com
              </a>
              <a
                href="https://instagram.com/dev_wj25"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link"
              >
                📸 @dev_wj25
              </a>
            </div>
          </footer>
        </div>
      </>
    );
  }

  // ─── CALCULATOR ──────────────────────────────────────────────────────────
  if (mode === "calculator") {
    return (
      <>
        <style>{styles}</style>
        <div className="page-wrap">
          <nav className="topnav">
            <button className="back-btn" onClick={() => { setMode("home"); setSelectedSchoolId(""); setCalcResult(null); }}>
              ← 홈
            </button>
            <span className="nav-title">합격률 계산기</span>
          </nav>

          {!selectedSchool ? (
            // ── 학교 선택 화면
            <div className="school-list-wrap">
              <h2 className="section-heading">지원 학교 선택</h2>
              <div className="filter-row">
                <div className="type-filters">
                  {(["전체", "과학고", "외고", "국제고"] as SchoolType[]).map((t) => (
                    <button
                      key={t}
                      className={`type-btn ${schoolFilter === t ? "type-btn-active" : ""}`}
                      onClick={() => setSchoolFilter(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <input
                  className="search-input"
                  placeholder="학교명 또는 지역 검색..."
                  value={schoolSearch}
                  onChange={(e) => setSchoolSearch(e.target.value)}
                />
              </div>
              <div className="school-grid">
                {filteredSchools.map((school) => (
                  <button
                    key={school.id}
                    className="school-card"
                    onClick={() => setSelectedSchoolId(school.id)}
                  >
                    <span className={`type-badge type-badge-${school.type === "과학고" ? "sci" : school.type === "외고" ? "for" : "int"}`}>
                      {school.type}
                    </span>
                    <p className="school-name">{school.name}</p>
                    <p className="school-loc">{school.location}</p>
                    <p className="school-hist">{school.history}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            // ── 성적 입력 화면
            <div className="calc-wrap">
              <button className="back-btn2" onClick={() => { setSelectedSchoolId(""); setCalcResult(null); }}>
                ← 학교 다시 선택
              </button>

              <div className="school-info-card">
                <span className={`type-badge type-badge-${selectedSchool.type === "과학고" ? "sci" : selectedSchool.type === "외고" ? "for" : "int"}`}>
                  {selectedSchool.type}
                </span>
                <h2 className="school-info-name">{selectedSchool.name}</h2>
                <div className="school-info-meta">
                  <span>📍 {selectedSchool.location}</span>
                  <span>👥 {selectedSchool.studentCount}</span>
                  <span>🏫 {selectedSchool.history}</span>
                </div>
                <p className="school-info-desc">{selectedSchool.description}</p>
              </div>

              <div className="grade-year-row">
                <span className="grade-year-label">현재 학년</span>
                {[1, 2, 3].map((y) => (
                  <button
                    key={y}
                    className={`grade-year-btn ${gradeYear === y ? "grade-year-active" : ""}`}
                    onClick={() => setGradeYear(y)}
                  >
                    {y}학년
                  </button>
                ))}
              </div>

              <GradeInput
                gradeYear={gradeYear}
                grades={grades}
                setGrades={setGrades}
                selectedOptional={selectedOptional}
                setSelectedOptional={setSelectedOptional}
              />

              <button className="calc-btn" onClick={handleCalculate}>
                합격률 분석하기
              </button>

              {calcResult && (
                <>
                  <div className="result-card">
                    <h3 className="result-title">{selectedSchool.name} 합격 분석</h3>
                    <div className="result-stats">
                      <div className="result-stat">
                        <p className="result-stat-label">환산 점수</p>
                        <p className="result-stat-value">{calcResult.score}</p>
                      </div>
                      <div className="result-divider" />
                      <div className="result-stat">
                        <p className="result-stat-label">합격 확률</p>
                        <p className="result-stat-value">{calcResult.probability}%</p>
                      </div>
                    </div>
                    <div className="prob-bar-track">
                      <div
                        className="prob-bar-fill"
                        style={{ width: `${calcResult.probability}%` }}
                      />
                      <span className="prob-bar-label">{calcResult.probability}%</span>
                    </div>
                    <p className="prob-hint">
                      {calcResult.probability >= 70
                        ? "✅ 안정권입니다. 현재 성적을 유지하세요!"
                        : calcResult.probability >= 40
                          ? "⚡ 적정권입니다. 조금 더 노력하면 합격 가능!"
                          : "🔥 도전권입니다. 취약 과목 집중 보완이 필요합니다."}
                    </p>
                  </div>
                  <AnalysisPanel analysis={calcResult.analysis} />
                </>
              )}
            </div>
          )}

          <Footer />
        </div>
      </>
    );
  }

  // ─── RECOMMEND ───────────────────────────────────────────────────────────
  return (
    <>
      <style>{styles}</style>
      <div className="page-wrap">
        <nav className="topnav">
          <button className="back-btn" onClick={() => setMode("home")}>
            ← 홈
          </button>
          <span className="nav-title">맞춤 학교 추천</span>
        </nav>

        <div className="rec-wrap">
          <div className="rec-filters">
            <div className="rec-filter-row">
              <span className="rec-filter-label">현재 학년</span>
              <div className="rec-filter-btns">
                {[1, 2, 3].map((y) => (
                  <button
                    key={y}
                    className={`grade-year-btn ${recGradeYear === y ? "grade-year-active" : ""}`}
                    onClick={() => setRecGradeYear(y)}
                  >
                    {y}학년
                  </button>
                ))}
              </div>
            </div>
            <div className="rec-filter-row">
              <span className="rec-filter-label">희망 지역</span>
              <div className="rec-filter-btns flex-wrap">
                {REGIONS.map((r) => (
                  <button
                    key={r}
                    className={`type-btn ${recRegion === r ? "type-btn-active" : ""}`}
                    onClick={() => setRecRegion(r)}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="rec-filter-row">
              <span className="rec-filter-label">학교 유형</span>
              <div className="rec-filter-btns">
                {(["전체", "과학고", "외고", "국제고"] as SchoolType[]).map((t) => (
                  <button
                    key={t}
                    className={`type-btn ${recType === t ? "type-btn-active" : ""}`}
                    onClick={() => setRecType(t)}
                  >
                    {t}
                  </button>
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

          <button className="calc-btn" onClick={handleRecommend}>
            맞춤 학교 추천받기
          </button>

          {recResult && (
            <>
              <div className="rec-results">
                <h3 className="rec-result-title">추천 결과 ({recResult.length}개교)</h3>
                <div className="rec-grid">
                  {recResult.map(({ school, score, tier }) => (
                    <div key={school.id} className={`rec-card rec-card-${tier}`}>
                      <div className="rec-card-top">
                        <span className={`tier-badge tier-${tier}`}>{tier}</span>
                        <span className={`type-badge type-badge-${school.type === "과학고" ? "sci" : school.type === "외고" ? "for" : "int"}`}>
                          {school.type}
                        </span>
                      </div>
                      <p className="rec-school-name">{school.name}</p>
                      <p className="rec-school-loc">{school.location}</p>
                      <div className="rec-score-row">
                        <span className="rec-score-label">환산점수</span>
                        <span className="rec-score-val">{score}점</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {recAnalysis && <AnalysisPanel analysis={recAnalysis} />}
            </>
          )}
        </div>

        <Footer />
      </div>
    </>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <p>© 2026 염우진 · All rights reserved</p>
      <div className="footer-links">
        <a href="mailto:woojin052501@gmail.com" className="footer-link">
          ✉️ woojin052501@gmail.com
        </a>
        <a
          href="https://instagram.com/dev_wj25"
          target="_blank"
          rel="noopener noreferrer"
          className="footer-link"
        >
          📸 @dev_wj25
        </a>
      </div>
    </footer>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Pretendard:wght@400;500;600;700;800;900&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0a0e1a;
    --surface: #111827;
    --surface2: #1a2235;
    --border: rgba(255,255,255,0.08);
    --primary: #6366f1;
    --primary-light: #818cf8;
    --primary-glow: rgba(99,102,241,0.25);
    --accent: #22d3ee;
    --accent-glow: rgba(34,211,238,0.2);
    --text: #f1f5f9;
    --text-muted: #94a3b8;
    --text-dim: #475569;
    --sci: #4ade80;
    --for: #fb923c;
    --int: #a78bfa;
    --success: #22c55e;
    --warning: #f59e0b;
    --danger: #ef4444;
    --radius: 16px;
    --radius-sm: 10px;
    --shadow: 0 4px 24px rgba(0,0,0,0.4);
    --shadow-lg: 0 8px 40px rgba(0,0,0,0.6);
  }

  body, html {
    font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
  }

  button, input, select { font-family: inherit; }

  /* ── HOME ────────────────────────────────────────────────────────────────── */
  .page-home {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 2rem 1rem;
    position: relative;
    overflow: hidden;
  }

  .home-bg-orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.15;
    pointer-events: none;
  }
  .home-orb1 { width: 500px; height: 500px; background: var(--primary); top: -100px; left: -100px; }
  .home-orb2 { width: 400px; height: 400px; background: var(--accent); bottom: -80px; right: -80px; }
  .home-orb3 { width: 300px; height: 300px; background: #a855f7; top: 50%; left: 50%; transform: translate(-50%,-50%); }

  .home-header {
    text-align: center;
    margin-bottom: 3.5rem;
    position: relative;
    z-index: 1;
  }

  .logo-badge {
    display: inline-block;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    color: white;
    font-weight: 800;
    font-size: 0.85rem;
    letter-spacing: 0.1em;
    padding: 0.35rem 1rem;
    border-radius: 100px;
    margin-bottom: 1.2rem;
    box-shadow: 0 0 24px var(--primary-glow);
  }

  .home-title {
    font-size: clamp(2.2rem, 6vw, 3.5rem);
    font-weight: 900;
    background: linear-gradient(135deg, #fff 0%, var(--primary-light) 50%, var(--accent) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    line-height: 1.15;
    margin-bottom: 0.75rem;
  }

  .home-subtitle {
    color: var(--text-muted);
    font-size: 1.1rem;
    font-weight: 500;
  }

  .mode-cards {
    display: flex;
    gap: 1.5rem;
    flex-wrap: wrap;
    justify-content: center;
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 700px;
  }

  .mode-card {
    flex: 1;
    min-width: 260px;
    max-width: 320px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 24px;
    padding: 2.5rem 2rem;
    text-align: left;
    cursor: pointer;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
    box-shadow: var(--shadow);
  }

  .mode-card::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, var(--primary-glow) 0%, transparent 60%);
    opacity: 0;
    transition: opacity 0.3s;
  }
  .mode-card:hover::before { opacity: 1; }
  .mode-card:hover {
    transform: translateY(-6px);
    border-color: var(--primary);
    box-shadow: 0 12px 40px var(--primary-glow);
  }

  .mode-card-alt::before {
    background: linear-gradient(135deg, var(--accent-glow) 0%, transparent 60%);
  }
  .mode-card-alt:hover { border-color: var(--accent); box-shadow: 0 12px 40px var(--accent-glow); }

  .mode-card-icon { font-size: 2.5rem; margin-bottom: 1rem; }
  .mode-card-title { font-size: 1.35rem; font-weight: 800; color: var(--text); margin-bottom: 0.6rem; }
  .mode-card-desc { color: var(--text-muted); font-size: 0.9rem; line-height: 1.6; margin-bottom: 1.5rem; }
  .mode-card-cta { color: var(--primary-light); font-weight: 700; font-size: 0.95rem; }
  .mode-card-alt .mode-card-cta { color: var(--accent); }

  /* ── PAGE WRAP ───────────────────────────────────────────────────────────── */
  .page-wrap {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--bg);
  }

  /* ── TOPNAV ──────────────────────────────────────────────────────────────── */
  .topnav {
    position: sticky;
    top: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem 1.5rem;
    background: rgba(10,14,26,0.85);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border);
  }

  .back-btn {
    background: none;
    border: 1px solid var(--border);
    color: var(--text-muted);
    padding: 0.4rem 1rem;
    border-radius: 100px;
    font-size: 0.85rem;
    cursor: pointer;
    transition: all 0.2s;
  }
  .back-btn:hover { border-color: var(--primary); color: var(--primary-light); }
  .nav-title { font-weight: 700; font-size: 1rem; color: var(--text); }

  /* ── SCHOOL LIST ─────────────────────────────────────────────────────────── */
  .school-list-wrap {
    max-width: 1100px;
    margin: 0 auto;
    padding: 2rem 1.5rem;
    flex: 1;
    width: 100%;
  }

  .section-heading {
    font-size: 1.6rem;
    font-weight: 800;
    color: var(--text);
    margin-bottom: 1.5rem;
  }

  .filter-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-bottom: 1.5rem;
    align-items: center;
  }

  .type-filters { display: flex; gap: 0.5rem; flex-wrap: wrap; }

  .type-btn {
    background: var(--surface2);
    border: 1px solid var(--border);
    color: var(--text-muted);
    padding: 0.4rem 1rem;
    border-radius: 100px;
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }
  .type-btn:hover { border-color: var(--primary); color: var(--primary-light); }
  .type-btn-active {
    background: var(--primary);
    border-color: var(--primary);
    color: white;
  }

  .search-input {
    flex: 1;
    min-width: 200px;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 0.55rem 1rem;
    color: var(--text);
    font-size: 0.9rem;
    transition: border-color 0.2s;
    outline: none;
  }
  .search-input:focus { border-color: var(--primary); }
  .search-input::placeholder { color: var(--text-dim); }

  .school-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 1rem;
  }

  .school-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 1.5rem;
    text-align: left;
    cursor: pointer;
    transition: all 0.25s;
    box-shadow: var(--shadow);
  }
  .school-card:hover {
    border-color: var(--primary);
    transform: translateY(-3px);
    box-shadow: 0 8px 30px var(--primary-glow);
  }

  .type-badge {
    display: inline-block;
    font-size: 0.72rem;
    font-weight: 700;
    padding: 0.2rem 0.65rem;
    border-radius: 100px;
    margin-bottom: 0.6rem;
  }
  .type-badge-sci { background: rgba(74,222,128,0.15); color: var(--sci); }
  .type-badge-for { background: rgba(251,146,60,0.15); color: var(--for); }
  .type-badge-int { background: rgba(167,139,250,0.15); color: var(--int); }

  .school-name { font-weight: 800; font-size: 1rem; color: var(--text); margin-bottom: 0.3rem; }
  .school-loc { font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.2rem; }
  .school-hist { font-size: 0.75rem; color: var(--text-dim); }

  /* ── CALCULATOR WRAP ─────────────────────────────────────────────────────── */
  .calc-wrap {
    max-width: 720px;
    margin: 0 auto;
    padding: 2rem 1.5rem;
    flex: 1;
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .back-btn2 {
    background: none;
    border: none;
    color: var(--primary-light);
    font-weight: 600;
    font-size: 0.9rem;
    cursor: pointer;
    padding: 0;
  }
  .back-btn2:hover { text-decoration: underline; }

  .school-info-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 1.75rem;
    box-shadow: var(--shadow);
  }
  .school-info-name { font-size: 1.6rem; font-weight: 900; color: var(--text); margin: 0.5rem 0; }
  .school-info-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    font-size: 0.82rem;
    color: var(--text-muted);
    margin-bottom: 0.75rem;
  }
  .school-info-desc { color: var(--text-muted); font-size: 0.9rem; line-height: 1.6; }

  /* ── GRADE YEAR ──────────────────────────────────────────────────────────── */
  .grade-year-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
  }
  .grade-year-label { font-weight: 700; color: var(--text-muted); font-size: 0.9rem; }
  .grade-year-btn {
    background: var(--surface2);
    border: 1px solid var(--border);
    color: var(--text-muted);
    padding: 0.45rem 1.1rem;
    border-radius: 100px;
    font-size: 0.875rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }
  .grade-year-btn:hover { border-color: var(--primary); color: var(--primary-light); }
  .grade-year-active { background: var(--primary); border-color: var(--primary); color: white; }

  /* ── GRADE CARD ──────────────────────────────────────────────────────────── */
  .grade-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 1.5rem;
    box-shadow: var(--shadow);
  }
  .grade-card-header { margin-bottom: 1rem; }
  .sem-badge {
    display: inline-block;
    background: linear-gradient(90deg, var(--primary) 0%, var(--accent) 100%);
    color: white;
    font-size: 0.78rem;
    font-weight: 700;
    padding: 0.3rem 0.9rem;
    border-radius: 100px;
  }

  .input-wrap { display: flex; flex-direction: column; gap: 0.35rem; }
  .input-label { font-size: 0.78rem; font-weight: 600; color: var(--text-muted); }

  .score-input {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 0.55rem 0.75rem;
    color: var(--text);
    font-size: 0.95rem;
    text-align: center;
    width: 100%;
    outline: none;
    transition: border-color 0.2s;
  }
  .score-input:focus { border-color: var(--primary); }
  .score-input::placeholder { color: var(--text-dim); }
  .score-input::-webkit-inner-spin-button,
  .score-input::-webkit-outer-spin-button { -webkit-appearance: none; }

  .score-select {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 0.55rem 0.75rem;
    color: var(--text);
    font-size: 0.9rem;
    outline: none;
    cursor: pointer;
    transition: border-color 0.2s;
  }
  .score-select:focus { border-color: var(--primary); }

  /* ── CALC BUTTON ─────────────────────────────────────────────────────────── */
  .calc-btn {
    width: 100%;
    padding: 1.1rem;
    background: linear-gradient(135deg, var(--primary) 0%, #4f46e5 100%);
    color: white;
    font-size: 1.05rem;
    font-weight: 800;
    border: none;
    border-radius: var(--radius);
    cursor: pointer;
    transition: all 0.25s;
    box-shadow: 0 4px 20px var(--primary-glow);
    letter-spacing: 0.02em;
  }
  .calc-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 30px rgba(99,102,241,0.5);
  }

  /* ── RESULT CARD ─────────────────────────────────────────────────────────── */
  .result-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 2rem;
    box-shadow: var(--shadow-lg);
  }
  .result-title { font-size: 1.15rem; font-weight: 800; color: var(--text); margin-bottom: 1.5rem; }
  .result-stats { display: flex; align-items: center; justify-content: center; gap: 2rem; margin-bottom: 1.5rem; }
  .result-stat { text-align: center; }
  .result-stat-label { font-size: 0.82rem; color: var(--text-muted); margin-bottom: 0.3rem; }
  .result-stat-value { font-size: 2.5rem; font-weight: 900; color: var(--primary-light); }
  .result-divider { width: 1px; height: 60px; background: var(--border); }

  .prob-bar-track {
    position: relative;
    height: 12px;
    background: var(--surface2);
    border-radius: 100px;
    overflow: hidden;
    margin-bottom: 0.75rem;
  }
  .prob-bar-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--primary) 0%, var(--accent) 100%);
    border-radius: 100px;
    transition: width 0.8s cubic-bezier(0.4,0,0.2,1);
  }
  .prob-bar-label { display: none; }
  .prob-hint { font-size: 0.88rem; color: var(--text-muted); text-align: center; }

  /* ── ANALYSIS PANEL ──────────────────────────────────────────────────────── */
  .analysis-panel {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 1.75rem;
    box-shadow: var(--shadow);
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }
  .analysis-title { font-size: 1.1rem; font-weight: 800; color: var(--text); }

  .trend-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
    background: var(--surface2);
    border-radius: var(--radius-sm);
    padding: 0.85rem 1rem;
  }
  .trend-icon { font-size: 1.5rem; }
  .trend-label { font-weight: 700; font-size: 0.95rem; color: var(--text); }
  .trend-detail { font-size: 0.82rem; color: var(--text-muted); margin-left: auto; }

  .sw-row { display: flex; gap: 1rem; flex-wrap: wrap; }
  .sw-box { flex: 1; min-width: 140px; background: var(--surface2); border-radius: var(--radius-sm); padding: 1rem; }
  .sw-title { font-size: 0.78rem; font-weight: 700; color: var(--text-muted); margin-bottom: 0.6rem; }
  .sw-chip {
    display: inline-block;
    font-size: 0.82rem;
    font-weight: 700;
    padding: 0.3rem 0.8rem;
    border-radius: 100px;
    margin: 0.2rem 0.2rem 0 0;
  }
  .strength-chip { background: rgba(34,197,94,0.15); color: var(--success); }
  .weakness-chip { background: rgba(239,68,68,0.15); color: var(--danger); }

  .bar-chart { display: flex; flex-direction: column; gap: 0.65rem; }
  .bar-row { display: flex; align-items: center; gap: 0.75rem; }
  .bar-label { width: 36px; font-size: 0.78rem; color: var(--text-muted); text-align: right; flex-shrink: 0; }
  .bar-track { flex: 1; height: 8px; background: var(--surface2); border-radius: 100px; overflow: hidden; }
  .bar-fill { height: 100%; background: linear-gradient(90deg, var(--primary) 0%, var(--accent) 100%); border-radius: 100px; }
  .bar-value { width: 36px; font-size: 0.82rem; font-weight: 700; color: var(--primary-light); flex-shrink: 0; }

  .sem-scores {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    background: var(--surface2);
    border-radius: var(--radius-sm);
    padding: 0.85rem 1rem;
  }
  .sem-score-item { display: flex; flex-direction: column; align-items: center; gap: 0.15rem; flex: 1; min-width: 50px; }
  .sem-score-label { font-size: 0.68rem; color: var(--text-dim); }
  .sem-score-val { font-size: 1rem; font-weight: 800; color: var(--accent); }

  /* ── RECOMMEND ───────────────────────────────────────────────────────────── */
  .rec-wrap {
    max-width: 820px;
    margin: 0 auto;
    padding: 2rem 1.5rem;
    flex: 1;
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }
  .rec-filters {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  .rec-filter-row { display: flex; align-items: flex-start; gap: 1rem; flex-wrap: wrap; }
  .rec-filter-label { font-weight: 700; color: var(--text-muted); font-size: 0.88rem; white-space: nowrap; padding-top: 0.4rem; min-width: 70px; }
  .rec-filter-btns { display: flex; flex-wrap: wrap; gap: 0.5rem; }

  .rec-results { display: flex; flex-direction: column; gap: 1rem; }
  .rec-result-title { font-size: 1.15rem; font-weight: 800; color: var(--text); }

  .rec-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; }
  .rec-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 1.25rem;
    transition: all 0.25s;
    box-shadow: var(--shadow);
  }
  .rec-card:hover { transform: translateY(-3px); }
  .rec-card-안정 { border-color: rgba(34,197,94,0.25); }
  .rec-card-적정 { border-color: rgba(245,158,11,0.25); }
  .rec-card-도전 { border-color: rgba(239,68,68,0.25); }

  .rec-card-top { display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.75rem; }
  .tier-badge {
    font-size: 0.72rem;
    font-weight: 800;
    padding: 0.2rem 0.65rem;
    border-radius: 100px;
  }
  .tier-안정 { background: rgba(34,197,94,0.15); color: var(--success); }
  .tier-적정 { background: rgba(245,158,11,0.15); color: var(--warning); }
  .tier-도전 { background: rgba(239,68,68,0.15); color: var(--danger); }

  .rec-school-name { font-weight: 800; font-size: 0.97rem; color: var(--text); margin-bottom: 0.3rem; }
  .rec-school-loc { font-size: 0.78rem; color: var(--text-muted); margin-bottom: 0.75rem; }
  .rec-score-row { display: flex; justify-content: space-between; align-items: center; }
  .rec-score-label { font-size: 0.78rem; color: var(--text-dim); }
  .rec-score-val { font-weight: 800; font-size: 1rem; color: var(--accent); }

  /* ── FOOTER ──────────────────────────────────────────────────────────────── */
  .site-footer {
    margin-top: auto;
    padding: 2rem 1.5rem;
    border-top: 1px solid var(--border);
    text-align: center;
    color: var(--text-dim);
    font-size: 0.82rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
  }
  .footer-links { display: flex; gap: 1.5rem; flex-wrap: wrap; justify-content: center; }
  .footer-link {
    color: var(--text-muted);
    text-decoration: none;
    font-size: 0.85rem;
    transition: color 0.2s;
  }
  .footer-link:hover { color: var(--primary-light); }

  /* ── RESPONSIVE ──────────────────────────────────────────────────────────── */
  @media (max-width: 600px) {
    .mode-cards { flex-direction: column; }
    .mode-card { max-width: 100%; }
    .result-stats { gap: 1rem; }
    .result-stat-value { font-size: 2rem; }
    .school-grid { grid-template-columns: 1fr; }
    .rec-grid { grid-template-columns: 1fr; }
  }

  .flex-wrap { flex-wrap: wrap; }
`;
