// components/PremiumReport.tsx
import { ScoreAnalysis, calculateAcceptanceProbability } from "@/lib/calc-engine";

export default function PremiumReport({ analysis, school, score }: { 
  analysis: ScoreAnalysis, 
  school: any, 
  score: number 
}) {
  const probability = calculateAcceptanceProbability(school, score);

  return (
    <div className="p-6 bg-white rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold mb-4">{school.name} 프리미엄 리포트</h2>
      
      {/* 1. 합격 확률 게이지 */}
      <section className="mb-8 text-center">
        <div className="text-5xl font-extrabold text-blue-600">{probability}%</div>
        <p className="text-gray-500">현재 입력 데이터 기반 예상 합격 확률</p>
      </section>

      {/* 2. 강점 및 약점 분석 (1단계 엔진 데이터 활용) */}
      <section className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-bold text-blue-700">💪 나의 강점</h3>
          {analysis.strengths.map(s => <span key={s} className="block">#{s}</span>)}
        </div>
        <div className="bg-red-50 p-4 rounded-lg">
          <h3 className="font-bold text-red-700">⚠️ 보완 필요</h3>
          {analysis.weaknesses.map(s => <span key={s} className="block">#{s}</span>)}
        </div>
      </section>

      {/* 3. 동점자 처리 경쟁력 (tieBreakerScore 활용) */}
      <section className="p-4 border rounded-lg mb-8">
        <h3 className="font-bold mb-2">⚖️ 동점자 발생 시 경쟁력</h3>
        <p className="text-sm text-gray-600">
          수학/과학 가중치 점수: <span className="font-bold text-black">{analysis.tieBreakerScore}점</span>
        </p>
        <p className="mt-2 text-xs text-blue-500">* 해당 학교는 동점 시 수학 성적을 최우선으로 고려합니다.</p>
      </section>

      {/* 4. 결제 유도 섹션 (아직 결제 안 한 유저에게만 노출) */}
      <div className="bg-gray-900 text-white p-6 rounded-xl text-center">
        <p className="mb-4">실시간 지원자 500명과의 성적 비교 데이터를 확인하시겠습니까?</p>
        <button className="bg-yellow-400 text-black px-6 py-3 rounded-full font-bold">
          4,900원에 전체 리포트 열람하기
        </button>
      </div>
    </div>
  );
}
