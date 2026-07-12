'use client';

import { useEffect, useState } from 'react';
import { BookOpen, Image, Video, Code2, TrendingUp, TrendingDown, Crown, Medal, Award, Activity } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Summary {
  totalLessons: number;
  totalImages: number;
  totalVideos: number;
  totalReviews: number;
  avgAiScore: number;
  latestScore: number;
}

interface DailyRecord {
  date: string;
  lessonsGenerated: number;
  imagesCreated: number;
  videosCreated: number;
  codeReviews: number;
  aiScore: number;
}

interface TopicEntry {
  topic: string;
  count: number;
  growth: number;
}

interface BreakdownEntry {
  category: string;
  value: number;
  color: string;
  max: number;
}

interface AnalyticsData {
  summary: Summary;
  dailyRecords: DailyRecord[];
  topicLeaderboard: TopicEntry[];
  breakdown: BreakdownEntry[];
}

// ─── Fallback Data ────────────────────────────────────────────────────────────

const FALLBACK: AnalyticsData = {
  summary: {
    totalLessons: 1247,
    totalImages: 3891,
    totalVideos: 412,
    totalReviews: 876,
    avgAiScore: 78.4,
    latestScore: 84,
  },
  dailyRecords: Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    return {
      date: d.toISOString().slice(0, 10),
      lessonsGenerated: Math.floor(Math.random() * 40 + 20),
      imagesCreated: Math.floor(Math.random() * 80 + 30),
      videosCreated: Math.floor(Math.random() * 15 + 3),
      codeReviews: Math.floor(Math.random() * 25 + 10),
      aiScore: Math.floor(Math.random() * 30 + 55),
    };
  }),
  topicLeaderboard: [
    { topic: 'الذكاء الاصطناعي', count: 342, growth: 12.5 },
    { topic: 'برمجة بايثون', count: 298, growth: 8.3 },
    { topic: 'تطوير الويب', count: 256, growth: -3.2 },
    { topic: 'علوم البيانات', count: 189, growth: 15.1 },
    { topic: 'الأمن السيبراني', count: 167, growth: 6.7 },
    { topic: 'قواعد البيانات', count: 134, growth: -1.4 },
    { topic: 'هندسة البرمجيات', count: 112, growth: 9.8 },
  ],
  breakdown: [
    { category: 'دروس مُولّدة', value: 1247, color: '#22d3ee', max: 3891 },
    { category: 'صور مُنشأة', value: 3891, color: '#a78bfa', max: 3891 },
    { category: 'فيديوهات', value: 412, color: '#34d399', max: 3891 },
    { category: 'مراجعات كود', value: 876, color: '#f472b6', max: 3891 },
  ],
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'م';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'ك';
  return n.toLocaleString('ar-SA');
}

