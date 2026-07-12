import { z } from "zod";
import { db } from "@/lib/db";
import { isAIAvailable, getAI } from "@/lib/ai";

const GenerateTextSchema = z.object({
  topic: z.string().min(3, "الموضوع يجب أن يكون 3 أحرف على الأقل").max(200),
  language: z.string().optional().default("ar"),
});

const SYSTEM_PROMPT = `أنت مساعد تعليمي متخصص. مهمتك توليد محتوى تعليمي عالي الجودة باللغة العربية.

يجب أن تُرجع JSON بالشكل التالي فقط، بدون أي نص إضافي:
{
  "content": "الشرح التفصيلي كامل بالعربية مع عناوين markdown",
  "summary": "ملخص من 5-7 نقاط رئيسية",
  "quiz": [
    {"id": 1, "question": "السؤال", "options": ["أ", "ب", "ج", "د"], "correct": 0}
  ],
  "code": "كود برمجي TypeScript يوضح المفهوم مع تعليقات عربية"
}

القواعد:
- الشرح يجب أن يكون تفصيلياً مع أمثلة عملية
- الكويز يجب أن يحتوي 5 أسئلة متعددة الخيارات
- الكود يجب أن يكون TypeScript نظيف ومنظم
- كل شيء بالعربية`;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = GenerateTextSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "بيانات غير صالحة", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { topic } = parsed.data;

    // Try real AI generation
    const aiReady = await isAIAvailable();
    let content = "";
    let summary = "";
    let quiz = "[]";
    let code = "";
    let source: string;

    if (aiReady) {
      try {
        const openai = getAI();
        const completion = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            {
              role: "user",
              content: `ولّد محتوى تعليمي شامل عن: ${topic}. يجب أن يكون الشرح تفصيلياً مع أمثلة عملية، كويز من 5 أسئلة، وكود TypeScript.`,
            },
          ],
          temperature: 0.7,
          response_format: { type: "json_object" },
        });

        const raw = completion.choices[0]?.message?.content || "";

        // Try to parse as JSON
        try {
          const jsonMatch = raw.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            content = parsed.content || "";
            summary = parsed.summary || "";
            quiz = JSON.stringify(parsed.quiz || []);
            code = parsed.code || "";
          }
        } catch {
          // If JSON parsing fails, use raw text as content
          content = raw;
          summary = generateFallbackSummary(topic);
          quiz = generateFallbackQuiz(topic);
          code = generateFallbackCode(topic);
        }
        source = "ai";
      } catch {
        // AI failed — use mock
        content = generateMockContent(topic);
        summary = generateMockSummary(topic);
        quiz = generateMockQuiz(topic);
        code = generateMockCode(topic);
        source = "fallback";
      }
    } else {
      content = generateMockContent(topic);
      summary = generateMockSummary(topic);
      quiz = generateMockQuiz(topic);
      code = generateMockCode(topic);
      source = "demo";
    }

    // Save to database
    let savedLesson: { id: string; createdAt: Date } | null = null;
    try {
      savedLesson = await db.lesson.create({
        data: { topic, content, summary, quiz, code, status: "draft" },
      });
    } catch {
      // Database not available
    }

    return Response.json({
      success: true,
      data: {
        id: savedLesson?.id,
        topic,
        content,
        summary,
        quiz,
        code,
        status: "draft",
        source,
        generatedAt: savedLesson?.createdAt ?? new Date().toISOString(),
      },
    });
  } catch {
    return Response.json(
      { error: "حدث خطأ أثناء توليد المحتوى" },
      { status: 500 }
    );
  }
}

// ─── Fallback Generators ────────────────────────────────────────────────

function generateFallbackSummary(topic: string): string {
  return `ملخص الدرس: ${topic}\n\nالنقاط الرئيسية:\n• فهم المفاهيم الأساسية\n• التطبيق العملي\n• أفضل الممارسات\n• أمثلة عملية\n• أهمية الاختبار والتوثيق`;
}

