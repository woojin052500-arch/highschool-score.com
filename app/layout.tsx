import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  preload: true,
  fallback: ["system-ui", "arial"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
  fallback: ["Courier New", "monospace"],
});

export const metadata: Metadata = {
  title: "특목고 합격 확률 계산기 | 과학고·외고 내신 점수 계산",
  description:
    "중학생 대상 특목고 합격 확률 계산기입니다. 과학고·외고 내신 점수 입력 후 학교별 합격 가능성을 확인하세요.",
  
  openGraph: {
    title: "특목고 합격 확률 계산기",
    description: "과학고·외고 내신 점수로 합격 가능성 확인",
    type: "website",
    locale: "ko_KR",
  },
  
  keywords: ["특목고", "과학고", "외고", "합격 확률", "내신 계산기"],
  
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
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
        <!-- Google tag (gtag.js) -->
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-6W2BP5303Y"></script>
        <script>
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
        
          gtag('config', 'G-6W2BP5303Y');
        </script>
        <meta
          name="google-site-verification"
          content="VwtFwCCnx_c7pYqv9vXz3s2cKVrRGEqmRCiN-cgwUOY"
        />
        <meta
          name="naver-site-verification"
          content="9e03ba6b0e0ccc903e743cad2c9f7f075de916a6"
        />
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
      </head>
      
      <body className="antialiased">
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
