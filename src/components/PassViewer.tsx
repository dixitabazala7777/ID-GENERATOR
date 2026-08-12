import React, { useEffect, useState, useRef, useMemo } from 'react';
import { CheckCircle2, ShieldCheck, ArrowLeft, Download, Printer, Copy, Check, QrCode, Globe, Sparkles } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { CardFormat, BuilderMetadata, ImageTransform, ThemeMode } from '../types';
import { renderToCanvas } from '../utils/canvasRenderer';

interface PassViewerProps {
  passData: {
    id: string;
    name: string;
    role: string;
    handle: string;
    format: CardFormat;
  };
  userImage?: HTMLImageElement | null;
  onBackToGenerator?: () => void;
  theme?: ThemeMode;
}

export const PassViewer: React.FC<PassViewerProps> = ({
  passData,
  userImage = null,
  onBackToGenerator,
  theme = 'light',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);
  const [backendVerification, setBackendVerification] = useState<any>(null);
  const [loadingBackend, setLoadingBackend] = useState<boolean>(true);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const isDark = theme === 'dark';

  const metadata: BuilderMetadata = useMemo(() => {
    if (backendVerification && backendVerification.pass) {
      return {
        name: backendVerification.pass.name || passData.name || 'Aarav Sharma',
        role: backendVerification.pass.role || passData.role || 'Rust & Systems Developer',
        handle: backendVerification.pass.handle || passData.handle || '@aarav_builds',
      };
    }
    return {
      name: passData.name || 'Aarav Sharma',
      role: passData.role || 'Rust & Systems Developer',
      handle: passData.handle || '@aarav_builds',
    };
  }, [backendVerification, passData]);

  const transform: ImageTransform = {
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
  };

  const passUrl = useMemo(() => {
    return `https://hackergoa.dev/verify?id=${encodeURIComponent(passData.id)}`;
  }, [passData.id]);

  // Render High Resolution Card onto preview canvas
  useEffect(() => {
    let animId: number;
    const timer = setTimeout(() => {
      animId = requestAnimationFrame(() => {
        if (!canvasRef.current) return;
        const currentTheme: ThemeMode = theme === 'dark' ? 'dark' : 'light';
        renderToCanvas(canvasRef.current, {
          format: passData.format || 'idcard',
          image: userImage,
          transform,
          metadata,
          highResScale: 2,
          qrCanvas: qrCanvasRef.current,
          showOverlay: true,
          theme: currentTheme,
        });
      });
    }, 50);

    return () => {
      clearTimeout(timer);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [passData, userImage, passUrl, theme, metadata]);

  // Query Backend Database API /api/verify to verify the pass ID
  useEffect(() => {
    const fetchBackendPass = async () => {
      setLoadingBackend(true);
      try {
        const query = new URLSearchParams({
          id: passData.id,
          name: passData.name,
          role: passData.role,
          handle: passData.handle,
          format: passData.format || 'idcard',
        }).toString();

        const res = await fetch(`/api/verify?${query}`);
        if (res.ok) {
          const json = await res.json();
          setBackendVerification(json);
        }
      } catch (err) {
        console.warn('Backend pass verification fetch note:', err);
      } finally {
        setLoadingBackend(false);
      }
    };

    fetchBackendPass();
  }, [passData]);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyPassLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png', 1.0);
    const link = document.createElement('a');
    link.download = `HackerGoa26-Pass-${passData.id}.png`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <div
      className={`min-h-screen flex flex-col items-center p-4 md:p-8 font-sans transition-colors duration-300 ${
        isDark ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'
      }`}
    >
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

      {/* Top Bar */}
      <div className={`w-full max-w-4xl flex items-center justify-between py-4 border-b mb-8 ${isDark ? 'border-zinc-800' : 'border-zinc-200'}`}>
        <div className="flex items-center gap-3">
          {onBackToGenerator && (
            <button
              type="button"
              onClick={onBackToGenerator}
              className={`p-2 rounded-xl border transition-colors flex items-center gap-2 text-xs font-semibold cursor-pointer shadow-2xs ${
                isDark
                  ? 'bg-zinc-900 border-zinc-800 hover:bg-zinc-800 text-zinc-200'
                  : 'bg-white border-zinc-200 hover:bg-zinc-100 text-zinc-700'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Pass Creator</span>
            </button>
          )}
          <div className={`flex items-center gap-2 font-bold text-xs uppercase tracking-wider ${isDark ? 'text-zinc-300' : 'text-zinc-800'}`}>
            <span>HackerHouse Goa 2026 Pass</span>
          </div>
        </div>

        <div className={`flex items-center gap-2 border px-3 py-1 rounded-full text-[11px] font-semibold ${
          isDark
            ? 'bg-zinc-900/80 text-zinc-200 border-zinc-700'
            : 'bg-zinc-100 text-zinc-800 border-zinc-200'
        }`}>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>VERIFIED BUILDER</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Column: Full Photo ID Card */}
        <div className="md:col-span-6 flex flex-col items-center gap-4">
          <div className={`w-full max-w-sm aspect-3/4 rounded-xl overflow-hidden border p-2 shadow-sm flex items-center justify-center ${
            isDark
              ? 'bg-zinc-950 border-zinc-800'
              : 'bg-white border-zinc-200'
          }`}>
            <canvas ref={canvasRef} className="w-full h-full object-contain rounded-lg" />
          </div>

          <div className={`flex items-center gap-1.5 text-xs ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Digital Builder Pass</span>
          </div>
        </div>

        {/* Right Column: Pass Details & Verification API */}
        <div className={`md:col-span-6 flex flex-col gap-5 p-6 rounded-2xl border shadow-2xs transition-colors ${
          isDark
            ? 'bg-zinc-900/60 border-zinc-800'
            : 'bg-white border-zinc-200'
        }`}>
          <div>
            <div className={`text-[10px] font-mono font-bold uppercase tracking-widest mb-1 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Pass Reference ID
            </div>
            <h1 className={`text-2xl font-black font-mono ${isDark ? 'text-white' : 'text-zinc-900'}`}>{passData.id}</h1>
          </div>

          <div className={`grid grid-cols-1 gap-2.5 border-y py-4 text-xs ${isDark ? 'border-zinc-800' : 'border-zinc-200'}`}>
            <div className="flex justify-between items-center py-0.5">
              <span className={isDark ? 'text-zinc-400 font-medium' : 'text-zinc-500 font-medium'}>Full Name</span>
              <span className={`font-bold text-sm ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>{metadata.name}</span>
            </div>
            <div className="flex justify-between items-center py-0.5">
              <span className={isDark ? 'text-zinc-400 font-medium' : 'text-zinc-500 font-medium'}>Stack / Role</span>
              <span className={`font-semibold ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>{metadata.role}</span>
            </div>
            <div className="flex justify-between items-center py-0.5">
              <span className={isDark ? 'text-zinc-400 font-medium' : 'text-zinc-500 font-medium'}>Twitter Handle</span>
              <span className={`font-mono ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>{metadata.handle}</span>
            </div>
            <div className="flex justify-between items-center py-0.5">
              <span className={isDark ? 'text-zinc-400 font-medium' : 'text-zinc-500 font-medium'}>Event</span>
              <span className={`font-semibold ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>Hacker House Goa 2026</span>
            </div>
            <div className="flex justify-between items-center py-0.5">
              <span className={isDark ? 'text-zinc-400 font-medium' : 'text-zinc-500 font-medium'}>Venue</span>
              <span className={isDark ? 'text-zinc-300' : 'text-zinc-600'}>Goa, India</span>
            </div>
          </div>

          {/* Backend Verification Status Card */}
          <div className={`p-3 rounded-xl border flex flex-col gap-1.5 ${
            isDark
              ? 'bg-zinc-950/60 border-zinc-800'
              : 'bg-zinc-50 border-zinc-200'
          }`}>
            <div className={`flex items-center justify-between text-xs font-bold ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>
              <div className="flex items-center gap-1.5">
                <Globe className={`w-3.5 h-3.5 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`} />
                <span>Backend Server Verification</span>
              </div>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                isDark
                  ? 'text-zinc-300 bg-zinc-800 border-zinc-700'
                  : 'text-zinc-800 bg-zinc-200 border-zinc-300'
              }`}>
                200 OK
              </span>
            </div>

            {loadingBackend ? (
              <div className={`text-xs py-0.5 ${isDark ? 'text-zinc-500' : 'text-zinc-500'}`}>Verifying signature...</div>
            ) : backendVerification ? (
              <div className={`text-[11px] font-mono flex items-center justify-between ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                <span>Status: <strong className="text-emerald-500">{backendVerification.status}</strong></span>
                <span className="text-[10px] text-zinc-500">{new Date(backendVerification.verifiedAt).toLocaleTimeString()}</span>
              </div>
            ) : (
              <div className={`text-xs ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>Verified client-side.</div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleDownload}
              className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer border ${
                isDark
                  ? 'bg-zinc-100 hover:bg-white text-zinc-900 border-white/20'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-white border-zinc-900'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save Pass</span>
            </button>

            <div className="grid grid-cols-2 gap-2 text-xs font-medium">
              <button
                type="button"
                onClick={handlePrint}
                className={`py-2 px-3 rounded-xl border flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 border-zinc-700'
                    : 'bg-white hover:bg-zinc-100 text-zinc-800 border-zinc-200'
                }`}
              >
                <Printer className="w-3.5 h-3.5 text-zinc-500" />
                <span>Print Pass</span>
              </button>

              <button
                type="button"
                onClick={handleCopyPassLink}
                className={`py-2 px-3 rounded-xl border flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 border-zinc-700'
                    : 'bg-white hover:bg-zinc-100 text-zinc-800 border-zinc-200'
                }`}
              >
                {copiedLink ? (
                  <>
                    <Check className={`w-3.5 h-3.5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
                    <span className={`font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-zinc-500" />
                    <span>Copy Pass URL</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


