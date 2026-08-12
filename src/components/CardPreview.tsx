import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { Download, Share2, Copy, Check, RefreshCw, QrCode, ExternalLink } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { CardFormat, ImageTransform, BuilderMetadata, ThemeMode } from '../types';
import { renderToCanvas } from '../utils/canvasRenderer';

interface CardPreviewProps {
  format: CardFormat;
  image: HTMLImageElement | HTMLVideoElement | null;
  transform: ImageTransform;
  metadata: BuilderMetadata;
  showOverlay?: boolean;
  badgeId?: string;
  onGenerateNewBadgeId?: () => void;
  onOpenPassPage?: (url: string) => void;
  theme?: ThemeMode;
}

export const CardPreview: React.FC<CardPreviewProps> = ({
  format,
  image,
  transform,
  metadata,
  showOverlay = true,
  badgeId: propsBadgeId,
  onGenerateNewBadgeId,
  onOpenPassPage,
  theme = 'light',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const isDark = theme === 'dark';

  // Compute fallback badge ID if not explicitly passed
  const fallbackBadgeId = useMemo(() => {
    const raw = `${metadata.name || ''}-${metadata.role || ''}-${metadata.handle || ''}`;
    let hash = 0;
    for (let i = 0; i < raw.length; i++) {
      hash = (hash << 5) - hash + raw.charCodeAt(i);
      hash |= 0;
    }
    return `HHG-2026-${Math.abs(hash).toString(36).toUpperCase().padStart(5, '0')}`;
  }, [metadata.name, metadata.role, metadata.handle]);

  const badgeId = propsBadgeId || fallbackBadgeId;

  // Encoded verification payload URL structure as required by verification specification
  const passUrl = useMemo(() => {
    return `https://hackergoa.dev/verify?id=${encodeURIComponent(badgeId)}`;
  }, [badgeId]);

  // Local Web App viewer link for in-app pass viewing & testing
  const localPassUrl = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const params = new URLSearchParams({
      id: badgeId,
      name: metadata.name.trim() || 'Aarav Sharma',
      role: metadata.role.trim() || 'Rust & Systems Developer',
      handle: metadata.handle.trim() || '@aarav_builds',
      format,
    });
    return `${origin}/verify?${params.toString()}`;
  }, [badgeId, metadata.name, metadata.role, metadata.handle, format]);

  // Backend Database Persistence Sync Effect
  useEffect(() => {
    const saveTimeout = setTimeout(() => {
      fetch('/api/passes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: badgeId,
          name: metadata.name.trim() || 'Aarav Sharma',
          role: metadata.role.trim() || 'Rust & Systems Developer',
          handle: metadata.handle.trim() || '@aarav_builds',
          format,
        }),
      }).catch((err) => console.warn('Database persistence sync note:', err));
    }, 250);

    return () => clearTimeout(saveTimeout);
  }, [badgeId, metadata.name, metadata.role, metadata.handle, format]);

  // Live Canvas Rerender on any parameter change with device pixel density consideration
  const renderLive = useCallback(() => {
    if (!canvasRef.current) return;
    const dpr = Math.max(1.5, window.devicePixelRatio || 1);
    const currentTheme: ThemeMode = theme === 'dark' ? 'dark' : 'light';
    renderToCanvas(canvasRef.current, {
      format,
      image,
      transform,
      metadata,
      highResScale: dpr,
      qrCanvas: qrCanvasRef.current,
      showOverlay,
      theme: currentTheme,
    });
  }, [format, image, transform, metadata, showOverlay, theme]);

  // Trigger canvas updates with double frame sync to ensure QRCodeCanvas DOM draw finishes
  useEffect(() => {
    let animId: number;
    const timer = setTimeout(() => {
      animId = requestAnimationFrame(() => {
        renderLive();
      });
    }, 20);

    return () => {
      clearTimeout(timer);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [renderLive, passUrl, image, theme]);

  // Download High-Res PNG
  const handleDownloadPng = async () => {
    setIsExporting(true);
    try {
      const exportCanvas = document.createElement('canvas');
      const currentTheme: ThemeMode = theme === 'dark' ? 'dark' : 'light';
      await renderToCanvas(exportCanvas, {
        format,
        image,
        transform,
        metadata,
        highResScale: 2.5,
        qrCanvas: qrCanvasRef.current,
        showOverlay,
        theme: currentTheme,
      });

      const dataUrl = exportCanvas.toDataURL('image/png', 1.0);
      const link = document.createElement('a');
      link.download = `HackerGoa26-Pass-${format.toUpperCase()}-${(metadata.name || 'builder').replace(/\s+/g, '_')}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Export error:', err);
      alert('Failed to generate PNG image.');
    } finally {
      setIsExporting(false);
    }
  };

  // Copy Image to Clipboard
  const handleCopyToClipboard = async () => {
    try {
      const exportCanvas = document.createElement('canvas');
      const currentTheme: ThemeMode = theme === 'dark' ? 'dark' : 'light';
      await renderToCanvas(exportCanvas, {
        format,
        image,
        transform,
        metadata,
        highResScale: 2.5,
        qrCanvas: qrCanvasRef.current,
        showOverlay,
        theme: currentTheme,
      });

      exportCanvas.toBlob(async (blob) => {
        if (!blob) return;
        await navigator.clipboard.write([
          new ClipboardItem({ [blob.type]: blob }),
        ]);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }, 'image/png');
    } catch (err) {
      console.error('Copy error:', err);
      alert('Clipboard image copying is not supported on this browser.');
    }
  };

  // Share to X (Twitter) or Native Mobile Share with pre-filled caption & verification URL
  const shareCaption = `I'm heading to Hacker House Goa 2026! 🚀 Get your official Builder Pass here: https://hackergoa.dev/verify?id=${encodeURIComponent(badgeId)} #FrameInGoa #HackerGoa2026`;

  const handleTwitterShare = async () => {
    // Try Web Share API on mobile devices first if available
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        const exportCanvas = document.createElement('canvas');
        const currentTheme: ThemeMode = theme === 'dark' ? 'dark' : 'light';
        await renderToCanvas(exportCanvas, {
          format,
          image,
          transform,
          metadata,
          highResScale: 2.5,
          qrCanvas: qrCanvasRef.current,
          showOverlay,
          theme: currentTheme,
        });

        // Convert canvas to File blob if supported
        const blob = await new Promise<Blob | null>((resolve) =>
          exportCanvas.toBlob(resolve, 'image/png', 1.0)
        );

        if (blob && navigator.canShare && navigator.canShare({ files: [new File([blob], 'pass.png', { type: 'image/png' })] })) {
          const file = new File([blob], `hackergoa-2026-pass-${badgeId}.png`, { type: 'image/png' });
          await navigator.share({
            title: 'Hacker House Goa 2026 Pass',
            text: shareCaption,
            files: [file],
          });
          return;
        } else {
          await navigator.share({
            title: 'Hacker House Goa 2026 Pass',
            text: shareCaption,
            url: `https://hackergoa.dev/verify?id=${badgeId}`,
          });
          return;
        }
      } catch (e) {
        // Fallback to Twitter Web Intent if native share was dismissed or failed
      }
    }

    // Fallback to X (Twitter) Web Intent
    const tweetText = encodeURIComponent(shareCaption);
    window.open(`https://twitter.com/intent/tweet?text=${tweetText}`, '_blank');
  };

  return (
    <div className="w-full flex flex-col items-center gap-5">
      {/* Offscreen hidden QRCodeCanvas for rendering onto main card canvas */}
      <div className="fixed -top-[9999px] -left-[9999px] opacity-0 pointer-events-none" aria-hidden="true">
        <QRCodeCanvas
          ref={qrCanvasRef}
          value={passUrl}
          size={300}
          level="M"
          marginSize={2}
          bgColor={isDark ? '#09090B' : '#FFFFFF'}
          fgColor={isDark ? '#FAFAFA' : '#18181B'}
        />
      </div>

      {/* Canvas Frame Container with Sunset Gradient Border Glow & Palm Accents */}
      <div className="relative w-full max-w-md group">
        <div className="absolute -inset-1 bg-gradient-to-r from-orange-500 via-teal-500 to-cyan-500 rounded-2xl blur-md opacity-30 group-hover:opacity-50 transition duration-500 pointer-events-none" />

        <div
          className={`relative w-full aspect-3/4 rounded-xl overflow-hidden border p-2.5 transition-colors flex items-center justify-center ${
            isDark
              ? 'bg-zinc-950/95 border-zinc-800/80 shadow-xl'
              : 'bg-white border-zinc-200/90 shadow-xl'
          }`}
        >
          {/* Background Palm Tree Silhouette Accent */}
          <div className="absolute top-2 right-2 opacity-5 pointer-events-none text-orange-500 dark:text-cyan-400 select-none">
            <svg width="120" height="120" viewBox="0 0 100 100" fill="currentColor">
              <path d="M50 90 C55 70 65 55 80 45 C65 50 55 60 50 90 Z" />
              <path d="M50 90 C40 65 25 50 5 45 C25 52.5 40 65 50 90 Z" />
              <path d="M50 90 C55 60 70 35 90 25 C67.5 37.5 55 55 50 90 Z" />
              <path d="M50 90 C45 60 30 35 10 25 C32.5 37.5 45 55 50 90 Z" />
            </svg>
          </div>

          <canvas
            ref={canvasRef}
            className="w-full h-full object-contain rounded-lg relative z-10"
          />
        </div>
      </div>

      {/* QR Pass Link Bar */}
      <div
        className={`w-full max-w-md p-3 rounded-xl border flex items-center justify-between gap-2 text-xs transition-colors ${
          isDark
            ? 'bg-zinc-900/60 border-zinc-800 text-zinc-200'
            : 'bg-zinc-50/80 border-zinc-200 text-zinc-800'
        }`}
      >
        <div className="flex items-center gap-2 overflow-hidden">
          <QrCode className={`w-4 h-4 shrink-0 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`} />
          <div className="flex flex-col truncate">
            <div className="flex items-center gap-1.5">
              <span className={`font-semibold ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>Digital Pass</span>
              <span
                className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded border ${
                  isDark
                    ? 'text-zinc-300 bg-zinc-800 border-zinc-700'
                    : 'text-zinc-700 bg-white border-zinc-200'
                }`}
              >
                {badgeId}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onGenerateNewBadgeId && (
            <button
              type="button"
              onClick={onGenerateNewBadgeId}
              className={`px-2.5 py-1.5 font-medium text-xs rounded-lg border transition-colors cursor-pointer flex items-center gap-1 ${
                isDark
                  ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border-zinc-700'
                  : 'bg-white hover:bg-zinc-100 text-zinc-700 border-zinc-200'
              }`}
              title="Generate a new unique ID"
            >
              <RefreshCw className="w-3 h-3 text-zinc-500" />
              <span>Reset</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenPassPage ? onOpenPassPage(localPassUrl) : window.open(passUrl, '_blank')}
            className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer flex items-center gap-1 ${
              isDark
                ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border-zinc-700'
                : 'bg-white hover:bg-zinc-100 text-zinc-800 border-zinc-200'
            }`}
            title="Open Digital Pass Page"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View</span>
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="w-full max-w-md flex flex-col gap-2.5">
        {/* Save Pass Primary Button */}
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={isExporting}
          className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer border ${
            isDark
              ? 'bg-zinc-100 hover:bg-white text-zinc-900 border-white/20'
              : 'bg-zinc-900 hover:bg-zinc-800 text-white border-zinc-900'
          }`}
        >
          {isExporting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          <span>Save Pass</span>
        </button>

        <div className="grid grid-cols-2 gap-2 text-xs font-medium">
          {/* Copy Image */}
          <button
            type="button"
            onClick={handleCopyToClipboard}
            className={`py-2 px-3 rounded-xl border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              isDark
                ? 'bg-zinc-900/60 hover:bg-zinc-800 text-zinc-200 border-zinc-800'
                : 'bg-white hover:bg-zinc-50 text-zinc-700 border-zinc-200'
            }`}
          >
            {copied ? (
              <>
                <Check className={`w-3.5 h-3.5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
                <span className={`font-semibold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-zinc-500" />
                <span>Copy Image</span>
              </>
            )}
          </button>

          {/* Post to X */}
          <button
            type="button"
            onClick={handleTwitterShare}
            className={`py-2 px-3 rounded-xl border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              isDark
                ? 'bg-zinc-900/60 hover:bg-zinc-800 text-zinc-200 border-zinc-800'
                : 'bg-white hover:bg-zinc-50 text-zinc-700 border-zinc-200'
            }`}
          >
            <Share2 className="w-3.5 h-3.5 text-zinc-500" />
            <span>Post to X</span>
          </button>
        </div>
      </div>
    </div>
  );
};


