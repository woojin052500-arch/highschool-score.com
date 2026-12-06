// 결과 화면에서 이어서 볼 수 있는 자매 서비스 링크
// - ScoreWiki: 합격생이 남긴 면접 질문·내신 컷 열람
// - 끌(Kkeul): 계열에 맞는 공모전 탐색, 함께 나갈 팀원 매칭

const LINKS = [
  {
    key: "scorewiki",
    href: "https://scorewiki.vercel.app",
    service: "ScoreWiki",
    tag: "입시 족보",
    title: "합격생이 남긴 면접 질문과 내신 컷 보기",
    description: "지원할 학교의 실제 후기로 면접 준비를 마무리하세요",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        <line x1="9" y1="7" x2="16" y2="7" />
        <line x1="9" y1="11" x2="14" y2="11" />
      </svg>
    ),
  },
  {
    key: "kkeul",
    href: "https://kkeul.telosix.co.kr",
    service: "끌",
    tag: "공모전·팀원",
    title: "생기부에 남길 대회 찾고 팀원까지",
    description: "계열에 맞는 공모전을 고르고 함께 나갈 학생과 연결돼요",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9.5" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
];

export default function CrossServiceLinks({ className = "" }: { className?: string }) {
  return (
    <section className={`space-y-2.5 ${className}`}>
      <p className="text-xs font-extrabold text-gray-400 uppercase tracking-widest">이어서 보기</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {LINKS.map((link) => (
          <a
            key={link.key}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start gap-3 bg-white rounded-2xl border border-gray-100 shadow-sm p-4 transition-all duration-150 hover:border-indigo-300 hover:shadow-md active:scale-[0.99]"
          >
            <span className="mt-0.5 w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
              {link.icon}
            </span>
            <span className="flex-1 min-w-0">
              <span className="flex items-center gap-1.5">
                <span className="text-[10px] font-extrabold text-indigo-500 tracking-wide">{link.service}</span>
                <span className="text-[10px] font-semibold text-gray-300">|</span>
                <span className="text-[10px] font-semibold text-gray-400">{link.tag}</span>
              </span>
              <span className="block text-sm font-extrabold text-gray-900 leading-snug mt-0.5 group-hover:text-indigo-700 transition-colors">
                {link.title}
              </span>
              <span className="block text-[11px] text-gray-500 leading-relaxed mt-1">
                {link.description}
              </span>
            </span>
            <svg className="mt-1 flex-shrink-0 text-gray-300 group-hover:text-indigo-500 transition-colors" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </a>
        ))}
      </div>
    </section>
  );
}