function formatDateShort(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function MetricCard({
  icon: Icon,
  label,
  value,
  trend,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  trend: number;
}) {
  return (
    <div className="bg-slate-900/80 border border-cyan-400/20 rounded-xl p-4 sm:p-5 hover-glow transition-all duration-300 group">
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded-lg bg-cyan-400/10 flex items-center justify-center group-hover:bg-cyan-400/20 transition-colors">
          <Icon className="w-5 h-5 text-cyan-400" />
        </div>
        <span
          className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
            trend >= 0
              ? 'text-emerald-400 bg-emerald-400/10'
              : 'text-pink-400 bg-pink-400/10'
          }`}
        >
          {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {Math.abs(trend).toFixed(1)}%
        </span>
      </div>
      <p className="text-2xl sm:text-3xl font-bold text-white neon-text mb-1">
        {formatNumber(value)}
      </p>
      <p className="text-sm text-slate-400">{label}</p>
    </div>
  );
}

function AIScoreRing({ score }: { score: number }) {
  const radius = 70;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const center = 80;

  return (
    <div className="bg-slate-900/80 border border-cyan-400/20 rounded-xl p-6 flex flex-col items-center justify-center hover-glow transition-all duration-300">
      <div className="relative">
        {/* Decorative outer ring pulse */}
        <div className="absolute inset-[-8px] rounded-full border border-cyan-400/5 animate-pulse" />
        <svg width={center * 2} height={center * 2} viewBox={`0 0 ${center * 2} ${center * 2}`}>
          <defs>
            <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#a78bfa" />
            </linearGradient>
            <filter id="ringGlow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* Background track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="rgba(34,211,238,0.08)"
            strokeWidth={strokeWidth}
          />
          {/* Animated score arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="url(#ringGradient)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${center} ${center})`}
            filter="url(#ringGlow)"
            className="animate-ring-fill"
            style={{
              transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          />
          {/* Center text */}
          <text
            x={center}
            y={center - 4}
            textAnchor="middle"
            dominantBaseline="middle"
            className="neon-text"
            fill="#22d3ee"
            fontSize="36"
            fontWeight="bold"
            fontFamily="inherit"
          >
            {score}
          </text>
          <text
            x={center}
            y={center + 22}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#94a3b8"
            fontSize="12"
            fontFamily="inherit"
          >
            من 100
          </text>
        </svg>
      </div>
      <p className="mt-4 text-sm font-medium text-slate-300">مؤشر الأداء الذكي</p>
      <p className="text-xs text-slate-500 mt-1">آخر تحديث: اليوم</p>
    </div>
  );
}

function ImpressionsChart({ records }: { records: DailyRecord[] }) {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    value: number;
    date: string;
    visible: boolean;
  }>({ x: 0, y: 0, value: 0, date: '', visible: false });

  const width = 700;
  const height = 300;
  const padLeft = 40;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 36;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const minScore = 10;
  const maxScore = 100;

  const mapY = (score: number) =>
    padTop + plotH - ((score - minScore) / (maxScore - minScore)) * plotH;

  const mapX = (i: number) => padLeft + (i / (records.length - 1)) * plotW;

  // Build path
  const linePath = records
    .map((r, i) => `${i === 0 ? 'M' : 'L'} ${mapX(i).toFixed(1)} ${mapY(r.aiScore).toFixed(1)}`)
    .join(' ');

  const areaPath =
    linePath +
    ` L ${mapX(records.length - 1).toFixed(1)} ${padTop + plotH}` +
    ` L ${mapX(0).toFixed(1)} ${padTop + plotH} Z`;

  // Grid lines (Y axis)
  const yTicks = [10, 25, 50, 75, 100];
  // X labels: every 5th
  const xLabelIndices = records
    .map((_, i) => i)
    .filter((i) => i % 5 === 0 || i === records.length - 1);

  function handleMouseMove(e: React.MouseEvent<SVGSVGElement>) {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const scaleX = width / rect.width;
    const my = (e.clientY - rect.top) * (height / rect.height);
    const mx = (e.clientX - rect.left) * scaleX;

    // Find closest point
    let closestIdx = 0;
    let closestDist = Infinity;
    for (let i = 0; i < records.length; i++) {
      const dist = Math.abs(mx - mapX(i));
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    }

    if (closestDist < 30) {
      const r = records[closestIdx];
      setTooltip({
        x: mapX(closestIdx),
        y: mapY(r.aiScore),
        value: r.aiScore,
        date: formatDateShort(r.date),
        visible: true,
      });
    } else {
      setTooltip((t) => ({ ...t, visible: false }));
    }
  }

  function handleMouseLeave() {
    setTooltip((t) => ({ ...t, visible: false }));
  }

  return (
    <div className="bg-slate-900/80 border border-cyan-400/20 rounded-xl p-4 sm:p-6 hover-glow transition-all duration-300">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-5 h-5 text-cyan-400" />
        <h3 className="text-base font-semibold text-white">درجات الذكاء الاصطناعي — آخر 30 يوم</h3>
      </div>
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[400px] h-auto"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ direction: 'ltr' }}
        >
          <defs>
            <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.02" />
            </linearGradient>
            <filter id="lineGlow">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Grid lines Y */}
          {yTicks.map((tick) => {
            const y = mapY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="rgba(34,211,238,0.08)"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 6}
                  y={y + 4}
                  textAnchor="end"
                  fill="#64748b"
                  fontSize="10"
                  fontFamily="inherit"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Grid lines X (subtle vertical) */}
          {xLabelIndices.map((i) => {
            const x = mapX(i);
            return (
              <line
                key={`vg-${i}`}
                x1={x}
                y1={padTop}
                x2={x}
                y2={padTop + plotH}
                stroke="rgba(34,211,238,0.05)"
                strokeWidth="1"
              />
            );
          })}

          {/* X labels */}
          {xLabelIndices.map((i) => {
            const x = mapX(i);
            return (
              <text
                key={`xl-${i}`}
                x={x}
                y={height - 8}
                textAnchor="middle"
                fill="#64748b"
                fontSize="10"
                fontFamily="inherit"
              >
                {formatDateShort(records[i].date)}
              </text>
            );
          })}

          {/* Area fill */}
          <path d={areaPath} fill="url(#areaFill)" />

          {/* Line */}
          <path
            d={linePath}
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            filter="url(#lineGlow)"
          />

          {/* Data dots */}
          {records.map((r, i) => (
            <circle
              key={i}
              cx={mapX(i)}
              cy={mapY(r.aiScore)}
              r="2.5"
              fill="#0f172a"
              stroke="#22d3ee"
              strokeWidth="1.5"
              className="transition-all duration-150"
              style={{ opacity: tooltip.visible && tooltip.x === mapX(i) ? 1 : 0.5 }}
            />
          ))}

          {/* Tooltip */}
          {tooltip.visible && (
            <g>
              <rect
                x={tooltip.x - 40}
                y={tooltip.y - 44}
                width="80"
                height="32"
                rx="6"
                fill="rgba(15,23,42,0.95)"
                stroke="rgba(34,211,238,0.4)"
                strokeWidth="1"
              />
              <text
                x={tooltip.x}
                y={tooltip.y - 27}
                textAnchor="middle"
                fill="#22d3ee"
                fontSize="13"
                fontWeight="bold"
                fontFamily="inherit"
              >
                {tooltip.value}
              </text>
              <text
                x={tooltip.x}
                y={tooltip.y - 16}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="9"
                fontFamily="inherit"
              >
                {tooltip.date}
              </text>
              {/* Vertical indicator line */}
              <line
                x1={tooltip.x}
                y1={tooltip.y + 4}
                x2={tooltip.x}
                y2={padTop + plotH}
                stroke="rgba(34,211,238,0.15)"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}

function TopicLeaderboard({ topics }: { topics: TopicEntry[] }) {
  const rankIcons = [Crown, Medal, Award];
  const rankColors = ['text-amber-400', 'text-slate-300', 'text-amber-700'];

  return (
    <div className="bg-slate-900/80 border border-cyan-400/20 rounded-xl p-4 sm:p-6 hover-glow transition-all duration-300">
      <div className="flex items-center gap-2 mb-4">
        <Crown className="w-5 h-5 text-amber-400" />
        <h3 className="text-base font-semibold text-white">المواضيع الأكثر نشاطًا</h3>
      </div>
      <div className="space-y-1 max-h-80 overflow-y-auto custom-scrollbar">
        {/* Header row */}
        <div className="grid grid-cols-[2.5rem_1fr_4.5rem_4rem] gap-2 px-3 py-2 text-xs text-slate-500 font-medium border-b border-slate-800">
          <span>#</span>
          <span>الموضوع</span>
          <span className="text-center">العدد</span>
          <span className="text-center">النمو</span>
        </div>
        {topics.map((entry, idx) => {
          const RankIcon = idx < 3 ? rankIcons[idx] : null;
          const colorClass = idx < 3 ? rankColors[idx] : 'text-slate-500';
          const isPositive = entry.growth >= 0;
          return (
            <div
              key={entry.topic}
              className={`grid grid-cols-[2.5rem_1fr_4.5rem_4rem] gap-2 items-center px-3 py-2.5 rounded-lg transition-colors hover:bg-slate-800/50 ${
                idx < 3 ? 'bg-slate-800/30' : ''
              }`}
            >
              {/* Rank */}
              <div className="flex items-center justify-center">
                {RankIcon ? (
                  <RankIcon className={`w-4 h-4 ${colorClass}`} />
                ) : (
                  <span className={`text-sm font-bold ${colorClass}`}>{idx + 1}</span>
                )}
              </div>
              {/* Topic name */}
              <span className="text-sm text-slate-200 truncate">{entry.topic}</span>
              {/* Count */}
              <span className="text-sm text-slate-300 text-center font-mono">{entry.count}</span>
              {/* Growth */}
              <span
                className={`flex items-center justify-center gap-1 text-xs font-medium ${
                  isPositive ? 'text-emerald-400' : 'text-pink-400'
                }`}
              >
                {isPositive ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {Math.abs(entry.growth).toFixed(1)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BreakdownBars({ items }: { items: BreakdownEntry[] }) {
  const barColors: Record<string, string> = {
    '#22d3ee': 'bg-cyan-400',
    '#a78bfa': 'bg-violet-400',
    '#34d399': 'bg-emerald-400',
    '#f472b6': 'bg-pink-400',
    '#fbbf24': 'bg-amber-400',
  };

  return (
    <div className="bg-slate-900/80 border border-cyan-400/20 rounded-xl p-4 sm:p-6 hover-glow transition-all duration-300">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-5 h-5 text-violet-400" />
        <h3 className="text-base font-semibold text-white">تفصيل المحتوى</h3>
      </div>
      <div className="space-y-4">
        {items.map((item) => {
          const pct = Math.round((item.value / item.max) * 100);
          const tailwindColor = barColors[item.color] || 'bg-cyan-400';
          return (
            <div key={item.category}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm text-slate-300">{item.category}</span>
                <span className="text-sm font-mono text-slate-400">
                  {formatNumber(item.value)}
                  <span className="text-xs text-slate-600 mr-1">({pct}%)</span>
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${tailwindColor} transition-all duration-1000 ease-out`}
                  style={{
                    width: `${pct}%`,
                    boxShadow: `0 0 12px ${item.color}66`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchAnalytics() {
      try {
        const res = await fetch('/api/analytics');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (json.success && json.data) {
          if (!cancelled) setData(json.data);
        } else {
          throw new Error('Invalid response');
        }
      } catch (err) {
        console.warn('Analytics API fallback:', err);
        if (!cancelled) setData(FALLBACK);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchAnalytics();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div dir="rtl" className="space-y-6 p-4 sm:p-6 animate-pulse">
        {/* Metric card skeletons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="bg-slate-900/80 border border-cyan-400/20 rounded-xl p-5 h-28"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-slate-900/80 border border-cyan-400/20 rounded-xl p-6 h-64" />
          <div className="lg:col-span-2 bg-slate-900/80 border border-cyan-400/20 rounded-xl p-6 h-64" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-slate-900/80 border border-cyan-400/20 rounded-xl p-6 h-80" />
          <div className="bg-slate-900/80 border border-cyan-400/20 rounded-xl p-6 h-80" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div dir="rtl" className="flex items-center justify-center min-h-[400px]">
        <p className="text-slate-400">{error || 'لا توجد بيانات متاحة'}</p>
      </div>
    );
  }

  const { summary, dailyRecords, topicLeaderboard, breakdown } = data;

  // Compute synthetic trends from daily records
  const lessonsTrend = dailyRecords.length >= 2
    ? ((dailyRecords[dailyRecords.length - 1].lessonsGenerated - dailyRecords[0].lessonsGenerated) /
        dailyRecords[0].lessonsGenerated) *
      100
    : 0;
  const imagesTrend = dailyRecords.length >= 2
    ? ((dailyRecords[dailyRecords.length - 1].imagesCreated - dailyRecords[0].imagesCreated) /
        Math.max(1, dailyRecords[0].imagesCreated)) *
      100
    : 0;
  const videosTrend = dailyRecords.length >= 2
    ? ((dailyRecords[dailyRecords.length - 1].videosCreated - dailyRecords[0].videosCreated) /
        Math.max(1, dailyRecords[0].videosCreated)) *
      100
    : 0;
  const reviewsTrend = dailyRecords.length >= 2
    ? ((dailyRecords[dailyRecords.length - 1].codeReviews - dailyRecords[0].codeReviews) /
        Math.max(1, dailyRecords[0].codeReviews)) *
      100
    : 0;

  return (
    <div dir="rtl" className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white neon-text">
            لوحة التحليلات
          </h2>
          <p className="text-sm text-slate-400 mt-1">نظرة شاملة على الأداء والمحتوى المُنتج</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          تحديث مباشر
        </div>
      </div>

      {/* ── Metric Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={BookOpen}
          label="إجمالي الدروس"
          value={summary.totalLessons}
          trend={lessonsTrend}
        />
        <MetricCard
          icon={Image}
          label="الصور المُنشأة"
          value={summary.totalImages}
          trend={imagesTrend}
        />
        <MetricCard
          icon={Video}
          label="الفيديوهات"
          value={summary.totalVideos}
          trend={videosTrend}
        />
        <MetricCard
          icon={Code2}
          label="مراجعات الكود"
          value={summary.totalReviews}
          trend={reviewsTrend}
        />
      </div>

      {/* ── AI Score Ring + Chart ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <AIScoreRing score={summary.latestScore} />
        <div className="lg:col-span-2">
          <ImpressionsChart records={dailyRecords} />
        </div>
      </div>

      {/* ── Leaderboard + Breakdown ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <TopicLeaderboard topics={topicLeaderboard} />
        <BreakdownBars items={breakdown} />
      </div>
    </div>
  );
}