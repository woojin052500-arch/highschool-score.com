export type SubjectWeights = {
  korean: number;
  math: number;
  english: number;
  science: number;
  social: number;
  arts?: number;
};

export type GradeWeights = {
  semesterWeights: number[];
};

export type SchoolType =
  | "영재학교"
  | "과학고"
  | "외고"
  | "국제고"
  | "자사고(전국)"
  | "자사고(지역)"
  | "특성화고"
  | "마이스터고"
  | "예술고";

export type School = {
  id: string;
  name: string;
  type: SchoolType;
  location: string;
  region: string;
  studentCount: string;
  history: string;
  description: string;
  subjectWeights: SubjectWeights;
  gradeWeights: GradeWeights;
};

export const schools: School[] = [

  // ══════════════════════════════════════════════════════════════════
  // 영재학교 (전국 8개교)
  // ══════════════════════════════════════════════════════════════════
  {
    id: "seoul-science",
    name: "서울과학고등학교",
    type: "영재학교",
    location: "서울특별시 종로구 혜화로 63",
    region: "서울",
    studentCount: "약 380명",
    history: "1983년 개교, 2009년 영재학교 전환",
    description:
      "국내 최초 과학고에서 출발한 영재학교. 서울대·카이스트 진학률이 높으며, 수능 최고득점자를 다수 배출한 최상위 영재학교입니다.",
    subjectWeights: { korean: 1, math: 3, english: 1, science: 3, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "gyeonggi-science",
    name: "경기과학고등학교",
    type: "영재학교",
    location: "경기도 수원시 장안구 수일로 135",
    region: "경기",
    studentCount: "약 390명",
    history: "1983년 개교, 2010년 영재학교 전환",
    description:
      "영재학교 중 KAIST 진학자 2위(약 49명/년)를 기록하는 수도권 최고 이공계 영재학교입니다. 자유로운 연구 분위기로 유명합니다.",
    subjectWeights: { korean: 1, math: 3, english: 1, science: 3, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "ksa",
    name: "한국과학영재학교",
    type: "영재학교",
    location: "부산광역시 부산진구 당감동 산18-1",
    region: "부산",
    studentCount: "약 420명",
    history: "2003년 개교 (KAIST 부설, 국내 최초 과학영재학교)",
    description:
      "KAIST 부설 국립 과학영재학교(KSA). 영재학교 중 KAIST 진학률 1위(약 62명/년, 47%)로 이공계 영재 교육의 최고 기관입니다.",
    subjectWeights: { korean: 1, math: 3, english: 1, science: 3, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "daejeon-science-gifted",
    name: "대전과학고등학교",
    type: "영재학교",
    location: "대전광역시 유성구 대덕대로 1227",
    region: "대전",
    studentCount: "약 270명",
    history: "1984년 개교, 2014년 영재학교 전환",
    description:
      "대덕연구단지와 인접한 영재학교. KAIST·포스텍 진학률이 높으며 과학 연구 인프라를 적극 활용합니다.",
    subjectWeights: { korean: 1, math: 2.8, english: 1, science: 2.8, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "daegu-science-gifted",
    name: "대구과학고등학교",
    type: "영재학교",
    location: "대구광역시 수성구 황금동 314",
    region: "대구",
    studentCount: "약 282명",
    history: "1988년 개교, 2011년 영재학교 전환",
    description:
      "영남권 최고 과학영재학교로, DGIST와 협력하는 연구 중심 교육을 제공합니다.",
    subjectWeights: { korean: 1, math: 2.8, english: 1, science: 2.8, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "gwangju-science-gifted",
    name: "광주과학고등학교",
    type: "영재학교",
    location: "광주광역시 북구 첨단과기로 123",
    region: "광주",
    studentCount: "약 290명",
    history: "1984년 개교, 2014년 영재학교 전환",
    description:
      "GIST(광주과학기술원)와 연계한 호남권 최고 과학영재학교. AI·첨단기술 융합 교육이 강점입니다.",
    subjectWeights: { korean: 1, math: 2.8, english: 1, science: 2.8, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "sejong-gifted",
    name: "세종과학예술영재학교",
    type: "영재학교",
    location: "세종특별자치시 아름동 달빛1로 265",
    region: "세종",
    studentCount: "약 261명",
    history: "2015년 개교 (국내 최초 과학예술 융합 영재학교)",
    description:
      "수학·과학과 인문·예술을 융합하는 국내 최초 과학예술영재학교(SASA). 경쟁률이 전국 영재학교 중 최상위권입니다.",
    subjectWeights: { korean: 1.2, math: 2.5, english: 1.2, science: 2.5, social: 0.8 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "incheon-gifted",
    name: "인천과학예술영재학교",
    type: "영재학교",
    location: "인천광역시 연수구 아카데미로 192",
    region: "인천",
    studentCount: "약 237명",
    history: "2016년 개교",
    description:
      "세종과학예술영재학교와 함께 과학예술 융합 교육을 제공하는 영재학교. 1차 전형이 까다롭기로 유명합니다.",
    subjectWeights: { korean: 1.2, math: 2.5, english: 1.2, science: 2.5, social: 0.8 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },

  // ══════════════════════════════════════════════════════════════════
  // 과학고
  // ══════════════════════════════════════════════════════════════════
  {
    id: "sejong-science",
    name: "세종과학고등학교",
    type: "과학고",
    location: "서울특별시 구로구 오리로21길 79",
    region: "서울",
    studentCount: "약 360명",
    history: "2008년 개교 (공립)",
    description:
      "서울 서남권 대표 과학고. KAIST 진학자 수 전국 4위(약 35명/년)를 기록하며 수학·과학 심화 R&E 활동이 활발합니다.",
    subjectWeights: { korean: 1, math: 2.2, english: 1, science: 2.3, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "hansung-science",
    name: "한성과학고등학교",
    type: "과학고",
    location: "서울특별시 서대문구 통일로 279-79",
    region: "서울",
    studentCount: "약 378명",
    history: "1992년 개교 (공립)",
    description:
      "서울 서대문구 인왕산 자락 기숙형 과학고. KAIST 진학자 수 전국 3위(약 39명/년)를 기록하는 서울권 명문 과학고입니다.",
    subjectWeights: { korean: 1, math: 2.1, english: 1, science: 2.2, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "busan-science",
    name: "부산과학고등학교",
    type: "과학고",
    location: "부산광역시 강서구 과학산단1로 60",
    region: "부산",
    studentCount: "약 300명",
    history: "1985년 개교 (공립)",
    description:
      "KAIST 진학자 수 전국 5위(약 32명/년)를 기록하는 부산 대표 과학고. 해양과학과 기초과학 연구가 강점입니다.",
    subjectWeights: { korean: 1, math: 2.3, english: 1, science: 2.3, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "gyeonggi-north-science",
    name: "경기북과학고등학교",
    type: "과학고",
    location: "경기도 의정부시 녹양로 38번길 28",
    region: "경기",
    studentCount: "약 240명",
    history: "1995년 개교 (공립)",
    description:
      "KAIST 진학자 수 전국 2위(약 49명/년)를 기록하는 경기북부 대표 과학고. 수도권 과학고 중 손꼽히는 이공계 실적을 보유합니다.",
    subjectWeights: { korean: 1, math: 2.3, english: 1, science: 2.3, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "incheon-science",
    name: "인천과학고등학교",
    type: "과학고",
    location: "인천광역시 남동구 논현고잔로 272",
    region: "인천",
    studentCount: "약 240명",
    history: "1984년 개교 (공립)",
    description:
      "인천 지역 대표 과학고. 수학·과학 심화 교육과 R&E 연구 활동을 통해 이공계 인재를 양성합니다.",
    subjectWeights: { korean: 1, math: 2.2, english: 1, science: 2.2, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },

  // ══════════════════════════════════════════════════════════════════
  // 외고
  // ══════════════════════════════════════════════════════════════════
  {
    id: "daewon-foreign",
    name: "대원외국어고등학교",
    type: "외고",
    location: "서울특별시 광진구 능동로 221",
    region: "서울",
    studentCount: "약 750명",
    history: "1984년 설립 (사립)",
    description:
      "국내 최고 수준의 진학 실적을 자랑하는 서울 대표 외고. 영어·일어·중어·불어·독어·스페인어·러시아어 전공어를 운영합니다.",
    subjectWeights: { korean: 1.4, math: 1, english: 2.6, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "hanyoung-foreign",
    name: "한영외국어고등학교",
    type: "외고",
    location: "서울특별시 강동구 올림픽로 1197",
    region: "서울",
    studentCount: "약 730명",
    history: "1990년 개교 (사립)",
    description:
      "서울 동남권 대표 사립 외고. 심화 전공 언어 수업과 국제 감각 교육이 특징으로, 대입 실적이 우수합니다.",
    subjectWeights: { korean: 1.4, math: 1, english: 2.4, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "seoul-foreign",
    name: "서울외국어고등학교",
    type: "외고",
    location: "서울특별시 노원구 노원로 83",
    region: "서울",
    studentCount: "약 700명",
    history: "1994년 설립 (사립)",
    description:
      "서울 동북권 대표 사립 외고. 글로벌 인문 소양과 다양한 전공어 교육으로 외교·국제기구 진출 인재를 양성합니다.",
    subjectWeights: { korean: 1.5, math: 1, english: 2.5, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "myeongduk-foreign",
    name: "명덕외국어고등학교",
    type: "외고",
    location: "서울특별시 강서구 화곡로 63길 50",
    region: "서울",
    studentCount: "약 660명",
    history: "1988년 설립 (사립)",
    description:
      "서울 서남권 대표 외고. 영어·일어·중어·불어·독어·스페인어 6개 전공어를 운영하며 풍부한 어학 교육 인프라를 보유합니다.",
    subjectWeights: { korean: 1.5, math: 1, english: 2.4, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "goyang-foreign",
    name: "고양외국어고등학교",
    type: "외고",
    location: "경기도 고양시 덕양구 화중로 155",
    region: "경기",
    studentCount: "약 780명",
    history: "2002년 개교 (공립)",
    description:
      "경기 북서부 대표 공립 외고. 창의적 인문 교육과 글로벌 리더 양성을 목표로 합니다.",
    subjectWeights: { korean: 1.4, math: 1, english: 2.3, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "sungnam-foreign",
    name: "성남외국어고등학교",
    type: "외고",
    location: "경기도 성남시 수정구 수정로 235",
    region: "경기",
    studentCount: "약 600명",
    history: "2006년 개교 (공립)",
    description:
      "경기 성남 대표 공립 외고. 최신 시설과 체계적인 입시 지도로 우수한 대입 실적을 보유합니다.",
    subjectWeights: { korean: 1.5, math: 1, english: 2.2, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "suwon-foreign",
    name: "수원외국어고등학교",
    type: "외고",
    location: "경기도 수원시 팔달구 권광로 147",
    region: "경기",
    studentCount: "약 650명",
    history: "2001년 개교 (공립)",
    description:
      "경기 남부권 대표 공립 외고. 영어·일어·중어·불어·독어 전공어를 운영합니다.",
    subjectWeights: { korean: 1.5, math: 1, english: 2.3, science: 0.6, social: 1 },
    gradeWeights: { semesterWeights: [0.1, 0.15, 0.2, 0.2, 0.2, 0.15] },
  },
  {
    id: "gwacheon-foreign",
    name: "과천외국어고등학교",
    type: "외고",
    location: "경기도 과천시 희망길 23",
    region: "경기",
    studentCount: "약 690명",
    history: "1990년 개교 (사립)",
    description:
      "경기 남부권 대표 사립 외고. 영어·일어·중어·불어·독어 5개 전공어 과정을 운영합니다.",
    subjectWeights: { korean: 1.4, math: 1, english: 2.4, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "busan-foreign",
    name: "부산외국어고등학교",
    type: "외고",
    location: "부산광역시 연제구 고분로 97",
    region: "부산",
    studentCount: "약 720명",
    history: "1985년 설립 (사립)",
    description:
      "부산 대표 사립 외고. 글로벌 비즈니스 및 국제 감각을 갖춘 인재 양성에 특화되어 있습니다.",
    subjectWeights: { korean: 1.5, math: 1, english: 2.2, science: 0.5, social: 1.2 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "jeonbuk-foreign",
    name: "전북외국어고등학교",
    type: "외고",
    location: "전북특별자치도 군산시 해망로 338",
    region: "전북",
    studentCount: "약 455명",
    history: "2005년 개교 (공립)",
    description:
      "전북특별자치도 유일의 외고. 영어·일어·중어 전공어 심화 교육을 통해 글로벌 인재를 양성합니다.",
    subjectWeights: { korean: 1.5, math: 1, english: 2.2, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "jeonnam-foreign",
    name: "전라남도외국어고등학교",
    type: "외고",
    location: "전라남도 영광군 영광읍 물무로 293",
    region: "전남",
    studentCount: "약 480명",
    history: "2002년 개교 (공립)",
    description:
      "전라남도 유일의 공립 외고. 기숙형 학교로 영어·일어·중어 전공어를 운영하며 글로벌 인재를 양성합니다.",
    subjectWeights: { korean: 1.5, math: 1, english: 2.2, science: 0.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
  id: "gimhae-foreign-lang",
  name: "김해외국어고등학교",
  type: "외고",
  location: "경상남도 김해시 장유로 167-77",
  region: "경남",
  studentCount: "약 370명",
  history: "2006년 개교, 경남 지역 유일의 공립 외국어고등학교",
  description:
    "경상남도 교육청 산하 공립 외고로, 영어·중국어, 영어·일본어 등 전공어 중심의 심화 교육 과정을 운영합니다. 수도권 주요 대학 및 어문 계열 진학 실적이 우수합니다.",
  subjectWeights: { korean: 1.5, math: 1, english: 2, science: 0.5, social: 1.5 },
  gradeWeights: { semesterWeights: [0.1, 0.1, 0.2, 0.2, 0.2, 0.2] },
},

  // ══════════════════════════════════════════════════════════════════
  // 국제고
  // ══════════════════════════════════════════════════════════════════
  {
    id: "seoul-global",
    name: "서울국제고등학교",
    type: "국제고",
    location: "서울특별시 종로구 성균관로 62",
    region: "서울",
    studentCount: "약 426명",
    history: "2008년 개교 (공립)",
    description:
      "서울 유일의 공립 국제고. 전국 단위 선발로 전원 기숙사 생활을 하며 국제 소양과 영어 심화 교육을 제공합니다.",
    subjectWeights: { korean: 1.2, math: 1, english: 2.5, science: 0.8, social: 1.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "busan-global",
    name: "부산국제고등학교",
    type: "국제고",
    location: "부산광역시 부산진구 백양관문로 122",
    region: "부산",
    studentCount: "약 482명",
    history: "1998년 개교 (공립, 국내 최초 국제고)",
    description:
      "국내 최초의 국제고등학교. 글로벌 역량과 국제적 소양을 갖춘 인재 양성을 목표로 합니다.",
    subjectWeights: { korean: 1.2, math: 1, english: 2.5, science: 0.8, social: 1.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "cheongshim-global",
    name: "청심국제고등학교",
    type: "국제고",
    location: "경기도 가평군 설악면 유명로 2973",
    region: "경기",
    studentCount: "약 500명",
    history: "2006년 개교 (사립)",
    description:
      "경기도 가평 기숙형 사립 국제고. 국제 표준 교육과정과 풍부한 글로벌 경험을 제공하는 명문 국제고입니다.",
    subjectWeights: { korean: 1.2, math: 1.2, english: 2.5, science: 0.8, social: 1.3 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "incheon-global",
    name: "인천국제고등학교",
    type: "국제고",
    location: "인천광역시 연수구 인천신항대로 474",
    region: "인천",
    studentCount: "약 400명",
    history: "2009년 개교 (공립)",
    description:
      "인천경제자유구역 소재 공립 국제고. 국제 감각과 영어 능력을 갖춘 글로벌 인재를 양성합니다.",
    subjectWeights: { korean: 1.2, math: 1, english: 2.5, science: 0.8, social: 1.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },

  // ══════════════════════════════════════════════════════════════════
  // 자사고 (전국단위)
  // ══════════════════════════════════════════════════════════════════
  {
    id: "hana",
    name: "하나고등학교",
    type: "자사고(전국)",
    location: "서울특별시 은평구 연서로 535",
    region: "서울",
    studentCount: "약 200명",
    history: "2010년 개교 (사립)",
    description:
      "서울 소재 전국 단위 자사고. 서울대 수시 합격자 연 40~50명의 최상위 실적. 독특한 교육과정과 높은 대학 진학률을 자랑합니다.",
    subjectWeights: { korean: 1.5, math: 1.5, english: 1.5, science: 1, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "haneul",
    name: "인천하늘고등학교",
    type: "자사고(전국)",
    location: "인천광역시 중구 영종대로277번길 117",
    region: "인천",
    studentCount: "약 667명",
    history: "2011년 개교 (사립)",
    description:
      "인천 영종도 소재 기숙형 전국 단위 자사고. 서울대 진학자 연 11명 수준이며 우수한 학습 환경과 기숙 시설을 갖추고 있습니다.",
    subjectWeights: { korean: 1.5, math: 1.5, english: 1.5, science: 1, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "minjok",
    name: "민족사관고등학교",
    type: "자사고(전국)",
    location: "강원특별자치도 횡성군 안흥면 소사리 1",
    region: "강원",
    studentCount: "약 480명",
    history: "1996년 개교 (사립)",
    description:
      "강원도 기숙형 전국 단위 자사고. 서울대 진학자 연 22명, 해외 명문대 진학 실적도 우수한 전통 명문 자사고입니다.",
    subjectWeights: { korean: 1.5, math: 1.5, english: 2, science: 1, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "oidaeboo",
    name: "용인한국외국어대학교부설고등학교",
    type: "자사고(전국)",
    location: "경기도 용인시 처인구 모현읍 외대로 81",
    region: "경기",
    studentCount: "약 1,050명",
    history: "1996년 개교 (사립, 외대부고)",
    description:
      "경기 용인 소재 전국 단위 자사고. 서울대 진학자 수 전국 1위(연 64명)를 기록하는 최상위 자사고입니다.",
    subjectWeights: { korean: 1.5, math: 1.5, english: 2, science: 1, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "sangsan",
    name: "상산고등학교",
    type: "자사고(전국)",
    location: "전북특별자치도 전주시 완산구 기린대로 99",
    region: "전북",
    studentCount: "약 840명",
    history: "1981년 개교, 2003년 자립형 사립고 전환 (사립)",
    description:
      "전북 전주 소재 전국 단위 자사고. 서울대 진학자 연 28명, 정시 중심 입시 전략으로 유명한 호남권 최고 자사고입니다.",
    subjectWeights: { korean: 1.5, math: 2, english: 1.5, science: 1.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "bukil",
    name: "북일고등학교",
    type: "자사고(전국)",
    location: "충청남도 천안시 서북구 성거읍 천흥리 9",
    region: "충남",
    studentCount: "약 1,080명",
    history: "1979년 개교, 전국 단위 자사고 (사립, 남고)",
    description:
      "충남 천안 소재 남자 전국 단위 자사고. 서울대 진학자 연 23명, 이공계 및 의대 진학 실적이 우수합니다.",
    subjectWeights: { korean: 1.5, math: 2, english: 1.5, science: 1.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "pohang-steel",
    name: "포항제철고등학교",
    type: "자사고(전국)",
    location: "경상북도 포항시 남구 지곡로 43",
    region: "경북",
    studentCount: "약 900명",
    history: "1994년 개교 (포스코 재단, 사립)",
    description:
      "포스코 재단 운영 전국 단위 자사고. 서울대 진학자 연 21명, POSTECH 진학 실적이 특히 우수합니다.",
    subjectWeights: { korean: 1.5, math: 2, english: 1.5, science: 1.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "gwangyang-steel",
    name: "광양제철고등학교",
    type: "자사고(전국)",
    location: "전라남도 광양시 제철로 90",
    region: "전남",
    studentCount: "약 672명",
    history: "1985년 개교 (포스코 재단, 사립)",
    description:
      "포스코 재단 운영 전국 단위 자사고. 서울대 진학자 연 10명, 꾸준한 이공계·의대 진학 실적의 호남권 명문 자사고입니다.",
    subjectWeights: { korean: 1.5, math: 2, english: 1.5, science: 1.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "hyundai-cheongwoon",
    name: "현대청운고등학교",
    type: "자사고(전국)",
    location: "울산광역시 동구 현대로 171",
    region: "울산",
    studentCount: "약 540명",
    history: "1985년 개교, 현대중공업 재단 (사립)",
    description:
      "현대중공업 재단 운영 전국 단위 자사고. 서울대 진학자 연 13명, 우수한 기숙 환경과 이공계 특화 교육을 제공합니다.",
    subjectWeights: { korean: 1.5, math: 2, english: 1.5, science: 1.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "gimcheon",
    name: "김천고등학교",
    type: "자사고(전국)",
    location: "경상북도 김천시 대학로 71",
    region: "경북",
    studentCount: "약 720명",
    history: "1930년 개교, 전국 단위 자사고 (사립, 남고)",
    description:
      "경북 김천 소재 남자 전국 단위 자사고. 서울대 진학자 연 12명, 영남권 최상위 학생들이 몰리는 전통 명문 자사고입니다.",
    subjectWeights: { korean: 1.5, math: 2, english: 1.5, science: 1.5, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },

  // ══════════════════════════════════════════════════════════════════
  // 자사고 (지역단위)
  // ══════════════════════════════════════════════════════════════════
  {
    id: "iksan",
    name: "익산고등학교",
    type: "자사고(지역)",
    location: "전북특별자치도 익산시 어양동 부송로 72",
    region: "전북",
    studentCount: "약 750명",
    history: "1946년 개교, 자립형 사립고 (사립)",
    description:
      "전북 익산 대표 지역 자사고. 체계적인 학력 관리와 진학 지도로 전북 주요 의대·SKY 진학자를 꾸준히 배출합니다.",
    subjectWeights: { korean: 1.5, math: 1.8, english: 1.5, science: 1.3, social: 1 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },

  // ══════════════════════════════════════════════════════════════════
  // 예술고
  // ══════════════════════════════════════════════════════════════════
  {
    id: "seoul-arts",
    name: "서울예술고등학교",
    type: "예술고",
    location: "서울특별시 종로구",
    region: "서울",
    studentCount: "약 1,100명",
    history: "1953년 개교",
    description: "대한민국 최고 권위의 예고. 실기만큼이나 국어/영어 내신 비중이 높습니다.",
    subjectWeights: { korean: 1.5, math: 0.4, english: 1.5, science: 0.2, social: 1.2, arts: 2.0 },
    gradeWeights: { semesterWeights: [0.1, 0.1, 0.2, 0.2, 0.2, 0.2] },
  },
  {
    id: "sunhwa-arts",
    name: "선화예술고등학교",
    type: "예술고",
    location: "서울특별시 광진구",
    region: "서울",
    studentCount: "약 1,080명",
    history: "1976년 개교",
    description: "명문 예고의 양대 산맥. 탄탄한 예술 교육으로 유명합니다.",
    subjectWeights: { korean: 1.5, math: 0.4, english: 1.5, science: 0.2, social: 1.2, arts: 2.0 },
    gradeWeights: { semesterWeights: [0.1, 0.1, 0.2, 0.2, 0.2, 0.2] },
  },

  // ══════════════════════════════════════════════════════════════════
  // 특성화고 (IT·디지털 분야)
  // ══════════════════════════════════════════════════════════════════
  {
    id: "dimigo",
    name: "한국디지털미디어고등학교",
    type: "특성화고",
    location: "경기도 안산시 단원구 사세충열로 94",
    region: "경기",
    studentCount: "약 541명",
    history: "2002년 개교 (사립, IT 특성화고, 전국 단위 모집)",
    description:
      "디미고(Dimigo). 전국 단위 기숙형 IT 특성화고. 웹프로그래밍·해킹방어·디지털콘텐츠·e-비즈니스 전공을 운영하며 졸업생 50% 이상이 인서울 대학에 진학합니다.",
    subjectWeights: { korean: 1, math: 1.5, english: 1, science: 1.5, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "sunlin-internet",
    name: "선린인터넷고등학교",
    type: "특성화고",
    location: "서울특별시 용산구 원효로 97길 33",
    region: "서울",
    studentCount: "약 900명",
    history: "1898년 개교, 2002년 인터넷고 전환 (공립)",
    description:
      "국내 최초 인터넷 특성화고. 소프트웨어과·인터넷비즈니스과·디지털콘텐츠과를 운영하며 IT 인재를 대거 배출합니다. 삼성·카카오·네이버 취업 및 명문대 진학 실적 우수.",
    subjectWeights: { korean: 1, math: 1.5, english: 1, science: 1.5, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
  {
    id: "samil-tech",
    name: "삼일공업고등학교",
    type: "특성화고",
    location: "경기도 수원시 팔달구 매산로1가 39",
    region: "경기",
    studentCount: "약 1,100명",
    history: "1946년 개교 (공립)",
    description:
      "수원 대표 공업계 특성화고. 기계·전기·전자·건축 등 공업 전 분야를 아우르는 다양한 학과를 운영하며 취업률과 기능올림픽 성적이 우수합니다.",
    subjectWeights: { korean: 1, math: 1.5, english: 1, science: 1.5, social: 0.5 },
    gradeWeights: { semesterWeights: [0.1, 0.15, 0.2, 0.2, 0.2, 0.15] },
  },
  {
    id: "samcheonpo-tech",
    name: "삼천포공업고등학교",
    type: "특성화고",
    location: "경상남도 사천시 삼천포대로 538",
    region: "경남",
    studentCount: "약 700명",
    history: "1965년 개교 (공립)",
    description:
      "경남 사천 소재 공업 특성화고. 기계·전기·전자·화학공업 분야 전문 인력을 양성하며 항공·방위산업 단지와 연계한 실무 교육이 강점입니다.",
    subjectWeights: { korean: 1, math: 1.5, english: 1, science: 1.5, social: 0.5 },
    gradeWeights: { semesterWeights: [0.1, 0.15, 0.2, 0.2, 0.2, 0.15] },
  },
  {
    id: "gyeonggi-machine",
    name: "경기기계공업고등학교",
    type: "특성화고",
    location: "경기도 시흥시 공단1대로 394",
    region: "경기",
    studentCount: "약 1,200명",
    history: "1969년 개교 (공립)",
    description:
      "경기도 최대 규모 기계계 공업 특성화고. 기계·자동화·로봇·금형 분야 최강 전문 인력 양성 학교로 기능올림픽 다수 입상 실적을 보유합니다.",
    subjectWeights: { korean: 1, math: 1.5, english: 1, science: 1.5, social: 0.5 },
    gradeWeights: { semesterWeights: [0.1, 0.15, 0.2, 0.2, 0.2, 0.15] },
  },
  {
    id: "seoul-electric",
    name: "서울전자고등학교",
    type: "특성화고",
    location: "서울특별시 성동구 사근동 292",
    region: "서울",
    studentCount: "약 760명",
    history: "1971년 개교 (공립)",
    description:
      "서울 소재 전자·통신 특성화고. 전자기기과·정보통신과·반도체과를 운영하며 삼성전자·LG전자 등 대기업 취업률이 높습니다.",
    subjectWeights: { korean: 1, math: 1.5, english: 1, science: 1.5, social: 0.5 },
    gradeWeights: { semesterWeights: [0.1, 0.15, 0.2, 0.2, 0.2, 0.15] },
  },

  // ══════════════════════════════════════════════════════════════════
  // 마이스터고
  // ══════════════════════════════════════════════════════════════════
  {
    id: "busan-haesa",
    name: "한국해양마이스터고등학교",
    type: "마이스터고",
    location: "부산광역시 영도구 태종로 727",
    region: "부산",
    studentCount: "약 540명",
    history: "1919년 개교, 2011년 마이스터고 전환 (공립, 구 부산해사고)",
    description:
      "국내 유일 해운·항만 분야 마이스터고(구 부산해사고). 항해·기관·해양기계 전공을 운영하며 졸업 후 국적선사 취업률이 90% 이상에 달합니다.",
    subjectWeights: { korean: 1, math: 1.5, english: 1.2, science: 1.5, social: 0.5 },
    gradeWeights: { semesterWeights: [0.1, 0.15, 0.2, 0.2, 0.2, 0.15] },
  },
  {
    id: "ims",
    name: "인천기계마이스터고등학교",
    type: "마이스터고",
    location: "인천광역시 부평구 부평대로 24",
    region: "인천",
    studentCount: "약 600명",
    history: "1964년 개교, 2011년 마이스터고 전환 (공립)",
    description:
      "인천 대표 기계 마이스터고. 스마트제조·금형·자동화 분야 최고 수준의 실습 환경을 갖추고 있으며 현대차·포스코 등 대기업 취업률이 높습니다.",
    subjectWeights: { korean: 1, math: 1.5, english: 1, science: 1.5, social: 0.5 },
    gradeWeights: { semesterWeights: [0.1, 0.15, 0.2, 0.2, 0.2, 0.15] },
  },
  {
    id: "daejeon-meister",
    name: "대덕소프트웨어마이스터고등학교",
    type: "마이스터고",
    location: "대전광역시 유성구 대학로 289",
    region: "대전",
    studentCount: "약 300명",
    history: "2020년 개교 (공립, SW 마이스터고)",
    description:
      "대전 대덕연구단지 인접 소프트웨어 마이스터고. 인공지능·빅데이터·임베디드 소프트웨어 전공을 운영하며 졸업 후 연구기관·IT기업 취업 및 대학 진학 실적이 우수합니다.",
    subjectWeights: { korean: 1, math: 1.5, english: 1, science: 1.5, social: 0.5 },
    gradeWeights: { semesterWeights: [0.05, 0.1, 0.15, 0.2, 0.25, 0.25] },
  },
];
