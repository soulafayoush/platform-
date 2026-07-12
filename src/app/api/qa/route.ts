import { z } from "zod";
import { isAIAvailable, getAI } from "@/lib/ai";

const QASchema = z.object({
  message: z.string().min(1).max(2000),
  history: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string(),
  })).optional().default([]),
});

const QA_SYSTEM_PROMPT = `أنت مساعد تعليمي ذكي في منصة EduPlatform. مهمتك الإجابة على أسئلة المتدربين بشكل دقيق ومفيد باللغة العربية.

القواعد:
- أجب بالعربية دائماً
- كن واضحاً ومختصراً
- أضف أمثلة عملية عندما يكون ذلك مناسباً
- إذا لم تكن متأكداً من الإجابة، قل ذلك بصراحة`;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = QASchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "بيانات غير صالحة", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { message, history } = parsed.data;
    const aiReady = await isAIAvailable();

    if (!aiReady) {
      return Response.json({
        success: true,
        data: {
          role: "assistant",
          content: "عذراً، المحطة الذكية غير متصلة بخدمة الذكاء الاصطناعي حالياً. تأكد من إعداد مفتاح OPENAI_API_KEY في إعدادات المشروع.",
          source: "unavailable",
        },
      });
    }

    try {
      const openai = getAI();

      const messages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
        { role: "system", content: QA_SYSTEM_PROMPT },
        ...history.slice(-10).map((h) => ({
          role: h.role as "user" | "assistant",
          content: h.content,
        })),
        { role: "user", content: message },
      ];

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages,
        temperature: 0.7,
      });

      const aiResponse = completion.choices[0]?.message?.content || "لم أتمكن من توليد إجابة.";

      return Response.json({
        success: true,
        data: {
          role: "assistant",
          content: aiResponse,
          source: "ai",
        },
      });
    } catch {
      return Response.json({
        success: true,
        data: {
          role: "assistant",
          content: "حدث خطأ أثناء معالجة سؤالك. يرجى المحاولة مرة أخرى.",
          source: "error",
        },
      });
    }
  } catch {
    return Response.json(
      { error: "حدث خطأ في المحطة الذكية" },
      { status: 500 }
    );
  }
}