'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  Sparkles,
  BookOpen,
  FileText,
  HelpCircle,
  Code2,
  Send,
  RefreshCw,
  CheckCircle2,
  Loader2,
  Zap,
  Eye,
  Copy,
  Check,
  ChevronDown,
  AlertCircle,
  PartyPopper,
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// ─── Types ───────────────────────────────────────────────────────────────────

interface GeneratedData {
  topic: string;
  content: string;
  summary: string;
  quiz: string; // JSON string
  code: string;
  generatedAt: string;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

type StudioState = 'idle' | 'loading' | 'generated' | 'published';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function parseQuizJSON(raw: string): QuizQuestion[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch {
    return [];
  }
}

// ─── Sub-components ──────────────────────────────────────────────────────────

/** Cyberpunk-styled loading skeleton */
function LoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse" dir="rtl">
      {/* Header bar */}
      <div className="h-6 bg-slate-800/60 rounded-md w-2/3" />
      {/* Content lines */}
      <div className="space-y-2.5">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-4 bg-slate-800/40 rounded-sm"
            style={{ width: `${Math.max(50, 100 - i * 6)}%` }}
          />
        ))}
      </div>
      {/* Gap */}
      <div className="h-4" />
      {/* Second block */}
      <div className="h-5 bg-slate-800/50 rounded-md w-1/2" />
      <div className="space-y-2.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-4 bg-slate-800/40 rounded-sm"
            style={{ width: `${Math.max(40, 90 - i * 8)}%` }}
          />
        ))}
      </div>
    </div>
  );
}

