import { z } from "zod";
import { db } from "@/lib/db";

const GenerateVideoSchema = z.object({
  topic: z.string().min(3, "الموضوع يجب أن يكون 3 أحرف على الأقل"),
  duration: z.number().optional().default(30),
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
    const thumbnailUrl = `https://picsum.photos/seed/${topic.replace(/\s/g, "-")}-video/640/360`;

    // Save to database
    let savedAsset = null;
    try {
      savedAsset = await db.mediaAsset.create({
        data: {
          type: "video",
          topic,
          url: "",
          status: "demo",
        },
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
        status: "demo",
        message: "وضع العرض التجريبي - لا حاجة لمفاتيح API",
        generatedAt: savedAsset?.createdAt ?? new Date().toISOString(),
      },
    });
  } catch {
    return Response.json(
      { error: "حدث خطأ أثناء توليد الفيديو" },
      { status: 500 }
    );
  }
}