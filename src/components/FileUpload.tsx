import React, { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { ThemeMode } from '../types';

interface FileUploadProps {
  onImageLoaded: (img: HTMLImageElement) => void;
  theme?: ThemeMode;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onImageLoaded, theme = 'light' }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const isDark = theme === 'dark';

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (JPG, PNG, WEBP, HEIC).');
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => onImageLoaded(img);
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="w-full">
      {/* File Drop Box */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`w-full py-5 px-4 rounded-xl border border-dashed transition-all cursor-pointer text-center flex flex-col items-center justify-center gap-1.5 ${
          isDragging
            ? isDark
              ? 'border-zinc-400 bg-zinc-800/80'
              : 'border-zinc-700 bg-zinc-100'
            : isDark
            ? 'border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 hover:border-zinc-700'
            : 'border-zinc-200 bg-zinc-50/50 hover:bg-zinc-50 hover:border-zinc-300'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.heic"
          onChange={handleFileChange}
          className="hidden"
        />
        <Upload className={`w-5 h-5 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`} />
        <p className={`text-xs font-medium ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>
          {fileName ? fileName : 'Click or drop photo here (JPG, PNG, WebP, HEIC)'}
        </p>
      </div>
    </div>
  );
};


