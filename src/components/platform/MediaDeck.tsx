'use client';

import { useState, useCallback } from 'react';
import {
  ImageIcon,
  Video,
  Sparkles,
  Upload,
  Loader2,
  Clock,
  Eye,
  Film,
  Aperture,
  Zap,
  CheckCircle2,
  XCircle,
  Layers,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface GeneratedImage {
  topic: string;
  style: string;
  url: string;
  width: number;
  height: number;
  alt: string;
  generatedAt: string;
}

interface GeneratedVideo {
  topic: string;
  duration: number;
  url: string;
  thumbnailUrl: string;
  status: string;
  message: string;
  generatedAt: string;
}

interface GalleryItem {
  id: string;
  type: 'image' | 'video';
  topic: string;
  url: string;
  thumbnailUrl?: string;
  generatedAt: string;
  status?: string;
  duration?: number;
  width?: number;
  height?: number;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function MediaDeck() {
  /* ---- state ---- */
  const [topic, setTopic] = useState('');
  const [generatingImage, setGeneratingImage] = useState(false);
  const [generatingVideo, setGeneratingVideo] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<GeneratedImage | null>(null);
  const [generatedVideo, setGeneratedVideo] = useState<GeneratedVideo | null>(null);
  const [publishingImage, setPublishingImage] = useState(false);
  const [publishingVideo, setPublishingVideo] = useState(false);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  /* ---- helpers ---- */
  const uid = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

  const flash = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToastMsg(msg);
    setToastType(type);
    setTimeout(() => setToastMsg(null), 3000);
  }, []);

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
      day: 'numeric',
      month: 'short',
    });
  };

  /* ---- API wrappers ---- */
  const handleGenerateImage = async () => {
    if (!topic.trim()) return flash('يرجى إدخال الموضوع أولاً', 'error');
    setGeneratingImage(true);
    setGeneratedImage(null);
    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, style: 'educational-infographic' }),
      });
      const json = await res.json();
      if (json.success) {
        setGeneratedImage(json.data);
        flash('تم توليد الصورة بنجاح ✨');
      } else {
        throw new Error(json.error || 'فشل التوليد');
      }
    } catch {
      // Fallback demo data when API is unavailable
      setGeneratedImage({
        topic,
        style: 'educational-infographic',
        url: `https://picsum.photos/seed/${encodeURIComponent(topic)}/640/480`,
        width: 640,
        height: 480,
        alt: topic,
        generatedAt: new Date().toISOString(),
      });
      flash('تم توليد صورة تجريبية (وضع العرض التوضيحي)');
    } finally {
      setGeneratingImage(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!topic.trim()) return flash('يرجى إدخال الموضوع أولاً', 'error');
    setGeneratingVideo(true);
    setGeneratedVideo(null);
    try {
      const res = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, duration: 30 }),
      });
      const json = await res.json();
      if (json.success) {
        setGeneratedVideo(json.data);
        flash('تم توليد الفيديو بنجاح 🎬');
      } else {
        throw new Error(json.error || 'فشل التوليد');
      }
    } catch {
      setGeneratedVideo({
        topic,
        duration: 30,
        url: '#demo',
        thumbnailUrl: `https://picsum.photos/seed/vid-${encodeURIComponent(topic)}/640/360`,
        status: 'demo',
        message: 'محتوى تجريبي — وضع العرض التوضيحي',
        generatedAt: new Date().toISOString(),
      });
      flash('تم توليد فيديو تجريبي (وضع العرض التوضيحي)');
    } finally {
      setGeneratingVideo(false);
    }
  };

  const handlePublish = async (type: 'image' | 'video') => {
    const url = type === 'image' ? generatedImage?.url : generatedVideo?.url;
    if (!topic.trim()) return flash('لا يوجد محتوى للنشر', 'error');

    const setter = type === 'image' ? setPublishingImage : setPublishingVideo;
    setter(true);
    try {
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, topic, url }),
      });
      const json = await res.json();
      if (json.success) {
        flash(`تم نشر ${type === 'image' ? 'الصورة' : 'الفيديو'} بنجاح ✓`);
      } else {
        throw new Error();
      }
    } catch {
      flash(`تمت إضافة ${type === 'image' ? 'الصورة' : 'الفيديو'} إلى المعرض (وضع تجريبي)`);
    } finally {
      setter(false);
      // Add to gallery
      const item: GalleryItem = {
        id: uid(),
        type,
        topic,
        url: url ?? '#',
        thumbnailUrl: type === 'video' ? generatedVideo?.thumbnailUrl : undefined,
        generatedAt: new Date().toISOString(),
        status: type === 'video' ? 'demo' : undefined,
        duration: type === 'video' ? generatedVideo?.duration : undefined,
        width: type === 'image' ? generatedImage?.width : undefined,
        height: type === 'image' ? generatedImage?.height : undefined,
      };
      setGallery((prev) => [item, ...prev]);
    }
  };

  /* ---- sub-components ---- */

  const LoadingSkeleton = () => (
    <div className="space-y-4">
      <Skeleton className="h-48 w-full rounded-lg bg-cyan-400/10" />
      <div className="flex items-center gap-3">
        <Skeleton className="h-4 w-32 rounded bg-cyan-400/10" />
        <Skeleton className="h-4 w-20 rounded bg-cyan-400/10" />
      </div>
      <Skeleton className="h-9 w-full rounded-md bg-cyan-400/10" />
    </div>
  );

  const ImageResultCard = ({ data }: { data: GeneratedImage }) => (
    <div className="neon-glow rounded-xl border border-cyan-400/20 bg-slate-900/80 overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-950 cyber-grid">
        <img
          src={data.url}
          alt={data.alt}
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${encodeURIComponent(data.topic)}/640/480`;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent" />
        <Badge className="absolute top-3 left-3 border-cyan-400/40 bg-cyan-400/10 text-cyan-400 text-[10px] px-2 py-0.5">
          <Aperture className="ml-1 size-3" />
          {data.style}
        </Badge>
      </div>
      <div className="p-4 space-y-3">
        <h4 className="neon-text text-cyan-400 font-bold text-sm leading-relaxed">{data.alt}</h4>
        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <Layers className="size-3" />
            {data.width}×{data.height}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="size-3" />
            {formatTime(data.generatedAt)}
          </span>
        </div>
        <Button
          className="w-full bg-cyan-400 text-slate-950 hover:bg-cyan-300 font-bold rounded-lg"
          disabled={publishingImage}
          onClick={() => handlePublish('image')}
        >
          {publishingImage ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Upload className="size-4" />
          )}
          نشر الصورة
        </Button>
      </div>
    </div>
  );

  const VideoResultCard = ({ data }: { data: GeneratedVideo }) => (
    <div className="neon-glow rounded-xl border border-cyan-400/20 bg-slate-900/80 overflow-hidden">
      <div className="relative aspect-video overflow-hidden bg-slate-950 cyber-grid">
        <img
          src={data.thumbnailUrl}
          alt={data.topic}
          className="h-full w-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://picsum.photos/seed/vid-${encodeURIComponent(data.topic)}/640/360`;
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/40">
          <div className="flex size-14 items-center justify-center rounded-full border-2 border-cyan-400/60 bg-cyan-400/10 backdrop-blur-sm transition-all hover:scale-110 hover:bg-cyan-400/20">
            <Film className="size-6 text-cyan-400" />
          </div>
        </div>
        <div className="absolute bottom-3 left-3 flex items-center gap-2">
          <Badge className="border-cyan-400/40 bg-cyan-400/10 text-cyan-400 text-[10px] px-2 py-0.5">
            <Clock className="ml-1 size-3" />
            {data.duration} ثانية
          </Badge>
          {data.status === 'demo' && (
            <Badge className="border-amber-400/40 bg-amber-400/10 text-amber-400 text-[10px] px-2 py-0.5">
              عرض تجريبي
            </Badge>
          )}
        </div>
      </div>
      <div className="p-4 space-y-3">
        <h4 className="neon-text text-cyan-400 font-bold text-sm leading-relaxed">{data.topic}</h4>
        {data.message && (
          <p className="text-xs text-slate-500 italic">{data.message}</p>
        )}
        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <Clock className="size-3" />
            {formatTime(data.generatedAt)}
          </span>
          <span className="flex items-center gap-1">
            <Eye className="size-3" />
            وضع تجريبي
          </span>
        </div>
        <Button
          className="w-full bg-cyan-400 text-slate-950 hover:bg-cyan-300 font-bold rounded-lg"
          disabled={publishingVideo}
          onClick={() => handlePublish('video')}
        >
          {publishingVideo ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Upload className="size-4" />
          )}
          نشر الفيديو
        </Button>
      </div>
    </div>
  );

  const GalleryGrid = () => {
    if (gallery.length === 0) return null;
    return (
      <section className="mt-10">
        <div className="flex items-center gap-3 mb-5">
          <Layers className="size-5 text-cyan-400" />
          <h2 className="neon-text text-lg font-bold text-cyan-400">المعرض</h2>
          <Badge className="border-cyan-400/30 bg-cyan-400/10 text-cyan-400 text-[10px]">
            {gallery.length} عنصر
          </Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {gallery.map((item) => (
            <div
              key={item.id}
              className="neon-glow group rounded-xl border border-cyan-400/10 bg-slate-900/60 overflow-hidden transition-all hover:border-cyan-400/30 hover:shadow-[0_0_20px_rgba(34,211,238,0.1)]"
            >
              <div className="relative aspect-video overflow-hidden bg-slate-950">
                <img
                  src={item.thumbnailUrl ?? item.url}
                  alt={item.topic}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://picsum.photos/seed/gallery-${item.id.slice(0, 8)}/400/225`;
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 to-transparent" />
                <div className="absolute bottom-2 left-2">
                  <Badge
                    className={cn(
                      'text-[10px] px-1.5 py-0.5 border',
                      item.type === 'image'
                        ? 'border-cyan-400/40 bg-cyan-400/15 text-cyan-400'
                        : 'border-violet-400/40 bg-violet-400/15 text-violet-400'
                    )}
                  >
                    {item.type === 'image' ? (
                      <ImageIcon className="ml-1 size-2.5" />
                    ) : (
                      <Video className="ml-1 size-2.5" />
                    )}
                    {item.type === 'image' ? 'صورة' : 'فيديو'}
                  </Badge>
                </div>
                {item.status === 'demo' && (
                  <Badge className="absolute top-2 right-2 border-amber-400/40 bg-amber-400/10 text-amber-400 text-[9px] px-1.5 py-0">
                    تجريبي
                  </Badge>
                )}
              </div>
              <div className="p-3 space-y-1.5">
                <p className="text-xs font-medium text-slate-300 line-clamp-1">{item.topic}</p>
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span>{formatTime(item.generatedAt)}</span>
                  {item.duration && (
                    <span className="flex items-center gap-0.5">
                      <Clock className="size-2.5" />
                      {item.duration}ث
                    </span>
                  )}
                  {item.width && (
                    <span className="flex items-center gap-0.5">
                      <Layers className="size-2.5" />
                      {item.width}×{item.height}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  };

  /* ---- main render ---- */
  return (
    <div dir="rtl" className="relative w-full max-w-6xl mx-auto">
      {/* Scan beam overlay */}
      <div className="scan-beam pointer-events-none absolute inset-0 z-0 rounded-2xl" />

      {/* Toast */}
      <div
        className={cn(
          'fixed top-6 left-1/2 z-50 -translate-x-1/2 px-5 py-3 rounded-xl border text-sm font-medium shadow-2xl backdrop-blur-md transition-all duration-300',
          toastMsg
            ? toastType === 'success'
              ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-300'
              : 'border-red-400/40 bg-red-400/10 text-red-300'
            : 'pointer-events-none opacity-0 -translate-y-4'
        )}
      >
        <span className="flex items-center gap-2">
          {toastType === 'success' ? (
            <CheckCircle2 className="size-4" />
          ) : (
            <XCircle className="size-4" />
          )}
          {toastMsg}
        </span>
      </div>

      {/* Header */}
      <div className="relative z-10 mb-8 text-center">
        <div className="inline-flex items-center gap-2 mb-3">
          <Zap className="size-5 text-cyan-400" />
          <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400/70">
            لوحة الأتمتة الإعلامية
          </span>
          <Zap className="size-5 text-cyan-400" />
        </div>
        <h1 className="neon-text text-2xl sm:text-3xl font-extrabold text-cyan-400 mb-2">
          Media Automation Deck
        </h1>
        <p className="text-sm text-slate-400 max-w-lg mx-auto">
          أنشئ صورًا وفيديوهات تعليمية تلقائيًا باستخدام الذكاء الاصطناعي — أدخل الموضوع واترك الباقي علينا
        </p>
      </div>

      {/* Topic Input */}
      <div className="relative z-10 mb-8 neon-glow rounded-xl border border-cyan-400/20 bg-slate-900/80 p-4 sm:p-5">
        <label className="block text-xs font-semibold text-cyan-400/80 mb-2">
          <Sparkles className="inline size-3.5 ml-1 -mt-0.5" />
          موضوع المحتوى
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (handleGenerateImage() || handleGenerateVideo())}
            placeholder="مثال: فوائد الذكاء الاصطناعي في التعليم..."
            className="flex-1 h-11 rounded-lg border border-cyan-400/20 bg-slate-950/60 px-4 text-sm text-slate-200 placeholder:text-slate-500 outline-none transition-all focus:border-cyan-400/50 focus:shadow-[0_0_16px_rgba(34,211,238,0.15)]"
          />
          <div className="flex gap-2">
            <Button
              className="bg-cyan-400 text-slate-950 hover:bg-cyan-300 font-bold rounded-lg px-5 h-11"
              disabled={generatingImage}
              onClick={handleGenerateImage}
            >
              {generatingImage ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <ImageIcon className="size-4" />
              )}
              <span className="hidden sm:inline">صورة</span> تعليمية
            </Button>
            <Button
              className="bg-slate-800 text-slate-300 border border-cyan-400/30 hover:bg-slate-700 hover:border-cyan-400/50 font-bold rounded-lg px-5 h-11"
              disabled={generatingVideo}
              onClick={handleGenerateVideo}
            >
              {generatingVideo ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Video className="size-4" />
              )}
              <span className="hidden sm:inline">فيديو</span> تعليمي
            </Button>
          </div>
        </div>
      </div>

      {/* Generation Panels */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
        {/* Image Panel */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <div className="flex size-8 items-center justify-center rounded-lg bg-cyan-400/10 border border-cyan-400/20">
              <Aperture className="size-4 text-cyan-400" />
            </div>
            <div>
              <h3 className="neon-text text-sm font-bold text-cyan-400">توليد صورة تعليمية</h3>
              <p className="text-[10px] text-slate-500">صورة توضيحية عالية الجودة</p>
            </div>
          </div>

          {generatingImage && <LoadingSkeleton />}
          {generatedImage && !generatingImage && <ImageResultCard data={generatedImage} />}
          {!generatingImage && !generatedImage && (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-cyan-400/15 bg-slate-900/40 py-16 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-cyan-400/5 border border-cyan-400/10 mb-4">
                <ImageIcon className="size-7 text-cyan-400/40" />
              </div>
              <p className="text-sm text-slate-500 mb-1">لم يتم توليد صورة بعد</p>
              <p className="text-xs text-slate-600">أدخل الموضوع ثم اضغط &quot;توليد صورة تعليمية&quot;</p>
            </div>
          )}
        </div>

        {/* Video Panel */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <div className="flex size-8 items-center justify-center rounded-lg bg-violet-400/10 border border-violet-400/20">
              <Film className="size-4 text-violet-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-violet-400" style={{ textShadow: '0 0 12px rgba(167,139,250,0.4)' }}>
                توليد فيديو تعليمي
              </h3>
              <p className="text-[10px] text-slate-500">فيديو توضيحي مدته 30 ثانية</p>
            </div>
          </div>

          {generatingVideo && <LoadingSkeleton />}
          {generatedVideo && !generatingVideo && <VideoResultCard data={generatedVideo} />}
          {!generatingVideo && !generatedVideo && (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-violet-400/15 bg-slate-900/40 py-16 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-violet-400/5 border border-violet-400/10 mb-4">
                <Video className="size-7 text-violet-400/40" />
              </div>
              <p className="text-sm text-slate-500 mb-1">لم يتم توليد فيديو بعد</p>
              <p className="text-xs text-slate-600">أدخل الموضوع ثم اضغط &quot;توليد فيديو تعليمي&quot;</p>
            </div>
          )}
        </div>
      </div>

      {/* Gallery */}
      <GalleryGrid />

      {/* Corner accents */}
      <div className="pointer-events-none absolute -top-px -right-px size-5 border-t-2 border-r-2 border-cyan-400/30 rounded-tr-xl" />
      <div className="pointer-events-none absolute -bottom-px -left-px size-5 border-b-2 border-l-2 border-cyan-400/30 rounded-bl-xl" />
    </div>
  );
}