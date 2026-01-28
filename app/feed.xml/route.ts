import { NextResponse } from "next/server";

export async function GET() {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>특목고 점수 & 합격률 계산기</title>
    <link>https://highschool-score.com</link>
    <description>특목고·과학고·외고 내신 점수 기반 합격 확률 계산기</description>

    <item>
      <title>특목고 합격 확률 계산기</title>
      <link>https://highschool-score.com</link>
      <description>내신 점수로 특목고 합격 가능성을 계산합니다.</description>
    </item>

    <item>
      <title>특목고 내신 점수 계산 가이드</title>
      <link>https://highschool-score.com/guide</link>
      <description>과학고·외고 합격을 위한 내신 관리 방법</description>
    </item>
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/rss+xml",
    },
  });
}
