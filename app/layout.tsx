import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";

// 폰트 최적화: 필요한 subset만 로드
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  preload: true, // 명시적 preload
  fallback: ["system-ui", "arial"], // 폴백 폰트 지정
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false, // 모노 폰트는 나중에 로드 (코드 블록 등에만 사용되는 경우)
  fallback: ["Courier New", "monospace"],
});

// 메타데이터 최적화
export const metadata: Metadata = {
  title: "특목고 합격 확률 계산기 | 과학고·외고 내신 점수 계산",
  description:
    "중학생 대상 특목고 합격 확률 계산기입니다. 과학고·외고 내신 점수 입력 후 학교별 합격 가능성을 확인하세요.",
  
  // Open Graph 추가 (소셜 공유 최적화)
  openGraph: {
    title: "특목고 합격 확률 계산기",
    description: "과학고·외고 내신 점수로 합격 가능성 확인",
    type: "website",
    locale: "ko_KR",
  },
  
  // 추가 SEO 최적화
  keywords: ["특목고", "과학고", "외고", "합격 확률", "내신 계산기"],
  authors: [{ name: "Your Name" }],
  
  // 모바일 최적화
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
  },
  
  // 성능 힌트
  other: {
    "theme-color": "#ffffff",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        {/* 사이트 인증 */}
        <meta
          name="google-site-verification"
          content="VwtFwCCnx_c7pYqv9vXz3s2cKVrRGEqmRCiN-cgwUOY"
        />
        <meta
          name="naver-site-verification"
          content="9e03ba6b0e0ccc903e743cad2c9f7f075de916a6"
        />
        
        {/* DNS Prefetch: 외부 리소스 미리 연결 */}
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
      </head>
      
      <body className="antialiased">
        {/* Google Ads: lazyOnload로 더 늦게 로드 (LCP 개선) */}
        <Script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9094489069910640"
          crossOrigin="anonymous"
          strategy="lazyOnload" // afterInteractive → lazyOnload
        />
        
        {children}
      </body>
    </html>
  );
}
