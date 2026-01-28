import { NextResponse } from "next/server";

export async function GET() {
  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>특목고 점수 & 합격률 계산기</title>
    <link>https://highschool-score.com</link>
    <description>특목고·과학고·외고 내신 점수 기반 합격 확률 계산기</description>
    <language>ko</language>

    <item>
      <title>특목고 합격 확률 계산기</title>
      <link>https://highschool-score.com</link>
      <guid>https://highschool-score.com/</guid>
      <description>내신 점수로 특목고 합격 가능성을 계산합니다.</description>
    </item>

    <item>
      <title>과학고·외고 내신 점수 계산 방법</title>
      <link>https://highschool-score.com/guide</link>
      <guid>https://highschool-score.com/guide</guid>
      <description>과학고·외고 합격을 위한 내신 관리 가이드</description>
    </item>

  </channel>
</rss>`;

  return new NextResponse(rss, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