/** Animated pulse dots for loading state */
function PulseDots() {
  return (
    <span className="inline-flex gap-1 items-center">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-cyan-400"
          style={{
            animation: 'pulse-glow 1.4s ease-in-out infinite',
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </span>
  );
}

/** Single quiz question component */
function QuizItem({
  question,
  index,
  answered,
  selectedOption,
  onSelectOption,
}: {
  question: QuizQuestion;
  index: number;
  answered: boolean;
  selectedOption: number | null;
  onSelectOption: (optIdx: number) => void;
}) {
  const isCorrect = selectedOption === question.correctAnswer;
  const showResult = answered && selectedOption !== null;

  return (
    <div
      className={cn(
        'rounded-xl border p-5 transition-all duration-300',
        showResult
          ? isCorrect
            ? 'border-emerald-400/40 bg-emerald-400/5'
            : 'border-red-400/40 bg-red-400/5'
          : 'border-cyan-400/15 bg-slate-900/50'
      )}
    >
      {/* Question header */}
      <div className="flex items-start gap-3 mb-4">
        <span className="flex items-center justify-center h-7 w-7 rounded-lg bg-cyan-400/10 text-cyan-400 text-sm font-bold shrink-0 mt-0.5">
          {index + 1}
        </span>
        <p className="text-slate-200 text-sm leading-relaxed font-medium">
          {question.question}
        </p>
      </div>

      {/* Options */}
      <div className="space-y-2 mr-10" dir="rtl">
        {question.options.map((option, optIdx) => {
          const isSelected = selectedOption === optIdx;
          const isAnswer = optIdx === question.correctAnswer;

          let optionStyle =
            'border-slate-700/50 bg-slate-800/40 hover:border-cyan-400/40 hover:bg-slate-800/70 cursor-pointer';

          if (showResult) {
            if (isAnswer) {
              optionStyle =
                'border-emerald-400/60 bg-emerald-400/10 cursor-default';
            } else if (isSelected && !isCorrect) {
              optionStyle =
                'border-red-400/60 bg-red-400/10 cursor-default';
            } else {
              optionStyle =
                'border-slate-700/30 bg-slate-800/20 cursor-default opacity-60';
            }
          } else if (isSelected) {
            optionStyle =
              'border-cyan-400/60 bg-cyan-400/10 cursor-pointer';
          }

          return (
            <button
              key={optIdx}
              type="button"
              disabled={answered}
              onClick={() => onSelectOption(optIdx)}
              className={cn(
                'w-full flex items-center gap-3 rounded-lg border px-4 py-3 text-sm text-slate-300 transition-all duration-200 text-right',
                optionStyle
              )}
            >
              <span
                className={cn(
                  'flex items-center justify-center h-6 w-6 rounded-md border text-xs font-bold shrink-0 transition-colors',
                  isSelected
                    ? 'border-cyan-400 bg-cyan-400 text-slate-950'
                    : showResult && isAnswer
                      ? 'border-emerald-400 bg-emerald-400 text-slate-950'
                      : showResult && isSelected
                        ? 'border-red-400 bg-red-400 text-white'
                        : 'border-slate-600 text-slate-500'
                )}
              >
                {showResult && isAnswer ? (
                  <CheckCircle2 className="size-3.5" />
                ) : showResult && isSelected && !isCorrect ? (
                  <AlertCircle className="size-3.5" />
                ) : (
                  String.fromCharCode(1571 + optIdx) // أ ب ت ث ...
                )}
              </span>
              <span className="flex-1">{option}</span>
            </button>
          );
        })}
      </div>

      {/* Result feedback */}
      {showResult && (
        <div
          className={cn(
            'mt-3 mr-10 flex items-center gap-2 text-xs font-medium',
            isCorrect ? 'text-emerald-400' : 'text-red-400'
          )}
        >
          {isCorrect ? (
            <>
              <CheckCircle2 className="size-3.5" />
              <span>إجابة صحيحة! أحسنت</span>
            </>
          ) : (
            <>
              <AlertCircle className="size-3.5" />
              <span>
                إجابة خاطئة. الإجابة الصحيحة:{' '}
                {question.options[question.correctAnswer]}
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function AIStudio() {
  // State
  const [topic, setTopic] = useState('');
  const [state, setState] = useState<StudioState>('idle');
  const [data, setData] = useState<GeneratedData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('explanation');

  // Quiz state
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Copy state
  const [copiedTab, setCopiedTab] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cleanup copy timer
  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // ── API: Generate Content ────────────────────────────────────────────────

  const handleGenerate = useCallback(async () => {
    const trimmed = topic.trim();
    if (!trimmed) return;

    setState('loading');
    setError(null);
    setData(null);
    setQuizQuestions([]);
    setQuizAnswers({});
    setQuizSubmitted(false);

    try {
      const res = await fetch('/api/generate-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: trimmed }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const json = await res.json();

      if (!json.success || !json.data) {
        throw new Error('فشل في توليد المحتوى');
      }

      const d = json.data as GeneratedData;
      setData(d);
      setQuizQuestions(parseQuizJSON(d.quiz));
      setState('generated');
      setActiveTab('explanation');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'حدث خطأ غير متوقع';
      setError(msg);
      setState('idle');
    }
  }, [topic]);

  // ── API: Publish ─────────────────────────────────────────────────────────

  const handlePublish = useCallback(async () => {
    if (!data) return;

    setState('loading');

    try {
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'lesson', topic: data.topic }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const json = await res.json();
      if (!json.success) {
        throw new Error('فشل في نشر المحتوى');
      }

      setState('published');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'حدث خطأ أثناء النشر';
      setError(msg);
      setState('generated');
    }
  }, [data]);

  // ── Regenerate ───────────────────────────────────────────────────────────

  const handleRegenerate = useCallback(() => {
    handleGenerate();
  }, [handleGenerate]);

  // ── Quiz Logic ───────────────────────────────────────────────────────────

  const handleSelectOption = useCallback(
    (qIdx: number, optIdx: number) => {
      if (quizSubmitted) return;
      setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
    },
    [quizSubmitted]
  );

  const handleSubmitQuiz = useCallback(() => {
    setQuizSubmitted(true);
  }, []);

  const quizScore = quizQuestions.reduce((score, q, idx) => {
    return quizAnswers[idx] === q.correctAnswer ? score + 1 : score;
  }, 0);

  // ── Copy to clipboard ────────────────────────────────────────────────────

  const handleCopy = useCallback(
    async (content: string, tab: string) => {
      try {
        await navigator.clipboard.writeText(content);
        setCopiedTab(tab);
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => setCopiedTab(null), 2000);
      } catch {
        // Silently fail on clipboard errors
      }
    },
    []
  );

  // ── Key down handler ─────────────────────────────────────────────────────

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey && state !== 'loading') {
        e.preventDefault();
        handleGenerate();
      }
    },
    [handleGenerate, state]
  );

  // ── Reset to start a new session ─────────────────────────────────────────

  const handleNewSession = useCallback(() => {
    setTopic('');
    setState('idle');
    setData(null);
    setError(null);
    setQuizQuestions([]);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setActiveTab('explanation');
  }, []);

  // ─── Render ─────────────────────────────────────────────────────────────

  const isLoading = state === 'loading';
  const isPublished = state === 'published';
  const hasContent = state === 'generated' || isPublished;
  const canGenerate = topic.trim().length > 0 && !isLoading;

  return (
    <div dir="rtl" className="w-full max-w-4xl mx-auto space-y-6">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 mb-2">
        <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-cyan-400/10 border border-cyan-400/20 neon-glow">
          <Sparkles className="size-5 text-cyan-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-cyan-400 neon-text">
            استوديو الذكاء الاصطناعي
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            أنشئ محتوى تعليمي تفاعلي بقوة الذكاء الاصطناعي
          </p>
        </div>
      </div>

      {/* ── Topic Input Section ─────────────────────────────────────────── */}
      <div
        className={cn(
          'bg-slate-900/80 border border-cyan-400/20 rounded-xl p-5 neon-glow scan-beam transition-all duration-300',
          isLoading && 'border-cyan-400/40'
        )}
      >
        <label
          htmlFor="topic-input"
          className="block text-sm font-medium text-slate-300 mb-3"
        >
          <span className="flex items-center gap-2">
            <Zap className="size-4 text-cyan-400" />
            موضوع الدرس
          </span>
        </label>
        <div className="flex gap-3">
          <input
            id="topic-input"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="مثال: مبادئ البرمجة الكائنية OOP"
            disabled={isLoading}
            className={cn(
              'flex-1 h-11 px-4 rounded-lg bg-slate-950/60 border text-slate-200 text-sm placeholder:text-slate-600',
              'transition-all duration-200 outline-none',
              'focus:border-cyan-400/60 focus:shadow-[0_0_15px_rgba(34,211,238,0.15)]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'border-cyan-400/20 hover:border-cyan-400/30'
            )}
          />
          <Button
            onClick={handleGenerate}
            disabled={!canGenerate}
            className={cn(
              'h-11 px-6 rounded-lg font-medium text-sm transition-all duration-200 gap-2',
              'bg-cyan-400 text-slate-950 hover:bg-cyan-300',
              'shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:shadow-[0_0_30px_rgba(34,211,238,0.4)]',
              'disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed'
            )}
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>جارٍ التوليد</span>
                <PulseDots />
              </>
            ) : (
              <>
                <Send className="size-4" />
                <span>توليد المحتوى</span>
              </>
            )}
          </Button>
        </div>

        {/* Error message */}
        {error && (
          <div className="mt-3 flex items-center gap-2 text-red-400 text-xs bg-red-400/5 border border-red-400/20 rounded-lg px-3 py-2">
            <AlertCircle className="size-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* ── Loading State ───────────────────────────────────────────────── */}
      {isLoading && (
        <div className="bg-slate-900/80 border border-cyan-400/20 rounded-xl p-6 neon-glow cyber-grid">
          <div className="flex items-center gap-2 mb-5">
            <Loader2 className="size-4 text-cyan-400 animate-spin" />
            <span className="text-sm font-medium text-cyan-400 neon-text">
              جارٍ توليد المحتوى
            </span>
            <PulseDots />
          </div>
          <LoadingSkeleton />
        </div>
      )}

      {/* ── Generated Content ───────────────────────────────────────────── */}
      {hasContent && data && (
        <div className="space-y-4">
          {/* Published banner */}
          {isPublished && (
            <div className="flex items-center gap-3 bg-emerald-400/5 border border-emerald-400/30 rounded-xl px-5 py-4">
              <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-emerald-400/10 shrink-0">
                <PartyPopper className="size-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-emerald-400">
                  تم النشر بنجاح!
                </p>
                <p className="text-xs text-emerald-400/60 mt-0.5">
                  تم نشر الدرس &quot;{data.topic}&quot; بنجاح ويمكن للطلاب
                  الوصول إليه الآن.
                </p>
              </div>
              <Button
                onClick={handleNewSession}
                variant="outline"
                size="sm"
                className="mr-auto border-emerald-400/30 text-emerald-400 hover:bg-emerald-400/10 hover:text-emerald-300"
              >
                <Sparkles className="size-3.5" />
                <span>درس جديد</span>
              </Button>
            </div>
          )}

          {/* Main content card */}
          <div
            className={cn(
              'bg-slate-900/80 border border-cyan-400/20 rounded-xl overflow-hidden neon-glow',
              isPublished && 'border-emerald-400/20'
            )}
          >
            {/* Card header */}
            <div className="px-5 py-4 border-b border-cyan-400/10 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <Eye className="size-4 text-cyan-400 shrink-0" />
                <h2 className="text-sm font-bold text-cyan-400 truncate neon-text">
                  {data.topic}
                </h2>
              </div>
              <span className="text-[11px] text-slate-600 shrink-0 font-mono" dir="ltr">
                {new Date(data.generatedAt).toLocaleTimeString('ar-EG', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>

            {/* Tabs */}
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="w-full"
            >
              <div className="px-5 pt-4 border-b border-cyan-400/10">
                <TabsList className="bg-slate-800/50 border border-cyan-400/10 rounded-lg h-10 p-1 w-full sm:w-auto">
                  <TabsTrigger
                    value="explanation"
                    className="rounded-md text-xs gap-1.5 data-[state=active]:bg-cyan-400/10 data-[state=active]:text-cyan-400 data-[state=active]:border-cyan-400/30 data-[state=active]:border text-slate-500"
                  >
                    <BookOpen className="size-3.5" />
                    <span>الشرح</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="summary"
                    className="rounded-md text-xs gap-1.5 data-[state=active]:bg-cyan-400/10 data-[state=active]:text-cyan-400 data-[state=active]:border-cyan-400/30 data-[state=active]:border text-slate-500"
                  >
                    <FileText className="size-3.5" />
                    <span>الملخص</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="quiz"
                    className="rounded-md text-xs gap-1.5 data-[state=active]:bg-cyan-400/10 data-[state=active]:text-cyan-400 data-[state=active]:border-cyan-400/30 data-[state=active]:border text-slate-500"
                  >
                    <HelpCircle className="size-3.5" />
                    <span>الكويز</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="code"
                    className="rounded-md text-xs gap-1.5 data-[state=active]:bg-cyan-400/10 data-[state=active]:text-cyan-400 data-[state=active]:border-cyan-400/30 data-[state=active]:border text-slate-500"
                  >
                    <Code2 className="size-3.5" />
                    <span>الكود</span>
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* ── Explanation Tab ─────────────────────────────────────── */}
              <TabsContent value="explanation">
                <div className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                      <BookOpen className="size-4 text-cyan-400" />
                      الشرح التفصيلي
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(data.content, 'explanation')
                      }
                      className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-cyan-400 transition-colors"
                    >
                      {copiedTab === 'explanation' ? (
                        <>
                          <Check className="size-3.5 text-emerald-400" />
                          <span className="text-emerald-400">تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" />
                          <span>نسخ</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div
                    className="prose prose-invert prose-sm max-w-none
                      [&_p]:text-slate-300 [&_p]:leading-7 [&_p]:mb-4
                      [&_h2]:text-cyan-400 [&_h2]:text-base [&_h2]:font-bold [&_h2]:mt-6 [&_h2]:mb-3
                      [&_h3]:text-slate-100 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:mt-5 [&_h3]:mb-2
                      [&_ul]:list-disc [&_ul]:mr-5 [&_ul]:text-slate-300 [&_ul]:space-y-1
                      [&_ol]:list-decimal [&_ol]:mr-5 [&_ol]:text-slate-300 [&_ol]:space-y-1
                      [&_li]:text-sm [&_li]:leading-7
                      [&_strong]:text-cyan-400 [&_strong]:font-semibold
                      [&_code]:text-cyan-300 [&_code]:bg-slate-800 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-xs
                      [&_pre]:cyber-code [&_pre]:my-4
                      [&_blockquote]:border-r-2 [&_blockquote]:border-cyan-400/40 [&_blockquote]:pr-4 [&_blockquote]:text-slate-400 [&_blockquote]:italic"
                    dangerouslySetInnerHTML={{
                      __html: data.content.replace(/\n/g, '<br/>'),
                    }}
                  />
                </div>
              </TabsContent>

              {/* ── Summary Tab ─────────────────────────────────────────── */}
              <TabsContent value="summary">
                <div className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                      <FileText className="size-4 text-cyan-400" />
                      ملخص الدرس
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(data.summary, 'summary')
                      }
                      className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-cyan-400 transition-colors"
                    >
                      {copiedTab === 'summary' ? (
                        <>
                          <Check className="size-3.5 text-emerald-400" />
                          <span className="text-emerald-400">تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" />
                          <span>نسخ</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="bg-slate-800/30 border border-cyan-400/10 rounded-lg p-4">
                    <p className="text-sm text-slate-300 leading-7 whitespace-pre-line">
                      {data.summary}
                    </p>
                  </div>
                </div>
              </TabsContent>

              {/* ── Quiz Tab ────────────────────────────────────────────── */}
              <TabsContent value="quiz">
                <div className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                      <HelpCircle className="size-4 text-cyan-400" />
                      اختبار سريع
                      {quizQuestions.length > 0 && (
                        <span className="text-xs font-normal text-slate-500 mr-1">
                          ({quizQuestions.length} أسئلة)
                        </span>
                      )}
                    </h3>
                  </div>

                  {quizQuestions.length === 0 ? (
                    <div className="text-center py-10">
                      <HelpCircle className="size-10 text-slate-700 mx-auto mb-3" />
                      <p className="text-sm text-slate-500">
                        لا توجد أسئلة متاحة لهذا الدرس
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Score bar (shown after submission) */}
                      {quizSubmitted && (
                        <div
                          className={cn(
                            'mb-5 rounded-xl border px-5 py-4 flex items-center gap-4',
                            quizScore === quizQuestions.length
                              ? 'border-emerald-400/30 bg-emerald-400/5'
                              : quizScore > 0
                                ? 'border-amber-400/30 bg-amber-400/5'
                                : 'border-red-400/30 bg-red-400/5'
                          )}
                        >
                          <div
                            className={cn(
                              'flex items-center justify-center h-12 w-12 rounded-full text-lg font-bold',
                              quizScore === quizQuestions.length
                                ? 'bg-emerald-400/10 text-emerald-400'
                                : quizScore > 0
                                  ? 'bg-amber-400/10 text-amber-400'
                                  : 'bg-red-400/10 text-red-400'
                            )}
                          >
                            {quizScore}/{quizQuestions.length}
                          </div>
                          <div>
                            <p
                              className={cn(
                                'text-sm font-semibold',
                                quizScore === quizQuestions.length
                                  ? 'text-emerald-400'
                                  : quizScore > 0
                                    ? 'text-amber-400'
                                    : 'text-red-400'
                              )}
                            >
                              {quizScore === quizQuestions.length
                                ? 'ممتاز! أجبت على جميع الأسئلة بشكل صحيح'
                                : quizScore > 0
                                  ? `أجبت على ${quizScore} من ${quizQuestions.length} بشكل صحيح`
                                  : 'لم تُجب على أي سؤال بشكل صحيح. حاول مرة أخرى!'}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                              يمكنك مراجعة الإجابات الصحيحة أدناه
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Questions */}
                      <div className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
                        {quizQuestions.map((q, idx) => (
                          <QuizItem
                            key={idx}
                            question={q}
                            index={idx}
                            answered={quizSubmitted}
                            selectedOption={quizAnswers[idx] ?? null}
                            onSelectOption={(optIdx) =>
                              handleSelectOption(idx, optIdx)
                            }
                          />
                        ))}
                      </div>

                      {/* Submit / Reset quiz */}
                      {!quizSubmitted && (
                        <div className="mt-5 flex items-center gap-3">
                          <Button
                            onClick={handleSubmitQuiz}
                            disabled={
                              Object.keys(quizAnswers).length !==
                              quizQuestions.length
                            }
                            className={cn(
                              'bg-cyan-400 text-slate-950 hover:bg-cyan-300 rounded-lg h-10 px-6 text-sm font-medium gap-2',
                              'shadow-[0_0_20px_rgba(34,211,238,0.3)]',
                              'disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed'
                            )}
                          >
                            <CheckCircle2 className="size-4" />
                            <span>تسليم الإجابات</span>
                          </Button>
                          <span className="text-xs text-slate-600">
                            {Object.keys(quizAnswers).length}/
                            {quizQuestions.length} تمت الإجابة
                          </span>
                        </div>
                      )}

                      {quizSubmitted && (
                        <Button
                          onClick={() => {
                            setQuizAnswers({});
                            setQuizSubmitted(false);
                          }}
                          variant="outline"
                          className="mt-4 rounded-lg border-cyan-400/20 text-slate-400 hover:text-cyan-400 hover:bg-cyan-400/5 hover:border-cyan-400/30 text-sm gap-2 h-9"
                        >
                          <RefreshCw className="size-3.5" />
                          <span>إعادة الاختبار</span>
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </TabsContent>

              {/* ── Code Tab ─────────────────────────────────────────────── */}
              <TabsContent value="code">
                <div className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                      <Code2 className="size-4 text-cyan-400" />
                      الكود البرمجي
                    </h3>
                    <button
                      type="button"
                      onClick={() => handleCopy(data.code, 'code')}
                      className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-cyan-400 transition-colors"
                    >
                      {copiedTab === 'code' ? (
                        <>
                          <Check className="size-3.5 text-emerald-400" />
                          <span className="text-emerald-400">تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" />
                          <span>نسخ</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="cyber-code max-h-[480px] overflow-y-auto text-slate-300 whitespace-pre-wrap break-words">
                    {data.code || '// لا يوجد كود متاح لهذا الدرس'}
                  </pre>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* ── Action Bar ──────────────────────────────────────────────── */}
          {!isPublished && (
            <div className="flex items-center gap-3 flex-wrap">
              <Button
                onClick={handlePublish}
                disabled={isLoading}
                className={cn(
                  'rounded-lg h-11 px-6 text-sm font-semibold gap-2 transition-all duration-300',
                  'bg-cyan-400 text-slate-950 hover:bg-cyan-300',
                  'shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:shadow-[0_0_35px_rgba(34,211,238,0.5)]',
                  'hover:scale-[1.02] active:scale-[0.98]',
                  'disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed disabled:hover:scale-100'
                )}
              >
                {isLoading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="size-4" />
                )}
                <span>اعتماد ونشر</span>
              </Button>
              <Button
                onClick={handleRegenerate}
                disabled={isLoading}
                variant="outline"
                className={cn(
                  'rounded-lg h-11 px-6 text-sm font-medium gap-2 transition-all duration-300',
                  'bg-slate-800 text-slate-300 border border-cyan-400/30',
                  'hover:bg-slate-700 hover:border-cyan-400/50 hover:text-cyan-400',
                  'disabled:opacity-40 disabled:cursor-not-allowed'
                )}
              >
                <RefreshCw
                  className={cn('size-4', isLoading && 'animate-spin')}
                />
                <span>إعادة التوليد</span>
              </Button>
            </div>
          )}
        </div>
      )}

      {/* ── Empty State ─────────────────────────────────────────────────── */}
      {state === 'idle' && !error && !data && (
        <div className="bg-slate-900/80 border border-cyan-400/20 rounded-xl neon-glow cyber-grid overflow-hidden">
          <div className="p-10 text-center space-y-4">
            <div className="relative inline-flex">
              <div className="h-20 w-20 rounded-2xl bg-cyan-400/5 border border-cyan-400/15 flex items-center justify-center">
                <Sparkles className="size-10 text-cyan-400/50" />
              </div>
              <div className="absolute -top-1 -left-1 h-3 w-3 rounded-full bg-cyan-400 status-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-400 mb-1">
                جاهز لإنشاء محتوى تعليمي
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                أدخل موضوع الدرس أعلاه وسيقوم الذكاء الاصطناعي بتوليد شرح
                تفصيلي وملخص واختبار تفاعلي وكود برمجي
              </p>
            </div>
            <div className="flex items-center justify-center gap-6 text-xs text-slate-600 pt-2">
              <span className="flex items-center gap-1.5">
                <BookOpen className="size-3.5 text-cyan-400/40" />
                شرح تفصيلي
              </span>
              <span className="flex items-center gap-1.5">
                <FileText className="size-3.5 text-cyan-400/40" />
                ملخص
              </span>
              <span className="flex items-center gap-1.5">
                <HelpCircle className="size-3.5 text-cyan-400/40" />
                كويز تفاعلي
              </span>
              <span className="flex items-center gap-1.5">
                <Code2 className="size-3.5 text-cyan-400/40" />
                كود برمجي
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}