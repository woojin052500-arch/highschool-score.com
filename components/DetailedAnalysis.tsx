'use client';

import React, { useState, useEffect } from 'react';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts';

// shadcn/ui 대신 사용할 직접 정의한 컴포넌트
const Card = ({ children, className = "" }: any) => (
  <div className={`border rounded-xl shadow-sm bg-white overflow-hidden ${className}`}>{children}</div>
);
const CardHeader = ({ children }: any) => <div className="p-5 border-b bg-slate-50">{children}</div>;
const CardTitle = ({ children }: any) => <h3 className="font-bold text-lg text-slate-800">{children}</h3>;
const CardContent = ({ children, className = "" }: any) => <div className={`p-5 ${className}`}>{children}</div>;
const Badge = ({ children, className = "" }: any) => (
  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700 ${className}`}>
    {children}
  </span>
);

interface AnalysisProps {
  score: number;
  rank: number;
  totalUsers: number;
  tieBreakerScore: number;
  cutlineLastYear: number;
}

const DetailedAnalysis = ({ score, rank, totalUsers, tieBreakerScore, cutlineLastYear }: AnalysisProps) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return <div className="p-10 text-center">분석 리포트를 불러오는 중...</div>;

  const stability = score > cutlineLastYear + 3 ? "안정" : score >= cutlineLastYear ? "적정" : "위험";

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      {/* 종합 결과 카드 */}
      <Card className="border-t-4 border-t-blue-600">
        <CardHeader>
          <CardTitle>프리미엄 정밀 분석 결과</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <p className="text-sm text-slate-500 font-medium">현재 내 예상 석차</p>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-blue-600">{rank}</span>
              <span className="text-slate-500">/ {totalUsers}위</span>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-slate-500 font-medium">합격 예측</p>
            <Badge className={stability === "안정" ? "bg-green-100 text-green-700" : ""}>
              {stability}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* 점수 상세 분석 */}
      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex justify-between items-center border-b pb-3">
            <span className="font-semibold text-slate-700">동점자 처리 점수</span>
            <span className="font-bold text-orange-600">{tieBreakerScore}점</span>
          </div>
          <div className="flex justify-between items-center border-b pb-3">
            <span className="font-semibold text-slate-700">작년 커트라인 대비</span>
            <span className={`font-bold ${score >= cutlineLastYear ? 'text-green-600' : 'text-red-600'}`}>
              {score - cutlineLastYear > 0 ? `+${(score - cutlineLastYear).toFixed(2)}` : (score - cutlineLastYear).toFixed(2)}점
            </span>
          </div>
        </CardContent>
      </Card>
      
      <p className="text-center text-xs text-slate-400">
        본 분석 결과는 참고용이며 실시간 모집 현황에 따라 변동될 수 있습니다.
      </p>
    </div>
  );
};

export default DetailedAnalysis;git add components/DetailedAnalysis.tsx