import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// metadata는 반드시 서버 컴포넌트에서만 정의 가능합니다.
export const metadata: Metadata = {
  title: "특목고 합격 확률 계산기 | 과학고·외고 내신 점수 계산",
  description: "중학생 대상 특목고 합격 확률 계산기입니다.\n과학고·외고 내신 점수 입력 후 학교별 합격 가능성을 확인하세요.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <meta name="google-site-verification" content="VwtFwCCnx_c7pYqv9vXz3s2cKVrRGEqmRCiN-cgwUOY" />
        <meta name="naver-site-verification" content="9e03ba6b0e0ccc903e743cad2c9f7f075de916a6" />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9094489069910640"
          crossOrigin="anonymous"
          strategy="afterInteractive" // 페이지 로드 후 부드럽게 광고 실행
        />
        {children}
      </body>
    </html>
  );
}
