import { School } from '../data/school'

export type SubjectScore = {
  korean: number
  math: number
  english: number
  science: number
  social: number
  history?: number
  hanmun?: number
}

export type GradeSemesterInput = {
  '1학년 1학기': SubjectScore
  '1학년 2학기': SubjectScore
  '2학년 1학기': SubjectScore
  '2학년 2학기': SubjectScore
  '3학년 1학기': SubjectScore
  '3학년 2학기'?: SubjectScore  // ← optional로 변경
}

export const schoolCutlines: Record<string, number> = {
  'seoul-science': 98,
  'gyeonggi-science': 97,
  'daejeon-science': 96,
  'daegu-science': 95,
  'gwangju-science': 95,
  'busan-science': 94,
  'incheon-haneul': 93,
  'sejong-science': 93,
  'hansung-science': 92,
  'seoul-foreign': 93,
  'busan-foreign': 92,
  'daewon-foreign': 92,
  'hanyoung-foreign': 91,
  'goyang-foreign': 90,       // ← 누락됐던 학교들 추가
  'sungnam-foreign': 89,
  'suwon-fl': 88,
  'incheon-semiconductor': 88,
  'chungbuk-semiconductor': 87,
  'gyeonggi-semiconductor': 87,
  'daejeon-semiconductor': 86,
  'busan-semiconductor': 86,
}

export function calculateScore(
  school: School,
  grades: Partial<GradeSemesterInput>
): number {
  const { subjectWeights, gradeWeights } = school

  const semKeys: (keyof GradeSemesterInput)[] = [
    '1학년 1학기',
    '1학년 2학기',
    '2학년 1학기',
    '2학년 2학기',
    '3학년 1학기',
    '3학년 2학기',
  ]

  let total = 0
  let totalWeight = 0

  semKeys.forEach((key, i) => {
    const sem = grades[key]
    if (!sem) return  // ← 3학년 2학기 없으면 완전히 스킵

    let subSum = 0
    let subW = 0

    // 핵심 과목
    const coreSubjects: (keyof SubjectScore)[] = ['korean', 'math', 'english', 'science', 'social']
    for (const subj of coreSubjects) {
      const score = sem[subj]
      if (score === undefined) continue
      subSum += score * subjectWeights[subj]
      subW += subjectWeights[subj]
    }

    // 선택과목 (사회와 동일한 가중치 적용)
    const optionalSubjects: (keyof SubjectScore)[] = ['history', 'hanmun']
    for (const subj of optionalSubjects) {
      const score = sem[subj]
      if (score === undefined || score === 0) continue
      const w = subjectWeights['social']  // 선택과목은 사회 가중치로 대체
      subSum += score * w
      subW += w
    }

    if (subW === 0) return

    const avg = subSum / subW
    const semWeight = gradeWeights.semesterWeights[i]
    total += avg * semWeight
    totalWeight += semWeight
  })

  // 사용된 학기 가중치 합으로 정규화 (3학년 2학기 빠진 경우 보정)
  if (totalWeight === 0) return 0
  const normalized = (total / totalWeight) * 1  // 100점 기준 유지
  return Math.round(normalized * 100) / 100
}

export function calculateAcceptanceProbability(
  school: School,
  score: number
): number {
  const cutline = schoolCutlines[school.id] ?? 90
  const diff = score - cutline

  if (diff >= 5) return 99
  if (diff >= 3) return 90
  if (diff >= 1) return 75
  if (diff >= -1) return 50
  if (diff >= -3) return 30
  return 10
}