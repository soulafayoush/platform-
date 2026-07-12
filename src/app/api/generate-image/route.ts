import { z } from "zod";
import { db } from "@/lib/db";

const GenerateImageSchema = z.object({
  topic: z.string().min(3, "الموضوع يجب أن يكون 3 أحرف على الأقل"),
  style: z.string().optional().default("educational"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = GenerateImageSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "بيانات غير صالحة", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { topic, style } = parsed.data;
    const seed = topic.replace(/\s/g, "-").slice(0, 30);
    const imageUrl = `https://picsum.photos/seed/${seed}/800/500`;

    // Save to database
    let savedAsset = null;
    try {
      savedAsset = await db.mediaAsset.create({
        data: {
          type: "image",
          topic,
          url: imageUrl,
          status: "generated",
        },
      });
    } catch {
      // Database not available — continue in demo mode
    }

    return Response.json({
      success: true,
      data: {
        id: savedAsset?.id,
        topic,
        style,
        url: imageUrl,
        width: 800,
        height: 500,
        alt: `صورة تعليمية عن ${topic}`,
        generatedAt: savedAsset?.createdAt ?? new Date().toISOString(),
      },
    });
  } catch {
    return Response.json(
      { error: "حدث خطأ أثناء توليد الصورة" },
      { status: 500 }
    );
  }
}