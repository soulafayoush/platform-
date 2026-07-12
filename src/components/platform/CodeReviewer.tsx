'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  User,
  Code2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  ArrowLeft,
  ShieldCheck,
  RotateCcw,
  Ban,
  Loader2,
  Sparkles,
  FileCode,
  Bug,
  Zap,
  Eye,
  Terminal,
  ChevronLeft,
} from 'lucide-react';

/* ───────────────────── Types ───────────────────── */

interface Student {
  id: string;
  name: string;
  level: 'good' | 'medium' | 'poor';
  avatar?: string;
  codePreview: string;
}

interface Issue {
  pattern: string;
  category: string;
  issue: string;
  severity: 'critical' | 'warning' | 'info';
  line: number;
}

interface Scores {
  cleanCode: number;
  performance: number;
  accessibility: number;
  security: number;
  bestPractices: number;
}

interface ReviewData {
  student: Student;
  originalCode: string;
  improvedCode: string;
  scores: Scores;
  overallScore: number;
  issues: Issue[];
  reviewedAt: string;
}

type ActionStatus = 'approve' | 'revision' | 'reject' | null;

/* ───────────────────── Constants ───────────────────── */

const LEVEL_CONFIG = {
  good: {
    label: 'ممتاز',
    color: 'text-emerald-400',
    bg: 'bg-emerald-400/15',
    border: 'border-emerald-400/30',
    avatar: 'bg-emerald-400/20 ring-emerald-400/40',
    ring: 'ring-2',
  },
  medium: {
    label: 'متوسط',
    color: 'text-amber-400',
    bg: 'bg-amber-400/15',
    border: 'border-amber-400/30',
    avatar: 'bg-amber-400/20 ring-amber-400/40',
    ring: 'ring-2',
  },
  poor: {
    label: 'يحتاج تحسين',
    color: 'text-red-400',
    bg: 'bg-red-400/15',
    border: 'border-red-400/30',
    avatar: 'bg-red-400/20 ring-red-400/40',
    ring: 'ring-2',
  },
} as const;

const SEVERITY_CONFIG = {
  critical: {
    label: 'حرج',
    icon: XCircle,
    color: 'text-red-400',
    bg: 'bg-red-400/15',
    border: 'border-red-400/30',
  },
  warning: {
    label: 'تحذير',
    icon: AlertTriangle,
    color: 'text-amber-400',
    bg: 'bg-amber-400/15',
    border: 'border-amber-400/30',
  },
  info: {
    label: 'ملاحظة',
    icon: Info,
    color: 'text-blue-400',
    bg: 'bg-blue-400/15',
    border: 'border-blue-400/30',
  },
} as const;

const CATEGORY_LABELS: { key: keyof Scores; label: string; icon: React.ElementType }[] = [
  { key: 'cleanCode', label: 'نظافة الكود', icon: Sparkles },
  { key: 'performance', label: 'الأداء', icon: Zap },
  { key: 'accessibility', label: 'إمكانية الوصول', icon: Eye },
  { key: 'security', label: 'الأمان', icon: ShieldCheck },
  { key: 'bestPractices', label: 'أفضل الممارسات', icon: FileCode },
];

const CIRCUMFERENCE = 2 * Math.PI * 45; // ≈ 283

/* ───────────────────── Helpers ───────────────────── */

function getScoreColor(score: number): string {
  if (score >= 80) return '#34d399';
  if (score >= 60) return '#fbbf24';
  return '#f87171';
}

function getScoreColorClass(score: number): string {
  if (score >= 80) return 'text-emerald-400';
  if (score >= 60) return 'text-amber-400';
  return 'text-red-400';
}

