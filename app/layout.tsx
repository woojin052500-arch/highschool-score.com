import type { Metadata } from "next";
import "./globals.css";
import Script from "next/script";

export const metadata: Metadata = {
  title: "특목고 합격 확률 계산기 | 과학고·외고 내신 점수 계산",
  description:
    "중학생 대상 특목고 합격 확률 계산기입니다. 과학고·외고·국제고 내신 점수 입력 후 학교별 합격 가능성을 확인하고, 성적 분석 및 맞춤 학교 추천까지 받아보세요.",
  openGraph: {
    title: "특목고 합격 확률 계산기",
    description: "과학고·외고 내신 점수로 합격 가능성 확인 및 맞춤 추천",
    type: "website",
    locale: "ko_KR",
  },
  keywords: ["특목고", "과학고", "외고", "국제고", "합격 확률", "내신 계산기"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <meta name="google-site-verification" content="VwtFwCCnx_c7pYqv9vXz3s2cKVrRGEqmRCiN-cgwUOY" />
        <meta name="naver-site-verification" content="9e03ba6b0e0ccc903e743cad2c9f7f075de916a6" />
      </head>
      <body>
        <Script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9094489069910640"
          crossOrigin="anonymous"
          strategy="lazyOnload"
        />
        {children}
      </body>
    </html>
  );
}
