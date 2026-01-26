"use client";

import { useState } from "react";

// 학교 데이터 예시
const SCHOOL_DATA = {
  science: ["한성과학고", "세종과학고", "경기과학고", "경남과학고"],
  foreign: ["대원외고", "대일외고", "명덕외고", "한영외고", "이화외고"]
};

const SUBJECTS = ["국어", "영어", "수학", "과학", "사회"];

export default function ScoreCalculator() {
  const [calcType, setCalcType] = useState<"science" | "foreign">("science");
  const [selectedSchool, setSelectedSchool] = useState("");

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6">
      <div className="max-w-xl mx-auto space-y-6">
        
        {/* 헤더 부분 */}
        <header className="text-center pb-4">
          <h1 className="text-2xl font-black text-gray-900">고교 입시 성적 계산기</h1>
          <p className="text-gray-500 text-sm mt-1">학교별 산출 방식에 따른 점수를 확인하세요</p>
        </header>

        {/* 1. 과학고 / 외고 선택 스위치 */}
        <div className="flex p-1 bg-gray-200 rounded-2xl">
          <button
            onClick={() => { setCalcType("science"); setSelectedSchool(""); }}
            className={`flex-1 py-3 rounded-xl font-bold transition-all ${
              calcType === "science" 
              ? "bg-white text-blue-600 shadow-sm" 
              : "text-gray-500 hover:text-gray-700"
            }`}
          >
            과학고 계산기
          </button>
          <button
            onClick={() => { setCalcType("foreign"); setSelectedSchool(""); }}
            className={`flex-1 py-3 rounded-xl font-bold transition-all ${
              calcType === "foreign" 
              ? "bg-white text-blue-600 shadow-sm" 
              : "text-gray-500 hover:text-gray-700"
            }`}
          >
            외고 계산기
          </button>
        </div>

        {/* 2. 학교 선택 섹션 */}
        <section className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <label className="block text-sm font-bold text-gray-700 mb-3 ml-1">
            진학 희망 학교 선택
          </label>
          <select 
            value={selectedSchool}
            onChange={(e) => setSelectedSchool(e.target.value)}
            className="w-full p-4 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none appearance-none bg-white"
          >
            <option value="">학교를 선택해 주세요</option>
            {SCHOOL_DATA[calcType].map((school) => (
              <option key={school} value={school}>{school}</option>
            ))}
          </select>
        </section>

        {/* 3. 성적 입력 섹션 (회색 감싸기) */}
        <section className="bg-gray-100 p-5 rounded-3xl space-y-4">
          <div className="flex justify-between items-center px-2">
            <h3 className="font-extrabold text-gray-800">성적 상세 입력</h3>
            <span className="text-xs text-gray-500 font-medium">단위수 / 성취도</span>
          </div>

          <div className="space-y-3">
            {SUBJECTS.map((subject) => (
              <div 
                key={subject} 
                className="bg-white p-4 rounded-2xl flex items-center shadow-sm border border-gray-200"
              >
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mr-4">
                  <span className="font-bold text-blue-600 text-sm">{subject}</span>
                </div>
                
                <div className="flex flex-1 gap-3 items-center">
                  {/* 점수(단위수) 입력 */}
                  <input 
                    type="number" 
                    placeholder="단위"
                    className="w-full flex-1 p-2 bg-gray-50 border border-gray-200 rounded-lg text-center text-sm outline-none focus:bg-white focus:ring-1 focus:ring-blue-400"
                  />
                  {/* 성취도 선택 */}
                  <select className="w-24 p-2 bg-gray-50 border border-gray-200 rounded-lg text-center text-sm font-bold outline-none focus:bg-white focus:ring-1 focus:ring-blue-400">
                    <option>A</option>
                    <option>B</option>
                    <option>C</option>
                    <option>D</option>
                    <option>E</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. 큰 계산 버튼 */}
        <button 
          className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xl transition-all shadow-lg active:scale-95 disabled:bg-gray-300 disabled:shadow-none"
          disabled={!selectedSchool}
        >
          {selectedSchool ? `${selectedSchool} 점수 계산하기` : "학교를 먼저 선택해주세요"}
        </button>

        {/* 푸터 안내 */}
        <p className="text-center text-[10px] text-gray-400 pt-4">
          ※ 본 계산기는 참고용이며, 실제 전형 요강에 따라 결과가 다를 수 있습니다.
        </p>
      </div>
    </div>
  );
}
