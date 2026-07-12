import { db } from "@/lib/db";

// Generate mock data as fallback when DB is empty
function generateMockRecords(): Array<{
    date: string;
    lessonsGenerated: number;
    imagesCreated: number;
    videosCreated: number;
    codeReviews: number;
    aiScore: number;
  }> {
  const records: Array<{
    date: string;
    lessonsGenerated: number;
    imagesCreated: number;
    videosCreated: number;
    codeReviews: number;
    aiScore: number;
  }> = [];
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];
    const baseLessons = 3 + Math.floor(Math.random() * 5);
    const baseImages = baseLessons * (2 + Math.floor(Math.random() * 3));
    const baseVideos = Math.floor(baseLessons * (0.5 + Math.random()));
    const baseReviews = 2 + Math.floor(Math.random() * 8);
    const lessonScore = Math.min(100, baseLessons * 12 + Math.random() * 20);
    const mediaScore = Math.min(100, (baseImages + baseVideos * 3) * 4 + Math.random() * 15);
    const reviewScore = Math.min(100, baseReviews * 10 + Math.random() * 25);
    const aiScore = parseFloat(
      (lessonScore * 0.3 + mediaScore * 0.35 + reviewScore * 0.35).toFixed(1)
    );
    records.push({
      date: dateStr,
      lessonsGenerated: baseLessons,
      imagesCreated: baseImages,
      videosCreated: baseVideos,
      codeReviews: baseReviews,
      aiScore: Math.max(10, Math.min(98, aiScore)),
    });
  }
  return records;
}

function generateTopicLeaderboard() {
  return [
    { topic: "React Hooks", count: 47, growth: 12 },
    { topic: "TypeScript Basics", count: 42, growth: 8 },
    { topic: "Node.js APIs", count: 38, growth: 15 },
    { topic: "CSS Grid & Flexbox", count: 35, growth: -3 },
    { topic: "Python OOP", count: 31, growth: 6 },
    { topic: "Database Design", count: 28, growth: 10 },
    { topic: "Git Workflow", count: 25, growth: 2 },
    { topic: "REST APIs", count: 22, growth: -1 },
  ];
}

export async function GET() {
  let dailyRecords = generateMockRecords();

  // Try to read from database
  try {
    const dbRecords = await db.analyticsRecord.findMany({
      orderBy: { date: "asc" },
      take: 30,
    });

    if (dbRecords.length > 0) {
      dailyRecords = dbRecords.map((r) => ({
        date: r.date,
        lessonsGenerated: r.lessonsGenerated,
        imagesCreated: r.imagesCreated,
        videosCreated: r.videosCreated,
        codeReviews: r.codeReviews,
        aiScore: r.aiScore,
      }));
    }
  } catch {
    // Database not available — use mock data
  }

  const leaderboard = generateTopicLeaderboard();

  const totalLessons = dailyRecords.reduce((a, r) => a + r.lessonsGenerated, 0);
  const totalImages = dailyRecords.reduce((a, r) => a + r.imagesCreated, 0);
  const totalVideos = dailyRecords.reduce((a, r) => a + r.videosCreated, 0);
  const totalReviews = dailyRecords.reduce((a, r) => a + r.codeReviews, 0);
  const avgAiScore = parseFloat(
    (dailyRecords.reduce((a, r) => a + r.aiScore, 0) / dailyRecords.length).toFixed(1)
  );
  const latestScore = dailyRecords[dailyRecords.length - 1]?.aiScore ?? 0;

  const breakdown = [
    { category: "دروس مُولّدة", value: totalLessons, color: "#22d3ee", max: 200 },
    { category: "صور مُنشأة", value: totalImages, color: "#a78bfa", max: 600 },
    { category: "فيديوهات", value: totalVideos, color: "#34d399", max: 50 },
    { category: "مراجعات كود", value: totalReviews, color: "#f472b6", max: 200 },
  ];

  return Response.json({
    success: true,
    data: {
      summary: { totalLessons, totalImages, totalVideos, totalReviews, avgAiScore, latestScore },
      dailyRecords,
      topicLeaderboard: leaderboard,
      breakdown,
    },
  });
}