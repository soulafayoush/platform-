'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  Brain,
  Image as ImageIcon,
  ShieldCheck,
  BarChart3,
  Terminal,
  ChevronRight,
  Menu,
  X,
  Zap,
} from 'lucide-react';
import dynamic from 'next/dynamic';

// Dynamic imports to avoid hydration issues
const AIStudio = dynamic(() => import('@/components/platform/AIStudio'), {
  ssr: false,
  loading: () => <SectionLoader />,
});
const MediaDeck = dynamic(() => import('@/components/platform/MediaDeck'), {
  ssr: false,
  loading: () => <SectionLoader />,
});
const CodeReviewer = dynamic(() => import('@/components/platform/CodeReviewer'), {
  ssr: false,
  loading: () => <SectionLoader />,
});
const AnalyticsDashboard = dynamic(() => import('@/components/platform/AnalyticsDashboard'), {
  ssr: false,
  loading: () => <SectionLoader />,
});
const QATerminal = dynamic(() => import('@/components/platform/QATerminal'), {
  ssr: false,
  loading: () => <SectionLoader />,
});

const sections = [
  { id: 'studio', label: 'AI Studio', icon: Brain, desc: 'توليد المحتوى التعليمي' },
  { id: 'media', label: 'Media Deck', icon: ImageIcon, desc: 'الأتمتة البصرية' },
  { id: 'review', label: 'Code Reviewer', icon: ShieldCheck, desc: 'مراجعة أكواد الطلاب' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, desc: 'مركز التحليلات' },
  { id: 'qa', label: 'Q&A Terminal', icon: Terminal, desc: 'الأسئلة والأجوبة' },
] as const;

type SectionId = (typeof sections)[number]['id'];

function SectionLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
        <span className="text-sm text-slate-500">جارٍ التحميل...</span>
      </div>
    </div>
  );
}

export default function Home() {
  const [activeSection, setActiveSection] = useState<SectionId>('studio');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [systemStatus, setSystemStatus] = useState<{ ai: boolean; database: boolean } | null>(null);

  // Check system status on mount
  useEffect(() => {
    fetch('/api/status')
      .then(r => r.json())
      .then(res => { if (res.success) setSystemStatus(res.data); })
      .catch(() => {});
  }, []);

  const handleSectionChange = useCallback((id: SectionId) => {
    setActiveSection(id);
    setSidebarOpen(false);
  }, []);

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-slate-200 cyber-grid">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 h-14 bg-slate-950/95 backdrop-blur-md border-b border-cyan-400/20 flex items-center px-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-lg hover:bg-slate-800 transition-colors"
        >
          {sidebarOpen ? <X className="w-5 h-5 text-cyan-400" /> : <Menu className="w-5 h-5 text-cyan-400" />}
        </button>
        <div className="flex items-center gap-2 mr-3">
          <Zap className="w-5 h-5 text-cyan-400" />
          <span className="font-bold text-cyan-400 neon-text">EduPlatform</span>
        </div>
        <span className={`mr-auto text-xs px-2 py-0.5 rounded-full ${systemStatus?.ai ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20' : 'bg-amber-400/10 text-amber-400 border border-amber-400/20'}`}>{systemStatus?.ai ? 'LIVE' : 'DEMO'}</span>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 right-0 h-full w-72 bg-slate-900/95 backdrop-blur-md border-l border-cyan-400/15 z-50 transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo Area */}
          <div className="p-6 border-b border-cyan-400/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-400/10 border border-cyan-400/30 flex items-center justify-center neon-glow">
                <Zap className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-cyan-400 neon-text tracking-tight">EduPlatform</h1>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest">AI Education Suite</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {sections.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;

              return (
                <button
                  key={section.id}
                  onClick={() => handleSectionChange(section.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-right transition-all duration-200 group ${
                    isActive
                      ? 'bg-cyan-400/10 border border-cyan-400/30 neon-glow'
                      : 'border border-transparent hover:bg-slate-800/50 hover:border-cyan-400/10'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                      isActive
                        ? 'bg-cyan-400/20 text-cyan-400'
                        : 'bg-slate-800/80 text-slate-500 group-hover:text-cyan-400/70 group-hover:bg-cyan-400/5'
                    }`}
                  >
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div
                      className={`text-sm font-semibold transition-colors ${
                        isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-300'
                      }`}
                    >
                      {section.label}
                    </div>
                    <div className="text-[11px] text-slate-600 truncate">{section.desc}</div>
                  </div>
                  {isActive && (
                    <ChevronRight className="w-4 h-4 text-cyan-400/60 rotate-180" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom Status */}
          <div className="p-4 border-t border-cyan-400/10">
            <div className="p-3 bg-slate-800/50 rounded-lg border border-cyan-400/10">
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-2 h-2 rounded-full status-pulse ${systemStatus?.ai ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                <span className={`text-xs font-medium ${systemStatus?.ai ? 'text-emerald-400' : 'text-amber-400'}`}>{systemStatus?.ai ? 'متصل بالذكاء الاصطناعي' : 'وضع العرض التجريبي'}</span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${systemStatus?.ai ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                  <span className="text-[10px] text-slate-500">OpenAI {systemStatus?.ai ? 'متصل' : 'غير متصل'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${systemStatus?.database ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                  <span className="text-[10px] text-slate-500">Neon DB {systemStatus?.database ? 'متصل' : 'غير متصل'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:mr-72 min-h-screen pt-14 lg:pt-0">
        <div className="p-4 lg:p-8 max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              {(() => {
                const Icon = sections.find(s => s.id === activeSection)?.icon ?? Brain;
                return <Icon className="w-6 h-6 text-cyan-400" />;
              })()}
              <h2 className="text-2xl font-bold text-slate-100">
                {sections.find((s) => s.id === activeSection)?.label}
              </h2>
              <span className="px-2 py-0.5 text-[10px] rounded-full bg-cyan-400/10 text-cyan-400 border border-cyan-400/20">
                {sections.find((s) => s.id === activeSection)?.desc}
              </span>
            </div>
            <div className="h-px bg-gradient-to-l from-cyan-400/30 via-cyan-400/10 to-transparent" />
          </div>

          {/* Active Section Content */}
          <div className="min-h-[calc(100vh-12rem)]">
            {activeSection === 'studio' && <AIStudio />}
            {activeSection === 'media' && <MediaDeck />}
            {activeSection === 'review' && <CodeReviewer />}
            {activeSection === 'analytics' && <AnalyticsDashboard />}
            {activeSection === 'qa' && <QATerminal />}
          </div>
        </div>
      </main>
    </div>
  );
}