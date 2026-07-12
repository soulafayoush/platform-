import { z } from "zod";
import { db } from "@/lib/db";

const GenerateVideoSchema = z.object({
  topic: z.string().min(3, "الموضوع يجب أن يكون 3 أحرف على الأقل"),
  duration: z.number().optional().default(5),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = GenerateVideoSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "بيانات غير صالحة", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { topic, duration } = parsed.data;

    const seed = topic.replace(/\s/g, "-").slice(0, 30);
    const thumbnailUrl = `https://picsum.photos/seed/${seed}-video/640/360`;

    // Save to database
    let savedAsset: { id: string; createdAt: Date } | null = null;
    try {
      savedAsset = await db.mediaAsset.create({
        data: { type: "video", topic, url: "", status: "demo" },
      });
    } catch {
      // Database not available
    }

    return Response.json({
      success: true,
      data: {
        id: savedAsset?.id,
        topic,
        duration,
        url: null,
        thumbnailUrl,
        status: "coming_soon",
        source: "placeholder",
        message: "توليد الفيديو التعليمي قادم قريباً — هذه الميزة قيد التطوير",
        generatedAt: savedAsset?.createdAt ?? new Date().toISOString(),
      },
    });
  } catch {
    return Response.json(
      { error: "حدث خطأ أثناء معالجة طلب الفيديو" },
      { status: 500 }
    );
  }
}