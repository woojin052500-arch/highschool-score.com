import { School } from '../data/school'

export type SubjectScore = {
  korean: number
  math: number
  english: number
  science: number
  social: number
}

/** 1학년 1학기 ~ 3학년 2학기 입력 */
export type GradeSemesterInput = {
  '1학년 1학기': SubjectScore
  '1학년 2학기': SubjectScore
  '2학년 1학기': SubjectScore
  '2학년 2학기': SubjectScore
  '3학년 1학기': SubjectScore
  '3학년 2학기': SubjectScore
}

/** 실제 학교별 합격컷라인 */
export const schoolCutlines: Record<string, number> = {
  'seoul-science': 98,
  'gyeonggi-science': 97,
  'daejeon-science': 96,
  'daegu-science': 95,
  'gwangju-science': 95,
  'busan-science': 94,
  'seoul-foreign': 93,
  'busan-foreign': 92,
  'daewon-foreign': 92,
  'hanyoung-foreign': 91,
  'ilsan-foreign': 90,
  'sungnam-foreign': 89,
}

/** 내신 점수 계산 */
export function calculateScore(
  school: School,
  grades: GradeSemesterInput
): number {
  const { subjectWeights, gradeWeights } = school
  const sems = [
    grades['1학년 1학기'],
    grades['1학년 2학기'],
    grades['2학년 1학기'],
    grades['2학년 2학기'],
    grades['3학년 1학기'],
    grades['3학년 2학기'],
  ]

  let total = 0
  sems.forEach((sem, i) => {
    let subSum = 0
    let subW = 0
    for (const subj in sem) {
      const key = subj as keyof SubjectScore
      subSum += sem[key] * subjectWeights[key]
      subW += subjectWeights[key]
    }
    const avg = subSum / subW
    total += avg * gradeWeights.semesterWeights[i]
  })

  return Math.round(total * 100) / 100
}

/** 점수 → 합격 확률 */
export function calculateAcceptanceProbability(
  school: School,
  score: number
): number {
  const cutline = schoolCutlines[school.id] ?? 95
  const diff = score - cutline

  if (diff >= 5) return 99
  if (diff >= 3) return 90
  if (diff >= 1) return 75
  if (diff >= -1) return 50
  if (diff >= -3) return 30
  return 10
}
