import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';

interface WebcamCaptureProps {
  onCapture: (imageEl: HTMLImageElement) => void;
}

export const WebcamCapture: React.FC<WebcamCaptureProps> = ({ onCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isMirrored, setIsMirrored] = useState<boolean>(true);
  const [flash, setFlash] = useState<boolean>(false);
  const [lastCapturedThumb, setLastCapturedThumb] = useState<string | null>(null);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const startStream = useCallback(async () => {
    stopStream();
    setError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = mediaStream;
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current
            ?.play()
            .then(() => setIsStreaming(true))
            .catch((e) => {
              console.error('Video play error:', e);
              setIsStreaming(true);
            });
        };
      }
    } catch (err: any) {
      console.error('Webcam access error:', err);
      setError('Unable to access webcam. Please verify camera permissions in your browser.');
    }
  }, [stopStream]);

  useEffect(() => {
    startStream();
    return () => stopStream();
  }, [startStream, stopStream]);

  const handleCapture = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;

    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (isMirrored) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, width, height);

    // Trigger visual shutter flash
    setFlash(true);
    setTimeout(() => setFlash(false), 200);

    const dataUrl = canvas.toDataURL('image/png');
    setLastCapturedThumb(dataUrl);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      onCapture(img);
    };
    img.src = dataUrl;
  };

  return (
    <div className="w-full flex flex-col items-center gap-2.5">
      <div className="relative w-full aspect-4/3 rounded-xl overflow-hidden bg-slate-900 flex items-center justify-center border border-slate-800">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover ${isMirrored ? 'scale-x-[-1]' : ''}`}
        />

        {/* Shutter Flash Effect */}
        {flash && <div className="absolute inset-0 bg-white opacity-80 transition-opacity duration-200" />}

        {error && (
          <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center p-4 text-center text-slate-200">
            <AlertCircle className="w-6 h-6 text-rose-400 mb-2" />
            <p className="text-xs font-medium mb-2">{error}</p>
            <button
              type="button"
              onClick={startStream}
              className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-900 text-xs font-semibold cursor-pointer hover:bg-white"
            >
              Retry Camera Access
            </button>
          </div>
        )}
      </div>

      {/* Snapshot Success Banner */}
      {lastCapturedThumb && (
        <div className="w-full p-2 rounded-lg bg-emerald-950/40 border border-emerald-800/80 flex items-center justify-between text-xs text-emerald-300">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="font-medium text-[11px]">Snapshot applied to badge</span>
          </div>
          <img
            src={lastCapturedThumb}
            alt="Captured preview"
            className="w-6 h-6 object-cover rounded border border-emerald-700/80"
          />
        </div>
      )}

      {/* Controls */}
      <div className="w-full flex items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onClick={() => setIsMirrored(!isMirrored)}
          className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium cursor-pointer transition-colors"
        >
          {isMirrored ? 'Unmirror' : 'Mirror'}
        </button>

        <button
          type="button"
          onClick={handleCapture}
          disabled={!isStreaming}
          className="flex-1 py-2 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white dark:text-slate-900 active:scale-98 disabled:opacity-50 text-white font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-2xs transition-colors"
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Take Snapshot</span>
        </button>
      </div>
    </div>
  );
};
