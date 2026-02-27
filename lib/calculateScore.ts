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
  '3학년 2학기'?: SubjectScore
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
  'goyang-foreign': 90,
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
    if (!sem) return

    let subSum = 0
    let subW = 0

    const coreSubjects: (keyof SubjectScore)[] = ['korean', 'math', 'english', 'science']
    for (const subj of coreSubjects) {
      const score = sem[subj]
      if (score === undefined || score === 0) continue
      subSum += (score as number) * subjectWeights[subj as keyof typeof subjectWeights]
      subW += subjectWeights[subj as keyof typeof subjectWeights]
    }

    // social / history / hanmun 중 입력된 것만 사용 (중복 방지)
    const optionalGroup: (keyof SubjectScore)[] = ['social', 'history', 'hanmun']
    let optionalAdded = false
    for (const subj of optionalGroup) {
      const score = sem[subj]
      if (score !== undefined && score > 0) {
        subSum += (score as number) * subjectWeights.social
        subW += subjectWeights.social
        optionalAdded = true
        break // 학기당 선택과목 하나만 반영
      }
    }

    if (subW === 0) return

    const avg = subSum / subW
    const semWeight = gradeWeights.semesterWeights[i]
    total += avg * semWeight
    totalWeight += semWeight
  })

  if (totalWeight === 0) return 0

  const normalized = total / totalWeight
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