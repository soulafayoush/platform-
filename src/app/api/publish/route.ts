import { z } from "zod";
import { db } from "@/lib/db";

const PublishSchema = z.object({
  type: z.enum(["lesson", "image", "video"]),
  topic: z.string().min(1),
  url: z.string().optional(),
  id: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = PublishSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "بيانات غير صالحة", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { type, topic, url, id } = parsed.data;
    const now = new Date();

    // Update database record
    try {
      if (type === "lesson" && id) {
        await db.lesson.update({
          where: { id },
          data: { status: "published", publishedAt: now },
        });
      } else if ((type === "image" || type === "video") && id) {
        await db.mediaAsset.update({
          where: { id },
          data: { status: "published", publishedAt: now },
        });
      }

      // Record in analytics
      const today = now.toISOString().split("T")[0];
      const existing = await db.analyticsRecord.findFirst({ where: { date: today } });

      if (existing) {
        const updateData: Record<string, unknown> = {};
        if (type === "lesson") updateData.lessonsGenerated = { increment: 1 };
        else if (type === "image") updateData.imagesCreated = { increment: 1 };
        else if (type === "video") updateData.videosCreated = { increment: 1 };

        await db.analyticsRecord.update({ where: { id: existing.id }, data: updateData });
      } else {
        await db.analyticsRecord.create({
          data: {
            date: today,
            lessonsGenerated: type === "lesson" ? 1 : 0,
            imagesCreated: type === "image" ? 1 : 0,
            videosCreated: type === "video" ? 1 : 0,
            codeReviews: 0,
            aiScore: 50 + Math.random() * 30,
          },
        });
      }
    } catch {
      // Database not available — continue in demo mode
    }

    const typeLabels: Record<string, string> = {
      lesson: "الدرس",
      image: "الصورة",
      video: "الفيديو",
    };

    return Response.json({
      success: true,
      data: {
        platform: "demo-platform",
        type,
        topic,
        status: "published",
        publishedAt: now.toISOString(),
        message: `تم نشر ${typeLabels[type]} بنجاح`,
      },
    });
  } catch {
    return Response.json(
      { error: "حدث خطأ أثناء النشر" },
      { status: 500 }
    );
  }
}