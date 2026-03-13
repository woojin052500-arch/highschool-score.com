import { School, SubjectWeights } from "../data/school";

// 유저가 입력한 성적 타입
export type SubjectScore = {
  korean: number;
  english: number;
  math: number;
  science: number;
  social: number;
  history?: number;
  hanmun?: number;
  arts?: number; // 예고용 예술 점수
};

export type GradeSemesterInput = {
  "1학년 1학기": SubjectScore;
  "1학년 2학기": SubjectScore;
  "2학년 1학기": SubjectScore;
  "2학년 2학기": SubjectScore;
  "3학년 1학기": SubjectScore;
  "3학년 2학기": SubjectScore;
};

/**
 * 특정 학기의 점수를 산출하는 내부 함수
 * 사교과(사회/역사/한문) 중 점수가 있는 것을 선택하는 로직 포함
 */
function semesterScore(
  subj: SubjectScore,
  weights: SubjectWeights
): number {
  const socialScore =
    subj.social !== undefined && subj.social !== 0
      ? subj.social
      : subj.history !== undefined
      ? subj.history
      : subj.hanmun !== undefined
      ? subj.hanmun
      : 0;

  // 기본 과목 점수 합산
  let raw =
    subj.korean * weights.korean +
    subj.math * weights.math +
    subj.english * weights.english +
    subj.science * weights.science +
    socialScore * weights.social;

  // 예고 데이터가 있고 학교 가중치에 arts가 있는 경우 반영
  if (subj.arts && weights.arts) {
    raw += subj.arts * weights.arts;
  }

  // 가중치 총합 계산
  const totalWeight =
    weights.korean +
    weights.math +
    weights.english +
    weights.science +
    weights.social +
    (weights.arts || 0);

  return raw / totalWeight;
}

/**
 * [핵심] 최종 점수 산출 함수
 */
export function calculateScore(
  school: School,
  grades: Partial<GradeSemesterInput>
): number {
  const semOrder: (keyof GradeSemesterInput)[] = [
    "1학년 1학기", "1학년 2학기",
    "2학년 1학기", "2학년 2학기",
    "3학년 1학기", "3학년 2학기"
  ];

  let totalScore = 0;
  let totalWeight = 0;

  semOrder.forEach((sem, idx) => {
    const g = grades[sem];
    if (!g) return;
    
    // 학교별 학기 가중치 적용 (예: 3학년 비중이 높음)
    const w = school.gradeWeights.semesterWeights[idx];
    totalScore += semesterScore(g, school.subjectWeights) * w;
    totalWeight += w;
  });

  if (totalWeight === 0) return 0;
  // 소수점 첫째 자리까지 반올림
  return Math.round((totalScore / totalWeight) * 10) / 10;
}

/**
 * [프리미엄 기능] 합격 확률 산출 로직
 * 학교 유형별 데이터베이스 기반 가중치 적용
 */
export function calculateAcceptanceProbability(
  school: School,
  score: number
): number {
  let base: number;
  
  // 학교 유형별 합격 커트라인 민감도 설정
  if (school.type === "과학고" || school.type === "영재학교") {
    if (score >= 98) base = 95;
    else if (score >= 95) base = 85;
    else if (score >= 90) base = 60;
    else if (score >= 85) base = 30;
    else base = 5;
  } else if (school.type === "외고" || school.type === "국제고") {
    if (score >= 96) base = 90;
    else if (score >= 92) base = 75;
    else if (score >= 88) base = 50;
    else base = 10;
  } else {
    // 자사고 및 특성화고
    if (score >= 95) base = 88;
    else if (score >= 90) base = 70;
    else base = 15;
  }
  
  // 최대 99%로 제한 (입시에 100%는 없으므로)
  return Math.min(base, 99);
}

/**
 * [프리미엄 핵심] 상세 점수 분석 및 동점자 처리 엔진
 */
export type ScoreAnalysis = {
  subjectAverages: Record<string, number>;
  strengths: string[];
  weaknesses: string[];
  trend: "상승" | "안정" | "하락";
  trendDetail: string;
  semesterScores: number[];
  tieBreakerScore: number; // 동점자 발생 시 우선순위 점수
};

export function analyzeScores(
  grades: Partial<GradeSemesterInput>,
  weights: SubjectWeights
): ScoreAnalysis {
  const semOrder: (keyof GradeSemesterInput)[] = [
    "1학년 1학기", "1학년 2학기", "2학년 1학기",
    "2학년 2학기", "3학년 1학기", "3학년 2학기"
  ];

  const subjects = ["korean", "math", "english", "science", "social"] as const;
  const subjectNames: Record<string, string> = {
    korean: "국어", math: "수학", english: "영어", science: "과학", social: "사회"
  };

  const totals: Record<string, number[]> = {
    korean: [], math: [], english: [], science: [], social: []
  };
  const semScores: number[] = [];

  // 데이터 수집
  for (const sem of semOrder) {
    const g = grades[sem];
    if (!g) continue;
    
    const s = semesterScore(g, weights);
    semScores.push(Math.round(s * 10) / 10);

    subjects.forEach((sub) => {
      const v = sub === "social" 
        ? (g.social || g.history || g.hanmun || 0) 
        : (g[sub] as number);
      if (v > 0) totals[sub].push(v);
    });
  }

  // 과목별 평균 계산
  const averages: Record<string, number> = {};
  for (const sub of subjects) {
    const arr = totals[sub];
    averages[subjectNames[sub]] = arr.length
      ? Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10
      : 0;
  }

  // 강점/약점 분석
  const sorted = Object.entries(averages)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);

  const strengths = sorted.slice(0, 2).map(([k]) => k);
  const weaknesses = sorted.slice(-2).reverse().map(([k]) => k);

  // 성적 추세 분석
  let trend: ScoreAnalysis["trend"] = "안정";
  let trendDetail = "전체 학기 성적이 기복 없이 탄탄합니다.";
  
  if (semScores.length >= 2) {
    const first = semScores[0];
    const last = semScores[semScores.length - 1];
    const diff = last - first;
    
    if (diff >= 2) {
      trend = "상승";
      trendDetail = `초기 대비 ${diff.toFixed(1)}점 상승하며 강한 뒷심을 보이고 있습니다.`;
    } else if (diff <= -2) {
      trend = "하락";
      trendDetail = `최근 성적이 ${Math.abs(diff).toFixed(1)}점 하락했습니다. 집중 관리가 필요합니다.`;
    }
  }

  // [프리미엄 로직] 동점자 대비 우선순위 점수 계산
  // 수학/과학 가중치가 높은 학교를 위해 해당 과목의 편차를 합산
  const tieBreakerScore = (averages["수학"] * 0.6) + (averages["과학"] * 0.4);

  return {
    subjectAverages: averages,
    strengths,
    weaknesses,
    trend,
    trendDetail,
    semesterScores: semScores,
    tieBreakerScore
  };
}
