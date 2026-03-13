import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface AnalysisProps {
  score: number;
  rank: number;
  totalUsers: number;
  tieBreakerScore: number;
  cutlineLastYear: number;
}

const DetailedAnalysis = ({ 
  score, 
  rank, 
  totalUsers, 
  tieBreakerScore, 
  cutlineLastYear 
}: AnalysisProps) => {
  
  // 합격 안정성 계산 (예시 로직)
  const stability = score > cutlineLastYear + 5 ? "매우 안정" : score >= cutlineLastYear ? "적정" : "위험";

  return (
    <div className="space-y-6">
      {/* 1. 종합 요약 섹션 */}
      <Card className="border-t-4 border-t-blue-500">
        <CardHeader>
          <CardTitle className="text-xl font-bold">프리미엄 정밀 분석 결과</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-sm text-muted-foreground">현재 내 석차</p>
            <p className="text-2xl font-black text-blue-600">{rank}위 / {totalUsers}명</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-sm text-muted-foreground">합격 시뮬레이션</p>
            <Badge className="text-lg px-3">{stability}</Badge>
          </div>
        </CardContent>
      </Card>

      {/* 2. 동점자 및 세부 지표 섹션 */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex justify-between items-center border-b pb-2">
            <span className="font-medium">동점자 처리 점수 (우선순위)</span>
            <span className="font-bold text-orange-500">{tieBreakerScore}점</span>
          </div>
          <p className="text-xs text-muted-foreground">
            * 동점자 발생 시 출결 및 봉사 활동 점수를 합산한 `tieBreakerScore`가 높은 순으로 배치됩니다.
          </p>
          
          <div className="flex justify-between items-center border-b pb-2">
            <span className="font-medium">작년 커트라인 대비</span>
            <span className={`font-bold ${score >= cutlineLastYear ? 'text-green-500' : 'text-red-500'}`}>
              {score - cutlineLastYear > 0 ? `+${(score - cutlineLastYear).toFixed(2)}` : (score - cutlineLastYear).toFixed(2)}점
            </span>
          </div>
        </CardContent>
      </Card>

      {/* 3. 합격자 데이터 분석 (키워드/활동) */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">합격권 평균 활동 키워드</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {['자기주도학습', '수학 심화', 'SW 역량', '리더십'].map(tag => (
              <Badge key={tag} variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                #{tag}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DetailedAnalysis;
