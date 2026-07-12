import { isAIAvailable } from "@/lib/ai";
import { db } from "@/lib/db";

export async function GET() {
  const [ai, dbStatus] = await Promise.allSettled([
    isAIAvailable(),
    checkDatabase(),
  ]);

  return Response.json({
    success: true,
    data: {
      ai: ai.status === "fulfilled" && ai.value,
      database: dbStatus.status === "fulfilled" && dbStatus.value,
      version: "1.0.0",
    },
  });
}

async function checkDatabase(): Promise<boolean> {
  try {
    await db.analyticsRecord.findFirst({ take: 1 });
    return true;
  } catch {
    return false;
  }
}