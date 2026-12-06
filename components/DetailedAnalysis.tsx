'use client';

import React, { useState, useEffect } from 'react';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts';
import { AdMediumRect, AdBanner100 } from './KakaoAds';
import CrossServiceLinks from './CrossServiceLinks';

// UI 컴포넌트 직접 정의 (외부 라이브러리 의존성 제거)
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

// page.tsx의 에러를 해결하기 위한 확장된 Props 정의
interface AnalysisProps {
  score: number;
  probability: number;
  school: any;
  analysis: any;
  onBack: () => void;
  // 선택적 인자들 (기본값 설정 예정)
  rank?: number;
  totalUsers?: number;
  tieBreakerScore?: number;
  cutlineLastYear?: number;
}

const DetailedAnalysis = ({ 
  score, 
  probability, 
  school, 
  analysis, 
  onBack,
  rank = 0,
  totalUsers = 0,
  tieBreakerScore = 0,
  cutlineLastYear = 0
}: AnalysisProps) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return <div className="p-10 text-center">분석 리포트를 생성하는 중...</div>;

  // 합격 확률에 따른 상태 메시지
  const getStability = () => {
    if (probability >= 80) return { text: "안정", color: "bg-green-100 text-green-700" };
    if (probability >= 50) return { text: "적정", color: "bg-blue-100 text-blue-700" };
    return { text: "위험", color: "bg-red-100 text-red-700" };
  };

  const status = getStability();

  return (
    <div className="max-w-4xl mx-auto p-4 pb-36 space-y-6">
      <button 
        onClick={onBack}
        className="text-sm text-slate-500 hover:text-slate-800 flex items-center gap-1 mb-2"
      >
        ← 이전으로 돌아가기
      </button>

      {/* 종합 결과 카드 */}
      <Card className="border-t-4 border-t-blue-600">
        <CardHeader>
          <CardTitle>{school?.name || "지원 고등학교"} 정밀 분석 결과</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <p className="text-sm text-slate-500 font-medium">최종 산출 점수</p>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-blue-600">{score.toFixed(2)}</span>
              <span className="text-slate-500">점</span>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-slate-500 font-medium">합격 예측 확률</p>
            <div className="flex items-center gap-3">
              <span className="text-2xl font-bold">{probability}%</span>
              <Badge className={status.color}>{status.text}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <AdMediumRect />

      {/* 세부 분석 데이터 */}
      <Card>
        <CardHeader>
          <CardTitle>항목별 상세 점수</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center border-b pb-3">
            <span className="text-slate-600">교과 성적</span>
            <span className="font-bold">{analysis?.academicScore || 0}점</span>
          </div>
          <div className="flex justify-between items-center border-b pb-3">
            <span className="text-slate-600">출결/봉사 점수</span>
            <span className="font-bold">{analysis?.attendanceScore || 0}점</span>
          </div>
          <div className="flex justify-between items-center border-b pb-3 text-orange-600">
            <span className="font-semibold">동점자 우선순위 점수</span>
            <span className="font-bold">{analysis?.tieBreakerScore || 0}점</span>
          </div>
        </CardContent>
      </Card>

      <AdBanner100 />

      <div className="bg-slate-100 p-4 rounded-lg text-xs text-slate-500 leading-relaxed">
        <p>• 본 데이터는 입력하신 성적을 바탕으로 산출된 예측치입니다.</p>
        <p>• 실제 입시 결과는 학교별 모집 요강 및 실시간 지원 현황에 따라 달라질 수 있습니다.</p>
      </div>

      <CrossServiceLinks />
    </div>
  );
};

export default DetailedAnalysis;