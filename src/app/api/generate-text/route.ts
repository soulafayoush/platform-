import { z } from "zod";
import { db } from "@/lib/db";

const GenerateTextSchema = z.object({
  topic: z.string().min(3, "الموضوع يجب أن يكون 3 أحرف على الأقل").max(200),
  language: z.string().optional().default("ar"),
});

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

    const content = generateMockContent(topic);
    const summary = generateMockSummary(topic);
    const quiz = generateMockQuiz(topic);
    const code = generateMockCode(topic);

    // Save to database
    let savedLesson = null;
    try {
      savedLesson = await db.lesson.create({
        data: {
          topic,
          content,
          summary,
          quiz,
          code,
          status: "draft",
        },
      });
    } catch {
      // Database not available — continue in demo mode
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

// ─── Mock Content Generators ──────────────────────────────────────────

function generateMockContent(topic: string): string {
  return `# ${topic}

## المقدمة
${topic} يُعدّ من المفاهيم الأساسية في عالم البرمجة والتكنولوجيا. يُستخدم هذا المفهوم على نطاق واسع في تطوير التطبيقات الحديثة ويعتبر ركيزة مهمة لأي مطور يسعى لبناء أنظمة قوية وقابلة للتوسع. في هذا الدرس، سنتعمق في فهم الأساسيات والمبادئ التي يقوم عليها هذا المفهوم، مع أمثلة عملية توضح كيفية تطبيقه في سيناريوهات حقيقية.

## المفهوم الأساسي
يتكون ${topic} من عدة عناصر أساسية تعمل معاً بشكل متكامل. العنصر الأول هو الفهم النظري للمبادئ الأساسية، والذي يشمل المعرفة بالتعريفات والمصطلحات المستخدمة. العنصر الثاني هو التطبيق العملي، حيث يتعلم المطور كيفية استخدام الأدوات والتقنيات المتاحة لتحقيق النتائج المطلوبة. أما العنصر الثالث فهو التقييم والتحسين المستمر، والذي يضمن أن الكود المكتوب يلبي معايير الجودة والأداء العالية.

## كيف يعمل؟
تعتمد آلية عمل ${topic} على عدة مراحل متتابعة تبدأ من التحليل وتنتهي بالتنفيذ. في المرحلة الأولى، يتم تحليل المتطلبات وفهمها بشكل كامل لضمان أن الحل المقترح يغطي جميع الاحتياجات. ثم تأتي مرحلة التصميم، حيث يتم هيكلة الحل بشكل منظم وواضح. بعد ذلك تأتي مرحلة التنفيذ، والتي تتضمن كتابة الكود الفعلي واختباره للتأكد من صحته.

## الأنواع والتصنيفات
يوجد عدة أنواع رئيسية لـ ${topic}، لكل منها استخداماته ومميزاته الخاصة:

1. **النوع الأساسي**: يُستخدم في أبسط التطبيقات ويوفر الوظائف الأساسية المطلوبة. يتميز بالبساطة وسهولة الفهم، مما يجعله نقطة انطلاق مثالية للمبتدئين.

2. **النوع المتقدم**: يوفر ميزات إضافية مثل الأداء المحسّن والتوسع الأفضل. يستخدم في التطبيقات الكبيرة التي تتطلب معالجة عالية للأداء.

3. **النوع المتخصص**: مصمم للاستخدامات المحددة ويتضمن أدوات وتقنيات خاصة بمجال معين. مثالي للمشاريع التي تحتاج حلولاً مخصصة.

## أمثلة تطبيقية
لنأخذ مثالاً عملياً يوضح كيفية استخدام ${topic} في مشروع حقيقي. تخيل أننا نريد بناء نظام لإدارة المهام. نحتاج أولاً إلى تعريف هيكل البيانات الذي سيخزن المهام، ثم بناء واجهة المستخدم التي تتيح إضافة وتعديل وحذف المهام، وأخيراً ربط الواجهة مع منطق العمل لضمان أن كل شيء يعمل بشكل صحيح ومتسق.

## أفضل الممارسات
عند العمل مع ${topic}، من المهم اتباع أفضل الممارسات التالية:
- كتابة كود نظيف ومنظم وسهل القراءة
- استخدام أسماء واضحة ووصفية للمتغيرات والدوال
- كتابة الاختبارات لضمان جودة الكود
- توثيق الكود بشكل جيد
- مراجعة الكود بانتظام وتحسينه

## الخلاصة
في هذا الدرس تعلمنا أساسيات ${topic} وكيفية تطبيقه عملياً. الممارسة هي المفتاح الرئيسي لإتقان هذا المفهوم، لذلك ننصح بتطبيق الأمثلة المذكورة أعلاه والتجربة بأنفسكم لفهم أعمق وأشمل.`;
}

function generateMockSummary(topic: string): string {
  return `ملخص الدرس: ${topic}

النقاط الرئيسية:
• فهم المفاهيم الأساسية والمبادئ التي يقوم عليها ${topic}
• التعرف على الأنواع المختلفة وكيفية اختيار المناسب لكل حالة
• تطبيق الأمثلة العملية لبناء مشاريع حقيقية
• اتباع أفضل الممارسات لضمان جودة الكود والأداء
• أهمية الاختبار والتوثيق والمراجعة المستمرة`;
}

function generateMockQuiz(topic: string): string {
  return JSON.stringify([
    {
      id: 1,
      question: `ما هو الهدف الرئيسي من استخدام ${topic} في المشاريع البرمجية؟`,
      options: [
        "تحسين أداء التطبيق وجودة الكود",
        "زيادة حجم المشروع",
        "تعقيد عملية التطوير",
        "تقليل عدد المطورين"
      ],
      correct: 0,
    },
    {
      id: 2,
      question: `أي من التالي يعتبر من أفضل الممارسات عند استخدام ${topic}؟`,
      options: [
        "تجنب كتابة الاختبارات لتوفير الوقت",
        "كتابة كود نظيف ومنظم مع توثيق جيد",
        "استخدام أسماء غامضة للمتغيرات",
        "عدم مراجعة الكود بعد كتابته"
      ],
      correct: 1,
    },
    {
      id: 3,
      question: `ما هي المرحلة الأولى في تطبيق ${topic} عملياً؟`,
      options: [
        "التنفيذ المباشر بدون تخطيط",
        "تحليل المتطلبات وفهمها بشكل كامل",
        "حذف الكود القديم",
        "تغيير أدوات التطوير"
      ],
      correct: 1,
    },
    {
      id: 4,
      question: `كم عدد الأنواع الرئيسية لـ ${topic} التي تم ذكرها في الدرس؟`,
      options: ["نوع واحد", "نوعان", "ثلاثة أنواع", "أربعة أنواع"],
      correct: 2,
    },
    {
      id: 5,
      question: `لماذا يعتبر التوثيق مهماً عند العمل مع ${topic}؟`,
      options: [
        "لزيادة حجم المشروع فقط",
        "لتسهيل فهم الكود وصيانته لاحقاً",
        "لإبطاء عملية التطوير",
        "لا يوجد أهمية للتوثيق"
      ],
      correct: 1,
    },
  ]);
}

function generateMockCode(topic: string): string {
  const safeTopic = topic.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, "_");
  return `// مثال عملي: ${topic}
// هذا الكود يوضح المفاهيم الأساسية المشروحة في الدرس

class ${safeTopic}Manager {
  private items: Map<string, any> = new Map();

  // إضافة عنصر جديد
  addItem(key: string, value: any): void {
    if (this.items.has(key)) {
      console.warn(\`العنصر "\${key}" موجود بالفعل\`);
      return;
    }
    this.items.set(key, {
      value,
      createdAt: new Date().toISOString(),
      status: 'active'
    });
  }

  // استرجاع عنصر
  getItem(key: string): any | undefined {
    return this.items.get(key)?.value;
  }

  // تحديث عنصر
  updateItem(key: string, newValue: any): boolean {
    if (!this.items.has(key)) return false;
    const item = this.items.get(key)!;
    item.value = newValue;
    item.updatedAt = new Date().toISOString();
    return true;
  }

  // حذف عنصر
  removeItem(key: string): boolean {
    return this.items.delete(key);
  }

  // عرض جميع العناصر
  listItems(): string[] {
    return Array.from(this.items.keys());
  }

  // عدد العناصر النشطة
  getActiveCount(): number {
    return Array.from(this.items.values())
      .filter(item => item.status === 'active').length;
  }
}

// مثال على الاستخدام
const manager = new ${safeTopic}Manager();
manager.addItem('example', { name: '${topic}', priority: 'high' });
console.log(manager.getItem('example'));
console.log(\`Active items: \${manager.getActiveCount()}\`);`;
}