import { School } from "../data/school";

export type SubjectScore = {
  korean: number;
  english: number;
  math: number;
  science: number;
  social: number;
  history?: number;
  hanmun?: number;
};

export type GradeSemesterInput = {
  "1학년 1학기": SubjectScore;
  "1학년 2학기": SubjectScore;
  "2학년 1학기": SubjectScore;
  "2학년 2학기": SubjectScore;
  "3학년 1학기": SubjectScore;
  "3학년 2학기": SubjectScore;
};

function semesterScore(
  subj: SubjectScore,
  weights: School["subjectWeights"]
): number {
  const social =
    subj.social !== undefined && subj.social !== 0
      ? subj.social
      : subj.history !== undefined
      ? subj.history
      : subj.hanmun !== undefined
      ? subj.hanmun
      : 0;

  const raw =
    subj.korean * weights.korean +
    subj.math * weights.math +
    subj.english * weights.english +
    subj.science * weights.science +
    social * weights.social;

  const total =
    weights.korean +
    weights.math +
    weights.english +
    weights.science +
    weights.social;

  return raw / total;
}

export function calculateScore(
  school: School,
  grades: Partial<GradeSemesterInput>
): number {
  const semOrder: (keyof GradeSemesterInput)[] = [
    "1학년 1학기",
    "1학년 2학기",
    "2학년 1학기",
    "2학년 2학기",
    "3학년 1학기",
    "3학년 2학기",
  ];

  let totalScore = 0;
  let totalWeight = 0;

  semOrder.forEach((sem, idx) => {
    const g = grades[sem];
    if (!g) return;
    const w = school.gradeWeights.semesterWeights[idx];
    totalScore += semesterScore(g, school.subjectWeights) * w;
    totalWeight += w;
  });

  if (totalWeight === 0) return 0;
  return Math.round((totalScore / totalWeight) * 10) / 10;
}

export function calculateAcceptanceProbability(
  school: School,
  score: number
): number {
  let base: number;
  if (school.type === "과학고") {
    if (score >= 95) base = 95;
    else if (score >= 90) base = 85;
    else if (score >= 85) base = 70;
    else if (score >= 80) base = 50;
    else if (score >= 75) base = 30;
    else base = 10;
  } else if (school.type === "외고") {
    if (score >= 95) base = 90;
    else if (score >= 90) base = 78;
    else if (score >= 85) base = 62;
    else if (score >= 80) base = 45;
    else if (score >= 75) base = 25;
    else base = 8;
  } else {
    if (score >= 95) base = 88;
    else if (score >= 90) base = 75;
    else if (score >= 85) base = 58;
    else if (score >= 80) base = 40;
    else if (score >= 75) base = 22;
    else base = 7;
  }
  return Math.min(base, 99);
}

export type ScoreAnalysis = {
  subjectAverages: Record<string, number>;
  strengths: string[];
  weaknesses: string[];
  trend: "상승" | "안정" | "하락";
  trendDetail: string;
  semesterScores: number[];
};

export function analyzeScores(
  grades: Partial<GradeSemesterInput>,
  weights: School["subjectWeights"]
): ScoreAnalysis {
  const semOrder: (keyof GradeSemesterInput)[] = [
    "1학년 1학기",
    "1학년 2학기",
    "2학년 1학기",
    "2학년 2학기",
    "3학년 1학기",
    "3학년 2학기",
  ];

  const subjects = ["korean", "math", "english", "science", "social"] as const;
  const subjectNames: Record<string, string> = {
    korean: "국어",
    math: "수학",
    english: "영어",
    science: "과학",
    social: "사회",
  };

  const totals: Record<string, number[]> = {
    korean: [],
    math: [],
    english: [],
    science: [],
    social: [],
  };
  const semScores: number[] = [];

  for (const sem of semOrder) {
    const g = grades[sem];
    if (!g) continue;
    const s = semesterScore(g, weights);
    semScores.push(Math.round(s * 10) / 10);
    subjects.forEach((sub) => {
      const v =
        sub === "social"
          ? g.social || g.history || g.hanmun || 0
          : (g[sub] as number);
      if (v > 0) totals[sub].push(v);
    });
  }

  const averages: Record<string, number> = {};
  for (const sub of subjects) {
    const arr = totals[sub];
    averages[subjectNames[sub]] = arr.length
      ? Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10
      : 0;
  }

  const sorted = Object.entries(averages)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);

  const strengths = sorted.slice(0, 2).map(([k]) => k);
  const weaknesses = sorted
    .slice(-2)
    .reverse()
    .map(([k]) => k);

  let trend: ScoreAnalysis["trend"] = "안정";
  let trendDetail = "성적이 전반적으로 안정적입니다.";
  if (semScores.length >= 2) {
    const first = semScores[0];
    const last = semScores[semScores.length - 1];
    const diff = last - first;
    if (diff >= 3) {
      trend = "상승";
      trendDetail = `${first}점 → ${last}점 (${diff.toFixed(1)}점 상승)`;
    } else if (diff <= -3) {
      trend = "하락";
      trendDetail = `${first}점 → ${last}점 (${Math.abs(diff).toFixed(1)}점 하락)`;
    } else {
      trendDetail = `${first}점 → ${last}점 (±${Math.abs(diff).toFixed(1)}점 안정)`;
    }
  }

  return {
    subjectAverages: averages,
    strengths,
    weaknesses,
    trend,
    trendDetail,
    semesterScores: semScores,
  };
}
