export type SubjectWeights = {
  korean: number
  math: number
  english: number
  science: number
  social: number
}

export type GradeWeights = {
  semesterWeights: number[] // 6학기 가중치
}

export type School = {
  id: string
  name: string
  type: '과학고' | '외고'
  subjectWeights: SubjectWeights
  gradeWeights: GradeWeights
}

export const schools: School[] = [
  // ===== 과학고 =====
  {
    id: 'seoul-science',
    name: '서울과학고',
    type: '과학고',
    subjectWeights: { korean: 1, math: 2.5, english: 1, science: 2.5, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: 'gyeonggi-science',
    name: '경기과학고',
    type: '과학고',
    subjectWeights: { korean: 1, math: 2, english: 1, science: 2.5, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: 'daejeon-science',
    name: '대전과학고',
    type: '과학고',
    subjectWeights: { korean: 1, math: 2, english: 1, science: 2, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: 'daegu-science',
    name: '대구과학고',
    type: '과학고',
    subjectWeights: { korean: 1, math: 2, english: 1, science: 2, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: 'gwangju-science',
    name: '광주과학고',
    type: '과학고',
    subjectWeights: { korean: 1, math: 2, english: 1, science: 2.2, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: 'busan-science',
    name: '부산과학고',
    type: '과학고',
    subjectWeights: { korean: 1, math: 2, english: 1, science: 2.3, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },

  // ===== 외국어고 =====
  {
    id: 'seoul-foreign',
    name: '서울외국어고',
    type: '외고',
    subjectWeights: { korean: 1.5, math: 1, english: 2.5, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: 'busan-foreign',
    name: '부산외국어고',
    type: '외고',
    subjectWeights: { korean: 1.5, math: 1, english: 2.2, science: 0.5, social: 1.2 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: 'daewon-foreign',
    name: '대원외국어고',
    type: '외고',
    subjectWeights: { korean: 1.4, math: 1, english: 2.6, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: 'hanyoung-foreign',
    name: '한영외국어고',
    type: '외고',
    subjectWeights: { korean: 1.4, math: 1, english: 2.4, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: 'ilsan-foreign',
    name: '고양외국어고',
    type: '외고',
    subjectWeights: { korean: 1.4, math: 1, english: 2.3, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: 'sungnam-foreign',
    name: '성남외국어고',
    type: '외고',
    subjectWeights: { korean: 1.5, math: 1, english: 2.2, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
]
