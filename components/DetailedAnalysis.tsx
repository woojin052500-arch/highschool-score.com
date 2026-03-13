"use client";

import React from 'react';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts';
import { ScoreAnalysis } from "@/lib/calculateScore";
import { School } from "@/data/school";

interface Props {
  analysis: ScoreAnalysis;
  school: School;
  score: number;
  probability: number;
  onBack: () => void;
}

export default function DetailedAnalysis({ analysis, school, score, probability, onBack }: Props) {
  // 차트 데이터 변환
  const radarData = Object.entries(analysis.subjectAverages)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ subject: name, score: value }));

  const trendData = analysis.semesterScores.map((s, i) => ({
    name: `${i + 1}학기`,
    score: s,
  }));

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-8 bg-gray-50 min-h-screen pb-20">
      <button onClick={onBack} className="text-blue-600 font-bold mb-4">← 분석 돌아가기</button>

      {/* 종합 요약 */}
      <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 text-center">
        <span className="bg-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-sm font-black uppercase tracking-wider">
          Premium Report
        </span>
        <h1 className="text-3xl font-black mt-4 text-blue-900">{school.name} 정밀 진단</h1>
        <div className="flex justify-center gap-12 mt-8">
          <div>
            <p className="text-gray-400 text-sm">종합 점수</p>
            <p className="text-4xl font-black text-blue-600">{score}점</p>
          </div>
          <div className="w-px bg-gray-100" />
          <div>
            <p className="text-gray-400 text-sm">합격 확률</p>
            <p className="text-4xl font-black text-blue-600">{probability}%</p>
          </div>
        </div>
      </section>

      {/* 시각화 섹션 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="font-extrabold text-blue-900 mb-6">과목 밸런스 분석</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                <Radar name="내 점수" dataKey="score" stroke="#1d4ed8" fill="#3b82f6" fillOpacity={0.5} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="font-extrabold text-blue-900 mb-6">성적 변화 추이</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis hide domain={[0, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={4} dot={{ r: 6, fill: '#2563eb' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI 상세 진단 (WJadlink 스타일) */}
      <section className="bg-blue-900 text-white p-8 rounded-3xl shadow-xl">
        <h3 className="text-xl font-black text-yellow-400 mb-4">WJ-AI 합격 전략 제언</h3>
        <div className="space-y-4 opacity-90 text-sm leading-relaxed">
          <p>• 현재 사장님의 성적은 <strong>{analysis.trend}</strong> 곡선을 그리며 아주 긍정적인 신호를 보이고 있습니다.</p>
          <p>• 특히 <strong>{analysis.strengths.join(', ')}</strong> 과목에서의 경쟁력이 {school.name} 합격자의 평균치를 상회합니다.</p>
          <p>• 다만, {analysis.weaknesses.length > 0 ? `취약한 ${analysis.weaknesses[0]} 과목` : '동점자 처리 기준'}을 고려할 때, 3학년 2학기 기말고사 성적 관리가 마지막 변수가 될 수 있습니다.</p>
        </div>
      </section>

      {/* 하단 광고판 (1,000원 광고판 연동 시점) */}
      <div className="bg-gray-100 p-6 rounded-2xl border-2 border-dashed border-gray-300 text-center">
        <p className="text-gray-500 text-sm mb-2">사장님의 광고가 여기에 노출됩니다</p>
        <a href="https://1000wonad.vercel.app" className="text-blue-600 font-bold hover:underline">
          WJadlink 광고 등록하러 가기 →
        </a>
      </div>
    </div>
  );
}
