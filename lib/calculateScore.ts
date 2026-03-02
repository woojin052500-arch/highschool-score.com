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

export type ScoreAnalysis = {
  strongSubjects: string[];
  weakSubjects: string[];
  overallAvg: number;
  subjectAvgs: Record<string, number>;
  trend: "improving" | "stable" | "declining" | "insufficient";
  trendDetail: string;
};

export type RecommendResult = {
  school: School;
  score: number;
  probability: number;
  match: "excellent" | "good" | "reach";
};

export function calculateScore(
  school: School,
  grades: Partial<GradeSemesterInput>
): number {
  const { subjectWeights, gradeWeights } = school;
  const semKeys: (keyof GradeSemesterInput)[] = [
    "1학년 1학기","1학년 2학기",
    "2학년 1학기","2학년 2학기",
    "3학년 1학기","3학년 2학기",
  ];

  let totalScore = 0;
  let totalWeight = 0;

  semKeys.forEach((sem, idx) => {
    const d = grades[sem];
    if (!d) return;
    const w = gradeWeights.semesterWeights[idx];
    const optScore =
      d.history !== undefined ? d.history :
      d.hanmun  !== undefined ? d.hanmun  :
      (d.social ?? 0);

    const raw =
      d.korean  * subjectWeights.korean  +
      d.math    * subjectWeights.math    +
      d.english * subjectWeights.english +
      d.science * subjectWeights.science +
      optScore  * subjectWeights.social;

    const maxP = 100 * (
      subjectWeights.korean + subjectWeights.math +
      subjectWeights.english + subjectWeights.science +
      subjectWeights.social
    );

    totalScore  += (raw / maxP) * 100 * w;
    totalWeight += w;
  });

  if (totalWeight === 0) return 0;
  return Math.round((totalScore / totalWeight) * 10) / 10;
}

export function calculateAcceptanceProbability(
  school: School,
  score: number
): number {
  const diff = score - school.avgCutoff;
  const p = 1 / (1 + Math.exp(-diff * 0.3));
  return Math.round(p * 100);
}

export function analyzeScores(
  grades: Partial<GradeSemesterInput>
): ScoreAnalysis {
  const nameMap: Record<string, string> = {
    korean: "국어", english: "영어", math: "수학", science: "과학", social: "사회",
  };
  const subjects = ["korean","english","math","science","social"] as const;
  const totals: Record<string, { sum: number; cnt: number }> = {};
  subjects.forEach((s) => { totals[s] = { sum: 0, cnt: 0 }; });

  const semKeys: (keyof GradeSemesterInput)[] = [
    "1학년 1학기","1학년 2학기",
    "2학년 1학기","2학년 2학기",
    "3학년 1학기","3학년 2학기",
  ];

  const semAvgs: number[] = [];

  semKeys.forEach((sem) => {
    const d = grades[sem];
    if (!d) return;
    let st = 0; let sc = 0;
    subjects.forEach((s) => {
      const v = d[s];
      if (v !== undefined && v > 0) {
        totals[s].sum += v;
        totals[s].cnt++;
        st += v; sc++;
      }
    });
    if (sc > 0) semAvgs.push(st / sc);
  });

  const subjectAvgs: Record<string, number> = {};
  subjects.forEach((s) => {
    const t = totals[s];
    subjectAvgs[nameMap[s]] = t.cnt > 0 ? Math.round(t.sum / t.cnt) : 0;
  });

  const vals = Object.values(subjectAvgs).filter((v) => v > 0);
  const overallAvg = vals.length > 0
    ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;

  const sorted = Object.entries(subjectAvgs)
    .filter(([, v]) => v > 0)
    .sort(([, a], [, b]) => b - a);

  const strongSubjects = sorted.slice(0, 2).map(([n]) => n);
  const weakSubjects   = sorted.slice(-2).map(([n]) => n);

  let trend: ScoreAnalysis["trend"] = "insufficient";
  let trendDetail = "데이터가 충분하지 않습니다.";

  if (semAvgs.length >= 3) {
    const early  = semAvgs.slice(0, 2).reduce((a, b) => a + b, 0) / 2;
    const recent = semAvgs.slice(-2).reduce((a, b) => a + b, 0) / 2;
    const diff   = recent - early;
    if (diff > 3) {
      trend = "improving";
      trendDetail = `최근 성적이 초기 대비 평균 ${Math.abs(diff).toFixed(1)}점 향상되었습니다. 꾸준한 노력이 결과로 나타나고 있어요!`;
    } else if (diff < -3) {
      trend = "declining";
      trendDetail = `최근 성적이 초기 대비 평균 ${Math.abs(diff).toFixed(1)}점 하락했습니다. 집중 관리가 필요합니다.`;
    } else {
      trend = "stable";
      trendDetail = `성적이 안정적으로 유지되고 있습니다. (변동: ${diff > 0 ? "+" : ""}${diff.toFixed(1)}점)`;
    }
  }

  return { strongSubjects, weakSubjects, overallAvg, subjectAvgs, trend, trendDetail };
}

export function recommendSchools(
  allSchools: School[],
  grades: Partial<GradeSemesterInput>,
  region: string
): RecommendResult[] {
  return allSchools
    .map((s) => {
      const score = calculateScore(s, grades);
      const baseProbability = calculateAcceptanceProbability(s, score);
      const regionBonus = (s.region === region || region === "전국") ? 5 : 0;
      const probability = Math.min(baseProbability + regionBonus, 99);
      const match: RecommendResult["match"] =
        probability >= 70 ? "excellent" :
        probability >= 40 ? "good" : "reach";
      return { school: s, score, probability, match };
    })
    .filter((r) => r.probability > 10)
    .sort((a, b) => b.probability - a.probability)
    .slice(0, 6);
}
