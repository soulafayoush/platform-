import { z } from "zod";
import { db } from "@/lib/db";
import { isAIAvailable, getAI } from "@/lib/ai";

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
    let imageUrl: string;
    let source: string;

    const aiReady = await isAIAvailable();

    if (aiReady) {
      try {
        const openai = getAI();
        const response = await openai.images.generate({
          model: "dall-e-3",
          prompt: `Educational infographic about ${topic}, clean modern design with icons and diagrams, professional style, high quality, no text overlay`,
          n: 1,
          size: "1792x1024",
          quality: "standard",
        });

        imageUrl = response.data?.[0]?.url || "";
        if (imageUrl) {
          source = "ai";
        } else {
          throw new Error("No image URL returned");
        }
      } catch {
        // AI failed — use picsum fallback
        const seed = topic.replace(/\s/g, "-").slice(0, 30);
        imageUrl = `https://picsum.photos/seed/${seed}/800/500`;
        source = "fallback";
      }
    } else {
      const seed = topic.replace(/\s/g, "-").slice(0, 30);
      imageUrl = `https://picsum.photos/seed/${seed}/800/500`;
      source = "demo";
    }

    // Save to database
    let savedAsset: { id: string; createdAt: Date } | null = null;
    try {
      savedAsset = await db.mediaAsset.create({
        data: { type: "image", topic, url: imageUrl, status: "generated" },
      });
    } catch {
      // Database not available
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
        source,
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