function getBarColor(score: number): string {
  if (score >= 80) return 'bg-emerald-400';
  if (score >= 60) return 'bg-amber-400';
  return 'bg-red-400';
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function getFirstLines(code: string, count: number = 3): string[] {
  return code.split('\n').slice(0, count).filter(Boolean);
}

/* ───────────────────── Sub‑components ───────────────────── */

function SkeletonCard() {
  return (
    <div className="bg-slate-900/80 border border-cyan-400/20 rounded-xl p-4 animate-pulse">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-slate-800" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-24 bg-slate-800 rounded" />
          <div className="h-2 w-16 bg-slate-800 rounded" />
        </div>
      </div>
      <div className="space-y-1.5 mb-3">
        <div className="h-2 w-full bg-slate-800 rounded" />
        <div className="h-2 w-4/5 bg-slate-800 rounded" />
        <div className="h-2 w-3/5 bg-slate-800 rounded" />
      </div>
      <div className="h-8 w-full bg-slate-800 rounded-lg" />
    </div>
  );
}

function ScoreRing({ score }: { score: number }) {
  const offset = CIRCUMFERENCE - (score / 100) * CIRCUMFERENCE;
  const color = getScoreColor(score);

  return (
    <div className="relative flex items-center justify-center w-32 h-32">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        {/* Background ring */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="rgba(34, 211, 238, 0.1)"
          strokeWidth="6"
        />
        {/* Score ring */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          className="animate-ring-fill"
          style={{
            filter: `drop-shadow(0 0 6px ${color}80)`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-3xl font-bold ${getScoreColorClass(score)}`}>
          {score}
        </span>
        <span className="text-[10px] text-slate-500 mt-0.5">/ 100</span>
      </div>
    </div>
  );
}

function CategoryBar({
  label,
  score,
  icon: Icon,
}: {
  label: string;
  score: number;
  icon: React.ElementType;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2 text-slate-300">
          <Icon className="w-3.5 h-3.5 text-cyan-400/70" />
          <span>{label}</span>
        </div>
        <span className={`font-mono font-semibold text-xs ${getScoreColorClass(score)}`}>
          {score}%
        </span>
      </div>
      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-out ${getBarColor(score)}`}
          style={{
            width: `${score}%`,
            boxShadow: `0 0 8px ${score >= 80 ? '#34d39960' : score >= 60 ? '#fbbf2460' : '#f8717160'}`,
          }}
        />
      </div>
    </div>
  );
}

function IssueCard({ issue }: { issue: Issue }) {
  const config = SEVERITY_CONFIG[issue.severity];
  const Icon = config.icon;

  return (
    <div className={`flex items-start gap-3 p-3 rounded-lg border ${config.bg} ${config.border} transition-all`}>
      <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${config.color}`} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className={`text-[11px] font-bold uppercase tracking-wider ${config.color}`}>
            {config.label}
          </span>
          <span className="text-[11px] text-slate-500">•</span>
          <span className="text-[11px] text-slate-400">{issue.category}</span>
          <span className="text-[11px] text-slate-500 mr-auto" dir="ltr">
            سطر {issue.line}
          </span>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">{issue.issue}</p>
      </div>
    </div>
  );
}

function CodeBlock({
  code,
  title,
  icon: Icon,
}: {
  code: string;
  title: string;
  icon: React.ElementType;
}) {
  return (
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2 mb-2 px-1">
        <Icon className="w-3.5 h-3.5 text-cyan-400/70" />
        <span className="text-sm font-medium text-slate-300">{title}</span>
      </div>
      <div className="cyber-code max-h-72 overflow-y-auto">
        <pre className="whitespace-pre-wrap break-words text-slate-300">
          {code.split('\n').map((line, i) => (
            <div key={i} className="flex gap-3">
              <span
                className="text-slate-600 select-none text-right shrink-0"
                style={{ minWidth: '2rem' }}
                dir="ltr"
              >
                {i + 1}
              </span>
              <span className="flex-1">{line || ' '}</span>
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}

function Toast({
  status,
  onClose,
}: {
  status: ActionStatus;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [status, onClose]);

  if (!status) return null;

  const config = {
    approve: {
      label: 'تم اعتماد الكود بنجاح',
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bg: 'bg-emerald-400/10 border-emerald-400/30',
      iconBg: 'bg-emerald-400/20',
    },
    revision: {
      label: 'تم طلب مراجعة الكود',
      icon: RotateCcw,
      color: 'text-amber-400',
      bg: 'bg-amber-400/10 border-amber-400/30',
      iconBg: 'bg-amber-400/20',
    },
    reject: {
      label: 'تم رفض الكود',
      icon: Ban,
      color: 'text-red-400',
      bg: 'bg-red-400/10 border-red-400/30',
      iconBg: 'bg-red-400/20',
    },
  }[status];

  const Icon = config.icon;

  return (
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-xl border ${config.bg} backdrop-blur-sm shadow-lg`}
      style={{
        animation: 'float 0.4s ease-out',
      }}
    >
      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${config.iconBg}`}>
        <Icon className={`w-4 h-4 ${config.color}`} />
      </div>
      <span className={`text-sm font-medium ${config.color}`}>{config.label}</span>
      <button
        onClick={onClose}
        className="mr-2 text-slate-500 hover:text-slate-300 transition-colors"
        aria-label="إغلاق"
      >
        <XCircle className="w-4 h-4" />
      </button>
    </div>
  );
}

/* ───────────────────── Student Grid ───────────────────── */

function StudentGrid({
  students,
  isLoading,
  onSelect,
}: {
  students: Student[];
  isLoading: boolean;
  onSelect: (student: Student) => void;
}) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {students.map((student) => {
        const level = LEVEL_CONFIG[student.level];
        const initials = getInitials(student.name);
        const codeLines = getFirstLines(student.codePreview);

        return (
          <div
            key={student.id}
            className="group bg-slate-900/80 border border-cyan-400/20 rounded-xl p-4 hover-glow scan-beam cursor-pointer transition-all"
            onClick={() => onSelect(student)}
          >
            {/* Header */}
            <div className="flex items-center gap-3 mb-3">
              <div
                className={`w-10 h-10 rounded-full ${level.avatar} ${level.ring} flex items-center justify-center shrink-0`}
              >
                <span className={`text-sm font-bold ${level.color}`}>{initials}</span>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-slate-200 truncate">
                  {student.name}
                </h3>
                <span
                  className={`inline-flex items-center text-[11px] px-2 py-0.5 rounded-full border mt-1 ${level.bg} ${level.color} ${level.border}`}
                >
                  {level.label}
                </span>
              </div>
            </div>

            {/* Code Preview */}
            <div className="mb-3 rounded-lg bg-slate-950/60 border border-slate-800/60 p-2.5">
              {codeLines.map((line, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2"
                  dir="ltr"
                >
                  <span className="text-[10px] text-slate-600 select-none w-4 text-right shrink-0">
                    {i + 1}
                  </span>
                  <code className="text-[11px] text-slate-500 truncate font-mono">
                    {line}
                  </code>
                </div>
              ))}
              {codeLines.length === 0 && (
                <span className="text-[11px] text-slate-600 italic">لا يوجد كود</span>
              )}
            </div>

            {/* Review Button */}
            <button
              className="w-full h-8 rounded-lg bg-cyan-400 text-slate-950 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-cyan-300 transition-all active:scale-[0.98]"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(student);
              }}
            >
              <Eye className="w-3.5 h-3.5" />
              مراجعة
            </button>
          </div>
        );
      })}
    </div>
  );
}

/* ───────────────────── Review View ───────────────────── */

function ReviewView({
  reviewData,
  isLoading,
  onBack,
  onAction,
}: {
  reviewData: ReviewData | null;
  isLoading: boolean;
  onBack: () => void;
  onAction: (action: ActionStatus) => void;
}) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="relative">
          <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
          <div className="absolute inset-0 rounded-full animate-ping bg-cyan-400/10" />
        </div>
        <div className="text-center space-y-1">
          <p className="text-cyan-400 font-semibold neon-text">جارٍ تحليل الكود...</p>
          <p className="text-sm text-slate-500">يتم فحص الكود باستخدام الذكاء الاصطناعي</p>
        </div>
        {/* Animated scan lines */}
        <div className="w-64 h-1 bg-slate-900 rounded-full overflow-hidden mt-2">
          <div
            className="h-full bg-gradient-to-l from-transparent via-cyan-400 to-transparent"
            style={{
              animation: 'scan-beam 1.5s ease-in-out infinite',
              width: '60%',
            }}
          />
        </div>
      </div>
    );
  }

  if (!reviewData) return null;

  const { student, originalCode, improvedCode, scores, overallScore, issues, reviewedAt } = reviewData;
  const level = LEVEL_CONFIG[student.level];
  const initials = getInitials(student.name);

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400 transition-colors group"
        >
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          العودة للقائمة
        </button>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Terminal className="w-3.5 h-3.5" />
          <span dir="ltr">{new Date(reviewedAt).toLocaleString('ar-EG')}</span>
        </div>
      </div>

      {/* ── Student Info Card ── */}
      <div className="bg-slate-900/80 border border-cyan-400/20 rounded-xl p-5 neon-glow scan-beam">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          {/* Avatar */}
          <div
            className={`w-16 h-16 rounded-full ${level.avatar} ${level.ring} flex items-center justify-center shrink-0`}
          >
            <span className={`text-xl font-bold ${level.color}`}>{initials}</span>
          </div>

          {/* Info */}
          <div className="flex-1 text-center sm:text-right">
            <h2 className="text-xl font-bold text-slate-100 mb-1">{student.name}</h2>
            <span
              className={`inline-flex items-center text-xs px-3 py-1 rounded-full border ${level.bg} ${level.color} ${level.border}`}
            >
              {level.label}
            </span>
          </div>

          {/* Score Ring */}
          <div className="shrink-0">
            <ScoreRing score={overallScore} />
          </div>
        </div>
      </div>

      {/* ── Category Scores ── */}
      <div className="bg-slate-900/80 border border-cyan-400/20 rounded-xl p-5">
        <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
          <BarChart3Icon className="w-4 h-4 text-cyan-400" />
          تقييم الفئات
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          {CATEGORY_LABELS.map((cat) => (
            <CategoryBar
              key={cat.key}
              label={cat.label}
              score={scores[cat.key]}
              icon={cat.icon}
            />
          ))}
        </div>
      </div>

      {/* ── Issues ── */}
      <div className="bg-slate-900/80 border border-cyan-400/20 rounded-xl p-5">
        <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
          <Bug className="w-4 h-4 text-cyan-400" />
          المشاكل المكتشفة
          <span className="text-xs font-normal text-slate-500 mr-auto">
            {issues.length} مشكلة
          </span>
        </h3>
        <div className="space-y-2.5 max-h-72 overflow-y-auto">
          {issues.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-400/60" />
              <p className="text-sm">لم يتم اكتشاف مشاكل</p>
            </div>
          ) : (
            issues.map((issue, i) => <IssueCard key={i} issue={issue} />)
          )}
        </div>
      </div>

      {/* ── Code Diff ── */}
      <div className="bg-slate-900/80 border border-cyan-400/20 rounded-xl p-5">
        <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
          <Code2 className="w-4 h-4 text-cyan-400" />
          مقارنة الكود
        </h3>
        <div className="flex flex-col lg:flex-row gap-4">
          <CodeBlock code={originalCode} title="قبل التعديل" icon={FileCode} />
          <CodeBlock code={improvedCode} title="بعد التعديل" icon={CheckCircle2} />
        </div>
      </div>

      {/* ── Action Buttons ── */}
      <div className="flex flex-wrap gap-3 justify-center pt-2 pb-4">
        <button
          onClick={() => onAction('approve')}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 text-white font-semibold text-sm hover:bg-emerald-400 transition-all active:scale-[0.97] shadow-lg shadow-emerald-500/20"
        >
          <CheckCircle2 className="w-4 h-4" />
          اعتماد
        </button>
        <button
          onClick={() => onAction('revision')}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 text-white font-semibold text-sm hover:bg-amber-400 transition-all active:scale-[0.97] shadow-lg shadow-amber-500/20"
        >
          <RotateCcw className="w-4 h-4" />
          طلب مراجعة
        </button>
        <button
          onClick={() => onAction('reject')}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-red-500 text-white font-semibold text-sm hover:bg-red-400 transition-all active:scale-[0.97] shadow-lg shadow-red-500/20"
        >
          <Ban className="w-4 h-4" />
          رفض
        </button>
      </div>
    </div>
  );
}

/* ───────────────────── BarChart3 icon stand-in ───────────────────── */

function BarChart3Icon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 3v18h18" />
      <path d="M18 17V9" />
      <path d="M13 17V5" />
      <path d="M8 17v-3" />
    </svg>
  );
}

/* ═══════════════════ MAIN COMPONENT ═══════════════════ */

export default function CodeReviewer() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [reviewData, setReviewData] = useState<ReviewData | null>(null);
  const [isLoadingStudents, setIsLoadingStudents] = useState(true);
  const [isReviewing, setIsReviewing] = useState(false);
  const [actionStatus, setActionStatus] = useState<ActionStatus>(null);

  /* Fetch student list */
  useEffect(() => {
    let cancelled = false;

    async function fetchStudents() {
      try {
        const res = await fetch('/api/code-review');
        if (!res.ok) throw new Error('Failed to fetch students');
        const json = await res.json();
        if (!cancelled && json.success) {
          setStudents(json.data);
        }
      } catch (err) {
        console.error('Error fetching students:', err);
      } finally {
        if (!cancelled) setIsLoadingStudents(false);
      }
    }

    fetchStudents();
    return () => {
      cancelled = true;
    };
  }, []);

  /* Handle student selection → trigger review */
  const handleSelectStudent = useCallback(async (student: Student) => {
    setSelectedStudent(student);
    setReviewData(null);
    setIsReviewing(true);
    setActionStatus(null);

    try {
      const res = await fetch('/api/code-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: student.id }),
      });
      if (!res.ok) throw new Error('Failed to review');
      const json = await res.json();
      if (json.success) {
        setReviewData(json.data);
      }
    } catch (err) {
      console.error('Error reviewing code:', err);
    } finally {
      setIsReviewing(false);
    }
  }, []);

  /* Handle back */
  const handleBack = useCallback(() => {
    setSelectedStudent(null);
    setReviewData(null);
    setActionStatus(null);
  }, []);

  /* Handle action */
  const handleAction = useCallback((action: ActionStatus) => {
    setActionStatus(action);
  }, []);

  const clearToast = useCallback(() => {
    setActionStatus(null);
  }, []);

  return (
    <div dir="rtl" className="relative w-full">
      {/* Page Title */}
      {!selectedStudent && (
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center">
              <Code2 className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-100 neon-text">
                مراجع الكود التلقائي
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                تحليل ذكي لأكواد الطلاب باستخدام الذكاء الاصطناعي
              </p>
            </div>
          </div>
          {/* Decorative line */}
          <div className="h-px bg-gradient-to-l from-transparent via-cyan-400/30 to-transparent mt-4" />
        </div>
      )}

      {/* Content */}
      {selectedStudent ? (
        <ReviewView
          reviewData={reviewData}
          isLoading={isReviewing}
          onBack={handleBack}
          onAction={handleAction}
        />
      ) : (
        <StudentGrid
          students={students}
          isLoading={isLoadingStudents}
          onSelect={handleSelectStudent}
        />
      )}

      {/* Toast */}
      <Toast status={actionStatus} onClose={clearToast} />
    </div>
  );
}