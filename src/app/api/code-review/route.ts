import { z } from "zod";
import { db } from "@/lib/db";

const CodeReviewSchema = z.object({
  studentId: z.string().min(1),
});

// 15+ regex heuristic patterns for error detection
const codePatterns = [
  { pattern: /var\s+\w+/g, category: "bestPractices", issue: "استخدم const أو let بدلاً من var", severity: "warning" },
  { pattern: /console\.log\s*\(/g, category: "bestPractices", issue: "إزالة console.log قبل النشر", severity: "info" },
  { pattern: /eval\s*\(/g, category: "security", issue: "استخدام eval() يشكل خطراً أمنياً", severity: "critical" },
  { pattern: /innerHTML\s*=/g, category: "security", issue: "innerHTML عرضة لهجمات XSS", severity: "critical" },
  { pattern: /document\.write\s*\(/g, category: "security", issue: "document.write غير آمن", severity: "warning" },
  { pattern: /==(?!=)/g, category: "bestPractices", issue: "استخدم === بدلاً من ==", severity: "warning" },
  { pattern: /!=(?!=)/g, category: "bestPractices", issue: "استخدم !== بدلاً من !=", severity: "warning" },
  { pattern: /new\s+Array\(\)/g, category: "bestPractices", issue: "استخدم [] بدلاً من new Array()", severity: "info" },
  { pattern: /new\s+Object\(\)/g, category: "bestPractices", issue: "استخدم {} بدلاً من new Object()", severity: "info" },
  { pattern: /\.then\s*\(\s*function/g, category: "bestPractices", issue: "استخدم arrow functions مع promises", severity: "info" },
  { pattern: /function\s*\(\w*\)\s*\{[^}]{500,}\}/g, category: "cleanCode", issue: "دالة طويلة جداً - يُفضل تقسيمها", severity: "warning" },
  { pattern: /for\s*\(.*\)\s*\{[^}]{300,}\}/g, category: "performance", issue: "حلقة طويلة - تحقق من إمكانية تحسينها", severity: "warning" },
  { pattern: /<div[^>]*>[^<]{0,5}<\/div>/g, category: "accessibility", issue: "عنصر div فارغ - قد يحتاج محتوى أو aria-label", severity: "info" },
  { pattern: /onclick\s*=/g, category: "accessibility", issue: "استخدم event listeners بدلاً من inline handlers", severity: "warning" },
  { pattern: /<img[^>]*(?!alt=)[^>]*>/g, category: "accessibility", issue: "صورة بدون خاصية alt", severity: "warning" },
  { pattern: /TODO|FIXME|HACK/gi, category: "cleanCode", issue: "يوجد تعليقات TODO/FIXME تحتاج معالجة", severity: "info" },
  { pattern: /catch\s*\(\w*\)\s*\{\s*\}/g, category: "bestPractices", issue: "catch فارغ - يُفضل معالجة الأخطاء", severity: "warning" },
  { pattern: /\.\.\.\s*[{[]\s*[{[]/g, category: "performance", issue: "nested spread قد يؤثر على الأداء", severity: "info" },
];

// 8 Students with different quality levels
const students = [
  {
    id: "s1",
    name: "أحمد الشمري",
    level: "good",
    avatar: "AS",
    code: `// نظام إدارة المهام - أحمد الشمري
interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: Date;
}

class TaskManager {
  private tasks: Task[] = [];

  addTask(title: string): void {
    const task: Task = {
      id: crypto.randomUUID(),
      title,
      completed: false,
      createdAt: new Date(),
    };
    this.tasks.push(task);
  }

  toggleTask(id: string): boolean {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      return true;
    }
    return false;
  }

  getCompletedTasks(): Task[] {
    return this.tasks.filter(t => t.completed);
  }

  getPendingTasks(): Task[] {
    return this.tasks.filter(t => !t.completed);
  }
}

const manager = new TaskManager();
manager.addTask("تعلم TypeScript");
manager.addTask("بناء مشروع");
console.log(\`المهام المعلقة: \${manager.getPendingTasks().length}\`);`,
  },
  {
    id: "s2",
    name: "سارة العتيبي",
    level: "good",
    avatar: "SA",
    code: `// حاسبة علمية - سارة العتيبي
type Operation = 'add' | 'subtract' | 'multiply' | 'divide';

class ScientificCalculator {
  private history: Array<{ operation: Operation; a: number; b: number; result: number }> = [];

  calculate(operation: Operation, a: number, b: number): number {
    let result: number;
    switch (operation) {
      case 'add': result = a + b; break;
      case 'subtract': result = a - b; break;
      case 'multiply': result = a * b; break;
      case 'divide':
        if (b === 0) throw new Error("لا يمكن القسمة على صفر");
        result = a / b;
        break;
      default: throw new Error("عملية غير مدعومة");
    }
    this.history.push({ operation, a, b, result });
    return result;
  }

  getHistory(): ReadonlyArray<typeof this.history[0]> {
    return Object.freeze([...this.history]);
  }
}`,
  },
  {
    id: "s3",
    name: "خالد الدوسري",
    level: "medium",
    avatar: "KD",
    code: `// قائمة المنتجات - خالد الدوسري
var products = [];

function addProduct(name, price) {
  products.push({
    name: name,
    price: price,
    id: products.length + 1
  });
}

function getTotal() {
  var total = 0;
  for (var i = 0; i < products.length; i++) {
    total += products[i].price;
  }
  return total;
}

function showProducts() {
  for (var i = 0; i < products.length; i++) {
    console.log(products[i].name + ": " + products[i].price);
  }
}

addProduct("كتاب", 50);
addProduct("قلم", 10);
console.log("المجموع: " + getTotal());`,
  },
  {
    id: "s4",
    name: "نورة القحطاني",
    level: "medium",
    avatar: "NQ",
    code: `// نظام تسجيل الطلاب - نورة القحطاني
let students = [];

function registerStudent(name, email, age) {
  // TODO: إضافة التحقق من البيانات
  let student = {
    name: name,
    email: email,
    age: age
  };
  students.push(student);
  return student;
}

function findStudent(name) {
  for (let i = 0; i < students.length; i++) {
    if (students[i].name == name) {
      return students[i];
    }
  }
  return null;
}

function removeStudent(name) {
  // FIXME: لا يحذف سوى أول طالب
  for (let i = 0; i < students.length; i++) {
    if (students[i].name == name) {
      students.splice(i, 1);
      break;
    }
  }
}

registerStudent("أحمد", "ahmed@test.com", 22);
console.log(findStudent("أحمد"));`,
  },
  {
    id: "s5",
    name: "فهد الحربي",
    level: "poor",
    avatar: "FH",
    code: `// مشروع فهد - بدون تنظيم
var x = 10;
var y = 20;
var z = x + y;
console.log(z);

function doSomething(a, b, c, d, e) {
  var result = a + b + c + d + e;
  console.log("النتيجة: " + result);
  if (result > 100) {
    console.log("كبير");
  } else {
    console.log("صغير");
  }
  for (var i = 0; i < result; i++) {
    console.log(i);
  }
  return result;
}

doSomething(10, 20, 30, 40, 50);

var data = eval("({name: 'test', value: 123})");
document.write(data.name);`,
  },
  {
    id: "s6",
    name: "ريم المالكي",
    level: "good",
    avatar: "RM",
    code: `// نظام الملاحظات - ريم المالكي
interface Note {
  id: string;
  content: string;
  category: 'personal' | 'work' | 'study';
  tags: string[];
  createdAt: Date;
}

class NoteSystem {
  private notes: Map<string, Note> = new Map();

  createNote(content: string, category: Note['category'], tags: string[] = []): Note {
    const note: Note = {
      id: crypto.randomUUID(),
      content,
      category,
      tags: [...new Set(tags)],
      createdAt: new Date(),
    };
    this.notes.set(note.id, note);
    return note;
  }

  findByTag(tag: string): Note[] {
    return Array.from(this.notes.values()).filter(n => n.tags.includes(tag));
  }

  findByCategory(category: Note['category']): Note[] {
    return Array.from(this.notes.values()).filter(n => n.category === category);
  }
}`,
  },
  {
    id: "s7",
    name: "عمر الغامدي",
    level: "poor",
    avatar: "OG",
    code: `// عمر كود
function getData() {
  var data = new Array();
  data[0] = "عمر";
  data[1] = 25;
  data[2] = true;
  return data;
}

function processData(input) {
  var result = new Object();
  result.original = input;
  result.uppercase = input.toUpperCase();
  result.length = input.length;
  return result;
}

var myData = getData();
console.log(myData);

var processed = processData("hello world");

function showError(msg) {
  document.getElementById("error").innerHTML = msg;
  onclick = function() { alert("clicked"); };
}`,
  },
  {
    id: "s8",
    name: "لمى الزهراني",
    level: "medium",
    avatar: "LZ",
    code: `// محلل النصوص - لمى الزهراني
class TextAnalyzer {
  constructor(text) {
    this.text = text;
    this.words = [];
    this.charCount = 0;
  }

  analyze() {
    this.words = this.text.split(' ');
    this.charCount = this.text.length;
    return {
      wordCount: this.words.length,
      charCount: this.charCount,
      uniqueWords: [...new Set(this.words)].length
    };
  }

  findMostFrequent() {
    let freq = {};
    for (let i = 0; i < this.words.length; i++) {
      let word = this.words[i].toLowerCase();
      freq[word] = (freq[word] || 0) + 1;
    }
    return freq;
  }
}

let analyzer = new TextAnalyzer("مرحبا بالعالم مرحبا");
console.log(analyzer.analyze());`,
  },
];

function analyzeCode(code: string) {
  const issues: Array<{
    pattern: string;
    category: string;
    issue: string;
    severity: string;
    line?: number;
  }> = [];
  const lines = code.split("\n");

  for (const cp of codePatterns) {
    const matches = code.match(cp.pattern);
    if (matches) {
      for (const match of matches) {
        const lineIndex = lines.findIndex((l) => l.includes(match.substring(0, 20)));
        issues.push({
          pattern: match.substring(0, 30),
          category: cp.category,
          issue: cp.issue,
          severity: cp.severity,
          line: lineIndex >= 0 ? lineIndex + 1 : undefined,
        });
      }
    }
  }

  // Calculate scores per category
  const categoryScores: Record<string, number> = {
    cleanCode: 100,
    performance: 100,
    accessibility: 100,
    security: 100,
    bestPractices: 100,
  };

  const severityPenalty = { critical: 20, warning: 10, info: 3 };

  for (const issue of issues) {
    const penalty = severityPenalty[issue.severity as keyof typeof severityPenalty] || 5;
    categoryScores[issue.category] = Math.max(0, categoryScores[issue.category] - penalty);
  }

  // Factor in code length and complexity
  const lineCount = lines.length;
  const complexityFactor = Math.max(0.8, 1 - (lineCount > 50 ? (lineCount - 50) * 0.002 : 0));

  const finalScores: Record<string, number> = {};
  for (const [cat, score] of Object.entries(categoryScores)) {
    finalScores[cat] = Math.round(score * complexityFactor);
  }

  const overallScore = Math.round(
    Object.values(finalScores).reduce((a, b) => a + b, 0) / 5
  );

  return { issues, scores: finalScores, overallScore };
}

function generateImprovedCode(code: string, issues: Array<{ pattern: string; issue: string; severity: string }>): string {
  let improved = code;
  // Apply basic improvements
  improved = improved.replace(/\bvar\b/g, "const");
  improved = improved.replace(/==(?!=)/g, "===");
  improved = improved.replace(/!=(?!=)/g, "!==");
  improved = improved.replace(/new Array\(\)/g, "[]");
  improved = improved.replace(/new Object\(\)/g, "{}");
  improved = improved.replace(/eval\s*\([^)]*\)/g, "/* eval removed for security */ JSON.parse('{}')");
  improved = improved.replace(/document\.write\s*\([^)]*\)/g, "/* document.write replaced */ element.textContent = '...'");
  return improved;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CodeReviewSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "بيانات غير صالحة", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { studentId } = parsed.data;
    const student = students.find((s) => s.id === studentId);

    if (!student) {
      return Response.json(
        { error: "الطالب غير موجود" },
        { status: 404 }
      );
    }

    const { issues, scores, overallScore } = analyzeCode(student.code);
    const improvedCode = generateImprovedCode(student.code, issues);

    // Save review to database
    try {
      await db.studentSubmission.create({
        data: {
          studentName: student.name,
          studentLevel: student.level,
          code: student.code,
          language: "javascript",
          status: "reviewed",
          cleanCodeScore: scores.cleanCode,
          performanceScore: scores.performance,
          accessibilityScore: scores.accessibility,
          securityScore: scores.security,
          bestPracticesScore: scores.bestPractices,
          overallScore,
          reviewNotes: issues.map(i => `[${i.severity}] ${i.issue}`).join("\n"),
          improvedCode,
        },
      });

      // Update analytics
      const today = new Date().toISOString().split("T")[0];
      const existing = await db.analyticsRecord.findFirst({ where: { date: today } });
      if (existing) {
        await db.analyticsRecord.update({
          where: { id: existing.id },
          data: { codeReviews: { increment: 1 } },
        });
      } else {
        await db.analyticsRecord.create({
          data: { date: today, lessonsGenerated: 0, imagesCreated: 0, videosCreated: 0, codeReviews: 1, aiScore: 50 + Math.random() * 30 },
        });
      }
    } catch {
      // Database not available
    }

    return Response.json({
      success: true,
      data: {
        student: {
          id: student.id,
          name: student.name,
          level: student.level,
          avatar: student.avatar,
        },
        originalCode: student.code,
        improvedCode,
        scores,
        overallScore,
        issues,
        reviewedAt: new Date().toISOString(),
      },
    });
  } catch {
    return Response.json(
      { error: "حدث خطأ أثناء مراجعة الكود" },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Return all students list
  const studentList = students.map((s) => ({
    id: s.id,
    name: s.name,
    level: s.level,
    avatar: s.avatar,
    codePreview: s.code.split("\n").slice(0, 3).join("\n"),
  }));

  return Response.json({
    success: true,
    data: studentList,
  });
}