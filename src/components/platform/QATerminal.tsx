'use client';

import { useState } from 'react';
import { MessageSquare, Search, FileText, Sparkles, Terminal, ChevronLeft, Upload } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const placeholderQuestions = [
  'ما هو الفرق بين React و Vue.js؟',
  'كيف أضيف authentication في Next.js؟',
  'ما هي أفضل ممارسات TypeScript؟',
  'كيف أبني REST API مع Node.js؟',
];

export default function QATerminal() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async (text?: string) => {
    const question = text || input.trim();
    if (!question) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: question,
      timestamp: new Date().toLocaleTimeString('ar-SA'),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Call real AI API
    try {
      const historyForAPI = messages.slice(-10).map(m => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question, history: historyForAPI }),
      });

      const data = await res.json();

      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: data.data?.content || 'لم أتمكن من الحصول على إجابة.',
        timestamp: new Date().toLocaleTimeString('ar-SA'),
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch {
      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'حدث خطأ في الاتصال بالخدمة. حاول مرة أخرى.',
        timestamp: new Date().toLocaleTimeString('ar-SA'),
      };
      setMessages(prev => [...prev, assistantMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div dir="rtl" className="h-full flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-lg bg-cyan-400/10 border border-cyan-400/30 flex items-center justify-center">
          <Terminal className="w-5 h-5 text-cyan-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-cyan-400 neon-text">محطة الأسئلة والأجوبة</h2>
          <p className="text-sm text-slate-400">Q&A Terminal — مساعد ذكي يجيب على أسئلتك</p>
        </div>
        <div className="mr-auto">
          <span className="px-3 py-1 text-xs rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            متصل بالذكاء الاصطناعي
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-slate-900/80 border border-cyan-400/20 rounded-xl neon-glow overflow-hidden min-h-[400px]">
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-6 text-center py-12">
                {/* Animated Icon */}
                <div className="relative">
                  <div className="w-20 h-20 rounded-2xl bg-cyan-400/5 border border-cyan-400/20 flex items-center justify-center">
                    <MessageSquare className="w-10 h-10 text-cyan-400/60" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-slate-300 mb-2">مرحباً بك في المحطة الذكية</h3>
                  <p className="text-slate-500 text-sm max-w-md">
                    هذه المحطة ستكون متصلة بقاعدة بيانات PDF المعرفية لتقديم إجابات دقيقة مبنية على المحتوى التعليمي
                  </p>
                </div>

                {/* Suggested Questions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
                  {placeholderQuestions.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(q)}
                      className="text-right p-3 rounded-lg bg-slate-800/60 border border-cyan-400/10 text-sm text-slate-400 hover:text-cyan-400 hover:border-cyan-400/30 transition-all hover-glow"
                    >
                      <ChevronLeft className="w-3 h-3 inline ml-2" />
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[80%] p-4 rounded-xl ${
                      msg.role === 'user'
                        ? 'bg-cyan-400/10 border border-cyan-400/20 text-slate-200'
                        : 'bg-slate-800/80 border border-slate-700/50 text-slate-300'
                    }`}
                  >
                    <div className="text-xs text-slate-500 mb-2">
                      {msg.role === 'user' ? '👤 أنت' : '🤖 المساعد'} — {msg.timestamp}
                    </div>
                    <div className="text-sm whitespace-pre-wrap leading-relaxed">
                      {msg.content}
                    </div>
                  </div>
                </div>
              ))
            )}

            {isTyping && (
              <div className="flex justify-end">
                <div className="bg-slate-800/80 border border-slate-700/50 p-4 rounded-xl">
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-cyan-400/10">
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="اكتب سؤالك هنا..."
                  className="w-full px-4 py-3 pr-12 bg-slate-800/60 border border-cyan-400/20 rounded-xl text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/20 transition-all"
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
              </div>
              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || isTyping}
                className="px-6 py-3 bg-cyan-400 text-slate-950 font-semibold rounded-xl hover:bg-cyan-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all hover-glow"
              >
                إرسال
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar Info Panel */}
        <div className="lg:w-72 flex flex-col gap-4">
          {/* Upload PDF Card */}
          <div className="p-5 bg-slate-900/80 border border-cyan-400/20 rounded-xl neon-glow">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-cyan-400" />
              <h3 className="font-semibold text-slate-200">قاعدة المعرفة</h3>
            </div>
            <div className="border-2 border-dashed border-cyan-400/20 rounded-lg p-6 text-center hover:border-cyan-400/40 transition-colors cursor-pointer">
              <Upload className="w-8 h-8 text-cyan-400/40 mx-auto mb-3" />
              <p className="text-sm text-slate-500 mb-1">ارفع ملفات PDF</p>
              <p className="text-xs text-slate-600">CSV, PDF, TXT</p>
            </div>
          </div>

          {/* Features Card */}
          <div className="p-5 bg-slate-900/80 border border-cyan-400/20 rounded-xl neon-glow">
            <h3 className="font-semibold text-slate-200 mb-4">الميزات القادمة</h3>
            <div className="space-y-3">
              {[
                { icon: '🔍', label: 'بحث دلالي ذكي', desc: 'فهم سياق السؤال' },
                { icon: '📄', label: 'تحليل PDF تلقائي', desc: 'استخراج المحتوى والبنية' },
                { icon: '🔗', label: 'ربط السياق', desc: 'إجابات مبنية على الدروس' },
                { icon: '💡', label: 'اقتراحات ذكية', desc: 'أسئلة مقترحة للمستخدم' },
              ].map((f, i) => (
                <div key={i} className="flex items-start gap-3 p-2 rounded-lg hover:bg-slate-800/50 transition-colors">
                  <span className="text-lg">{f.icon}</span>
                  <div>
                    <p className="text-sm font-medium text-slate-300">{f.label}</p>
                    <p className="text-xs text-slate-600">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Status Card */}
          <div className="p-5 bg-slate-900/80 border border-amber-500/20 rounded-xl">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-emerald-400 status-pulse" />
              <h3 className="font-semibold text-emerald-400 text-sm">متصل بالذكاء الاصطناعي</h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              المحطة متصلة بخدمة الذكاء الاصطناعي وتقدم إجابات ذكية ومبنية على سياق محادثتك.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}