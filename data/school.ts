export type SubjectWeights = {
  korean: number;
  math: number;
  english: number;
  science: number;
  social: number;
};

export type GradeWeights = {
  semesterWeights: number[];
};

export type School = {
  id: string;
  name: string;
  type: "과학고" | "외고" | "국제고";
  location: string;
  region: string;
  studentCount: string;
  history: string;
  description: string;
  subjectWeights: SubjectWeights;
  gradeWeights: GradeWeights;
};

export const schools: School[] = [
  // ── 과학고 ────────────────────────────────────────────────────────────────
  {
    id: "seoul-science",
    name: "서울과학고등학교",
    type: "과학고",
    location: "서울특별시 종로구 혜화동",
    region: "서울",
    studentCount: "약 360명",
    history: "1983년 개교 (국내 최초 과학고)",
    description:
      "대한민국 과학영재교육의 발상지로, 최고의 연구 중심 교육 과정을 운영합니다. 2009년 영재학교로 전환되었습니다.",
    subjectWeights: { korean: 1, math: 2.5, english: 1, science: 2.5, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "gyeonggi-science",
    name: "경기과학고등학교",
    type: "과학고",
    location: "경기도 수원시 장안구",
    region: "경기",
    studentCount: "약 370명",
    history: "1983년 개교 (영재학교)",
    description:
      "연구 중심의 교육과 자유로운 학문적 분위기로 유명한 세계적 영재학교입니다.",
    subjectWeights: { korean: 1, math: 2.5, english: 1, science: 2.5, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "daejeon-science",
    name: "대전과학고등학교",
    type: "과학고",
    location: "대전광역시 유성구 궁동",
    region: "대전",
    studentCount: "약 270명",
    history: "1984년 개교",
    description:
      "대덕연구단지와의 긴밀한 인프라를 활용한 전문 과학 교육이 강점인 학교입니다.",
    subjectWeights: { korean: 1, math: 2, english: 1, science: 2, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "daegu-science",
    name: "대구과학고등학교",
    type: "과학고",
    location: "대구광역시 수성구 황금동",
    region: "대구",
    studentCount: "약 282명",
    history: "1988년 개교 (영재학교 전환)",
    description:
      "영남권 최고의 과학 교육 기관으로, 광범위한 과학 인재 네트워크를 보유합니다.",
    subjectWeights: { korean: 1, math: 2.2, english: 1, science: 2.2, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "gwangju-science",
    name: "광주과학고등학교",
    type: "과학고",
    location: "광주광역시 북구 첨단과기로",
    region: "광주",
    studentCount: "약 290명",
    history: "1984년 개교 (영재학교)",
    description:
      "인공지능 및 첨단 기술 중심의 융합 인재 양성을 목표로 하는 호남권 과학영재 교육의 거점입니다.",
    subjectWeights: { korean: 1, math: 2.2, english: 1, science: 2.2, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "sejong-science",
    name: "세종과학고등학교",
    type: "과학고",
    location: "서울특별시 구로구 경인로",
    region: "서울",
    studentCount: "약 360명",
    history: "1989년 개교",
    description:
      "서울 서남권 대표 과학고로, 수학·과학 심화 연구 활동이 활발합니다.",
    subjectWeights: { korean: 1, math: 2.2, english: 1, science: 2.3, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "hansung-science",
    name: "한성과학고등학교",
    type: "과학고",
    location: "서울특별시 성북구 화랑로",
    region: "서울",
    studentCount: "약 330명",
    history: "1992년 개교",
    description:
      "기초과학 중심 교육과 연구 활동을 강조하는 서울권 명문 과학고입니다.",
    subjectWeights: { korean: 1, math: 2.1, english: 1, science: 2.2, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "busan-science",
    name: "부산과학고등학교",
    type: "과학고",
    location: "부산광역시 금정구 금샘로",
    region: "부산",
    studentCount: "약 300명",
    history: "1985년 개교",
    description:
      "해양 및 기초과학 연구에 특화된 실천 중심의 과학고등학교입니다.",
    subjectWeights: { korean: 1, math: 2.3, english: 1, science: 2.3, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "incheon-haneul",
    name: "인천하늘고등학교",
    type: "과학고",
    location: "인천광역시 중구 공항로",
    region: "인천",
    studentCount: "약 300명",
    history: "2010년 개교",
    description:
      "창의적 과학 인재 양성을 목표로 하는 인천 대표 과학고등학교입니다.",
    subjectWeights: { korean: 1, math: 2.3, english: 1, science: 2.5, social: 0.7 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  // ── 외고 ─────────────────────────────────────────────────────────────────
  {
    id: "daewon-foreign",
    name: "대원외국어고등학교",
    type: "외고",
    location: "서울특별시 광진구 능동로",
    region: "서울",
    studentCount: "약 750명",
    history: "1984년 설립",
    description:
      "명실상부 국내 최고의 진학 실적과 언어 교육 체계를 자랑하는 외고입니다.",
    subjectWeights: { korean: 1.4, math: 1, english: 2.6, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "hanyoung-foreign",
    name: "한영외국어고등학교",
    type: "외고",
    location: "서울특별시 강동구 올림픽로",
    region: "서울",
    studentCount: "약 730명",
    history: "1990년 개교",
    description:
      "심화된 전공 언어 수업과 국제적 안목을 키워주는 커리큘럼이 특징입니다.",
    subjectWeights: { korean: 1.4, math: 1, english: 2.4, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "seoul-foreign",
    name: "서울외국어고등학교",
    type: "외고",
    location: "서울특별시 노원구 노원로",
    region: "서울",
    studentCount: "약 700명",
    history: "1994년 설립",
    description:
      "글로벌 인문 소양과 외국어 구사 능력을 겸비한 인재를 배출합니다.",
    subjectWeights: { korean: 1.5, math: 1, english: 2.5, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "myeongduk-foreign",
    name: "명덕외국어고등학교",
    type: "외고",
    location: "서울특별시 강서구 화곡로",
    region: "서울",
    studentCount: "약 660명",
    history: "1988년 설립",
    description:
      "서울 서남권 대표 외고로, 영어·일어·중어·불어·독어·스페인어 등 다양한 전공어를 운영합니다.",
    subjectWeights: { korean: 1.5, math: 1, english: 2.4, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "goyang-foreign",
    name: "고양외국어고등학교",
    type: "외고",
    location: "경기도 고양시 덕양구 화중로",
    region: "경기",
    studentCount: "약 780명",
    history: "2002년 개교",
    description:
      "창의적 인문학적 사고를 바탕으로 미래 사회의 리더를 양성하는 공립 외고입니다.",
    subjectWeights: { korean: 1.4, math: 1, english: 2.3, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "sungnam-foreign",
    name: "성남외국어고등학교",
    type: "외고",
    location: "경기도 성남시 수정구 수정로",
    region: "경기",
    studentCount: "약 600명",
    history: "2006년 개교",
    description:
      "최신 시설과 맞춤형 입시 지도로 명성이 높은 공립 외고입니다.",
    subjectWeights: { korean: 1.5, math: 1, english: 2.2, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "suwon-foreign",
    name: "수원외국어고등학교",
    type: "외고",
    location: "경기도 수원시 팔달구 권광로",
    region: "경기",
    studentCount: "약 650명",
    history: "2001년 개교",
    description:
      "경기 남부권 대표 외고로, 영어·일어·중어·불어·독어 등 다양한 전공어를 운영합니다.",
    subjectWeights: { korean: 1.5, math: 1, english: 2.3, science: 0.6, social: 1 },
    gradeWeights: { semesterWeights: [0.1, 0.15, 0.2, 0.2, 0.2, 0.15] },
  },
  {
    id: "gwacheon-foreign",
    name: "과천외국어고등학교",
    type: "외고",
    location: "경기도 과천시 희망길",
    region: "경기",
    studentCount: "약 690명",
    history: "1990년 개교",
    description:
      "경기 남부권 대표 사립 외고로, 영어·일어·중어·불어·독어 5개 전공어 과정을 운영합니다.",
    subjectWeights: { korean: 1.4, math: 1, english: 2.4, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "busan-foreign",
    name: "부산외국어고등학교",
    type: "외고",
    location: "부산광역시 연제구 고분로",
    region: "부산",
    studentCount: "약 720명",
    history: "1985년 설립",
    description:
      "글로벌 비즈니스와 국제 감각을 갖춘 인재 양성에 특화되어 있는 부산 대표 외고입니다.",
    subjectWeights: { korean: 1.5, math: 1, english: 2.2, science: 0.5, social: 1.2 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "jeonbuk-foreign",
    name: "전북외국어고등학교",
    type: "외고",
    location: "전북특별자치도 군산시 해망로",
    region: "전북",
    studentCount: "약 455명",
    history: "2005년 개교",
    description:
      "전북특별자치도 유일의 외국어고등학교로, 영어·일어·중어 전공어 심화 교육을 운영합니다.",
    subjectWeights: { korean: 1.5, math: 1, english: 2.2, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  // ── 국제고 ───────────────────────────────────────────────────────────────
  {
    id: "seoul-global",
    name: "서울국제고등학교",
    type: "국제고",
    location: "서울특별시 종로구 성균관로",
    region: "서울",
    studentCount: "약 426명",
    history: "2008년 개교",
    description:
      "서울 유일의 공립 국제고로, 전국 단위 학생을 선발하며 전원 기숙사 생활을 합니다.",
    subjectWeights: { korean: 1.2, math: 1, english: 2.5, science: 0.8, social: 1.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "busan-global",
    name: "부산국제고등학교",
    type: "국제고",
    location: "부산광역시 부산진구 백양관문로",
    region: "부산",
    studentCount: "약 482명",
    history: "1998년 개교 (국내 최초 국제고)",
    description:
      "국내 최초의 국제고등학교로, 글로벌 역량과 국제적 소양을 갖춘 인재 양성에 특화되어 있습니다.",
    subjectWeights: { korean: 1.2, math: 1, english: 2.5, science: 0.8, social: 1.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "cheongshim-global",
    name: "청심국제고등학교",
    type: "국제고",
    location: "경기도 가평군 설악면",
    region: "경기",
    studentCount: "약 500명",
    history: "2006년 개교",
    description:
      "국제 표준 교육과정과 기숙사 생활 중심의 교육을 제공하는 명문 사립 국제고입니다.",
    subjectWeights: { korean: 1.2, math: 1.2, english: 2.5, science: 0.8, social: 1.3 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "incheon-global",
    name: "인천국제고등학교",
    type: "국제고",
    location: "인천광역시 연수구 인천신항대로",
    region: "인천",
    studentCount: "약 400명",
    history: "2009년 개교",
    description:
      "인천경제자유구역 내 위치한 공립 국제고로, 국제 감각과 외국어 능력을 갖춘 인재를 양성합니다.",
    subjectWeights: { korean: 1.2, math: 1, english: 2.5, science: 0.8, social: 1.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
];
