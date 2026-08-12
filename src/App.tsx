import React, { useState, useEffect } from 'react';
import { Camera, Upload } from 'lucide-react';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { WebcamCapture } from './components/WebcamCapture';
import { ImageAdjuster } from './components/ImageAdjuster';
import { DesignControls } from './components/DesignControls';
import { CardPreview } from './components/CardPreview';
import { PassViewer } from './components/PassViewer';
import { InputMode, CardFormat, ImageTransform, BuilderMetadata, ThemeMode } from './types';

const generateCryptographicBadgeId = (): string => {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const timePrefix = Date.now().toString(36).toUpperCase().slice(-3);
  let entropy = '';

  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const randomBytes = new Uint8Array(4);
    window.crypto.getRandomValues(randomBytes);
    for (let i = 0; i < 4; i++) {
      entropy += chars[randomBytes[i] % chars.length];
    }
  } else {
    for (let i = 0; i < 4; i++) {
      entropy += chars[Math.floor(Math.random() * chars.length)];
    }
  }

  return `HHG-2026-${timePrefix}${entropy}`;
};

export function App() {
  const [view, setView] = useState<'editor' | 'pass'>('editor');
  const [inputMode, setInputMode] = useState<InputMode>('file');
  const [format, setFormat] = useState<CardFormat>('pfp');
  const [userImage, setUserImage] = useState<HTMLImageElement | null>(null);
  const [theme, setTheme] = useState<ThemeMode>('light');

  const [badgeId, setBadgeId] = useState<string>(() => generateCryptographicBadgeId());

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleGenerateNewBadgeId = () => {
    const newId = generateCryptographicBadgeId();
    setBadgeId(newId);
  };

  const [transform, setTransform] = useState<ImageTransform>({
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
  });

  const [metadata, setMetadata] = useState<BuilderMetadata>({
    name: 'Aarav Sharma',
    role: 'Rust & Systems Developer',
    handle: '@aarav_builds',
  });

  const [showOverlay, setShowOverlay] = useState<boolean>(true);

  // Active pass data when viewing digital pass screen
  const [activePassData, setActivePassData] = useState<{
    id: string;
    name: string;
    role: string;
    handle: string;
    format: CardFormat;
  }>({
    id: 'HHG-2026-BUILDER',
    name: 'Aarav Sharma',
    role: 'Rust & Systems Developer',
    handle: '@aarav_builds',
    format: 'idcard',
  });

  // Check URL parameters on mount or hash change to detect scanned QR code pass links
  useEffect(() => {
    const checkUrlPassParams = () => {
      const url = new URL(window.location.href);
      const search = url.searchParams;
      const isPassRoute = window.location.pathname.startsWith('/pass') || window.location.pathname.startsWith('/verify') || search.get('pass') === '1' || search.has('id');

      if (isPassRoute && (search.get('name') || search.get('id'))) {
        setActivePassData({
          id: search.get('id') || 'HHG-2026-BUILDER',
          name: search.get('name') || 'Aarav Sharma',
          role: search.get('role') || 'Rust & Systems Developer',
          handle: search.get('handle') || '@aarav_builds',
          format: (search.get('format') as CardFormat) || 'idcard',
        });
        setView('pass');
      }
    };

    checkUrlPassParams();
    window.addEventListener('popstate', checkUrlPassParams);
    return () => window.removeEventListener('popstate', checkUrlPassParams);
  }, []);

  const handleImageLoaded = (img: HTMLImageElement) => {
    setUserImage(img);
    setTransform({ zoom: 1, offsetX: 0, offsetY: 0 });
  };

  // Open digital pass screen
  const handleOpenPassPage = (passUrlStr: string) => {
    try {
      const url = new URL(passUrlStr);
      const search = url.searchParams;
      setActivePassData({
        id: search.get('id') || 'HHG-2026-BUILDER',
        name: search.get('name') || metadata.name,
        role: search.get('role') || metadata.role,
        handle: search.get('handle') || metadata.handle,
        format,
      });
      setView('pass');
      window.history.pushState({}, '', passUrlStr);
    } catch (e) {
      setView('pass');
    }
  };

  const handleBackToEditor = () => {
    setView('editor');
    window.history.pushState({}, '', '/');
  };

  const isDark = theme === 'dark';

  // If in 'pass' view mode, render the standalone PassViewer
  if (view === 'pass') {
    return (
      <PassViewer
        passData={activePassData}
        userImage={userImage}
        onBackToGenerator={handleBackToEditor}
        theme={theme}
      />
    );
  }

  return (
    <div
      className={`min-h-screen font-sans flex flex-col transition-colors duration-300 ${
        isDark ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'
      }`}
    >
      {/* Top Header */}
      <Header theme={theme} onToggleTheme={handleToggleTheme} />

      {/* Main Container - 2 Column Layout */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Input Form & Controls (7 cols) */}
          <div
            className={`lg:col-span-7 p-5 md:p-6 rounded-2xl border flex flex-col gap-6 backdrop-blur-md shadow-md transition-colors ${
              isDark
                ? 'bg-zinc-900/80 border-zinc-800'
                : 'bg-white/80 border-zinc-200/80 shadow-zinc-200/50'
            }`}
          >
            {/* Input Mode Switcher (Upload File vs Use Webcam) */}
            <div className="flex flex-col gap-1.5">
              <label className={`text-xs font-semibold ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                Your Photo
              </label>
              <div
                className={`grid grid-cols-2 gap-1 p-1 rounded-xl border transition-colors ${
                  isDark ? 'bg-zinc-950/80 border-zinc-800' : 'bg-zinc-100/80 border-zinc-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setInputMode('file')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    inputMode === 'file'
                      ? isDark
                        ? 'bg-zinc-100 text-zinc-900 shadow-2xs'
                        : 'bg-zinc-900 text-white shadow-2xs'
                      : isDark
                      ? 'text-zinc-400 hover:text-zinc-200'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload File</span>
                </button>

                <button
                  type="button"
                  onClick={() => setInputMode('webcam')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    inputMode === 'webcam'
                      ? isDark
                        ? 'bg-zinc-100 text-zinc-900 shadow-2xs'
                        : 'bg-zinc-900 text-white shadow-2xs'
                      : isDark
                      ? 'text-zinc-400 hover:text-zinc-200'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Webcam</span>
                </button>
              </div>
            </div>

            {/* Photo Input Component */}
            {inputMode === 'file' ? (
              <FileUpload onImageLoaded={handleImageLoaded} theme={theme} />
            ) : (
              <WebcamCapture onCapture={handleImageLoaded} />
            )}

            {/* Photo Position & Scale Controls (Zoom & Offsets) */}
            <ImageAdjuster transform={transform} onTransformChange={setTransform} theme={theme} />

            {/* Format & Builder Details Form Controls */}
            <div className={`border-t pt-5 ${isDark ? 'border-zinc-800' : 'border-zinc-200'}`}>
              <DesignControls
                format={format}
                onFormatChange={setFormat}
                metadata={metadata}
                onMetadataChange={setMetadata}
                showOverlay={showOverlay}
                onShowOverlayChange={setShowOverlay}
                badgeId={badgeId}
                onBadgeIdChange={setBadgeId}
                onGenerateNewBadgeId={handleGenerateNewBadgeId}
                theme={theme}
              />
            </div>
          </div>

          {/* Right Column: Live Canvas Preview (5 cols) */}
          <div
            className={`lg:col-span-5 p-5 md:p-6 rounded-2xl border flex flex-col items-center gap-4 lg:sticky lg:top-24 backdrop-blur-md shadow-2xs transition-colors ${
              isDark
                ? 'bg-zinc-900/60 border-zinc-800'
                : 'bg-white border-zinc-200'
            }`}
          >
            <h2 className={`text-xs font-semibold self-start ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
              Badge Preview
            </h2>

            <CardPreview
              format={format}
              image={userImage}
              transform={transform}
              metadata={metadata}
              showOverlay={showOverlay}
              badgeId={badgeId}
              onGenerateNewBadgeId={handleGenerateNewBadgeId}
              onOpenPassPage={handleOpenPassPage}
              theme={theme}
            />
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className={`w-full border-t py-4 text-center text-xs transition-colors ${
        isDark ? 'border-zinc-800/80 text-zinc-500 bg-zinc-900/60' : 'border-zinc-200/80 text-zinc-500 bg-white/80'
      }`}>
        HackerGoa '26 • Pass Creator
      </footer>
    </div>
  );

}

export default App;