function generateFallbackQuiz(topic: string): string {
  return JSON.stringify([
    { id: 1, question: `ما الهدف من استخدام ${topic}؟`, options: ["تحسين الأداء", "زيادة الحجم", "تعقيد التطوير", "تقليل المطورين"], correct: 0 },
    { id: 2, question: `أفضل ممارسة عند استخدام ${topic}؟`, options: ["تجنب الاختبارات", "كود نظيف ومنظم", "أسماء غامضة", "عدم المراجعة"], correct: 1 },
    { id: 3, question: `المرحلة الأولى لتطبيق ${topic}؟`, options: ["تنفيذ مباشر", "تحليل المتطلبات", "حذف الكود", "تغيير الأدوات"], correct: 1 },
    { id: 4, question: `كم عدد الأنواع الرئيسية؟`, options: ["واحد", "اثنان", "ثلاثة", "أربعة"], correct: 2 },
    { id: 5, question: `لماذا التوثيق مهم؟`, options: ["لزيادة الحجم", "لتسهيل الصيانة", "لإبطاء التطوير", "لا أهمية"], correct: 1 },
  ]);
}

function generateFallbackCode(topic: string): string {
  const safe = topic.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, "_");
  return `class ${safe}Manager {\n  private items: Map<string, any> = new Map();\n\n  addItem(key: string, value: any): void {\n    this.items.set(key, { value, createdAt: new Date().toISOString() });\n  }\n\n  getItem(key: string): any | undefined {\n    return this.items.get(key)?.value;\n  }\n}\n\nconst manager = new ${safe}Manager();\nmanager.addItem('example', { name: '${topic}' });`;
}

function generateMockContent(topic: string): string {
  return `# ${topic}\n\n## المقدمة\n${topic} يُعدّ من المفاهيم الأساسية في عالم البرمجة والتكنولوجيا. يُستخدم على نطاق واسع في تطوير التطبيقات الحديثة.\n\n## المفهوم الأساسي\nيتكون ${topic} من عدة عناصر أساسية تعمل معاً بشكل متكامل.\n\n## كيف يعمل؟\nتعتمد آلية عمل ${topic} على عدة مراحل متتابعة: التحليل، التصميم، ثم التنفيذ.\n\n## الأنواع\n1. **الأساسي** — أبسط التطبيقات\n2. **المتقدم** — ميزات إضافية\n3. **المتخصص** — استخدامات محددة\n\n## أفضل الممارسات\n- كتابة كود نظيف ومنظم\n- أسماء واضحة ووصفية\n- كتابة الاختبارات\n- التوثيق الجيد`;
}

function generateMockSummary(topic: string): string {
  return `ملخص الدرس: ${topic}\n\n• فهم المفاهيم الأساسية\n• التعرف على الأنواع المختلفة\n• تطبيق الأمثلة العملية\n• اتباع أفضل الممارسات\n• أهمية الاختبار والتوثيق`;
}

function generateMockQuiz(topic: string): string {
  return JSON.stringify([
    { id: 1, question: `ما الهدف الرئيسي من ${topic}؟`, options: ["تحسين الأداء", "زيادة الحجم", "تعقيد التطوير", "تقليل المطورين"], correct: 0 },
    { id: 2, question: `أفضل ممارسة عند استخدام ${topic}؟`, options: ["تجنب الاختبارات", "كود نظيف", "أسماء غامضة", "عدم المراجعة"], correct: 1 },
    { id: 3, question: `المرحلة الأولى؟`, options: ["تنفيذ مباشر", "تحليل المتطلبات", "حذف الكود", "تغيير الأدوات"], correct: 1 },
    { id: 4, question: `كم عدد الأنواع؟`, options: ["واحد", "اثنان", "ثلاثة", "أربعة"], correct: 2 },
    { id: 5, question: `لماذا التوثيق مهم؟`, options: ["لزيادة الحجم", "لتسهيل الصيانة", "لإبطاء التطوير", "لا أهمية"], correct: 1 },
  ]);
}

function generateMockCode(topic: string): string {
  const safe = topic.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, "_");
  return `// مثال عملي: ${topic}\nclass ${safe}Manager {\n  private items: Map<string, any> = new Map();\n  addItem(key: string, value: any): void {\n    if (this.items.has(key)) return;\n    this.items.set(key, { value, createdAt: new Date().toISOString(), status: 'active' });\n  }\n  getItem(key: string): any | undefined {\n    return this.items.get(key)?.value;\n  }\n  getActiveCount(): number {\n    return Array.from(this.items.values()).filter(i => i.status === 'active').length;\n  }\n}\nconst manager = new ${safe}Manager();\nmanager.addItem('example', { name: '${topic}', priority: 'high' });`;
}