import React from 'react';
import { Sliders, RotateCcw, Sparkles } from 'lucide-react';
import { ImageTransform, ImageFilterStyle, ThemeMode } from '../types';

interface ImageAdjusterProps {
  transform: ImageTransform;
  onTransformChange: (transform: ImageTransform) => void;
  theme?: ThemeMode;
}

export const ImageAdjuster: React.FC<ImageAdjusterProps> = ({
  transform,
  onTransformChange,
  theme = 'light',
}) => {
  const isDark = theme === 'dark';

  const currentFilter = transform.filter || 'normal';

  const resetTransform = () => {
    onTransformChange({
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      filter: 'normal',
    });
  };

  const handleFilterChange = (filter: ImageFilterStyle) => {
    onTransformChange({
      ...transform,
      filter,
    });
  };

  const filters: { id: ImageFilterStyle; label: string }[] = [
    { id: 'normal', label: 'Normal' },
    { id: 'grayscale', label: 'Grayscale' },
    { id: 'contrast', label: 'High Contrast' },
    { id: 'warm', label: 'Warm Tone' },
  ];

  return (
    <div
      className={`p-3.5 rounded-xl border flex flex-col gap-3 text-xs transition-colors ${
        isDark
          ? 'bg-zinc-900/40 border-zinc-800/80 text-zinc-200'
          : 'bg-zinc-50/50 border-zinc-200/80 text-zinc-800'
      }`}
    >
      <div className={`flex items-center justify-between border-b pb-2 ${isDark ? 'border-zinc-800' : 'border-zinc-200'}`}>
        <span className={`font-semibold flex items-center gap-1.5 ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>
          <Sliders className={`w-3.5 h-3.5 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`} /> Photo Adjustments
        </span>
        <button
          type="button"
          onClick={resetTransform}
          className={`flex items-center gap-1 cursor-pointer text-[11px] font-medium transition-colors ${
            isDark ? 'text-zinc-400 hover:text-zinc-100' : 'text-zinc-500 hover:text-zinc-900'
          }`}
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Position & Zoom Controls */}
      <div className="grid grid-cols-3 gap-3">
        {/* Zoom Scale */}
        <div className="flex flex-col gap-1">
          <div className={`flex justify-between text-[11px] font-medium ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
            <span>Zoom</span>
            <span className="font-mono">{transform.zoom.toFixed(2)}x</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.5"
            step="0.05"
            value={transform.zoom}
            onChange={(e) => onTransformChange({ ...transform, zoom: parseFloat(e.target.value) })}
            className="cursor-pointer"
          />
        </div>

        {/* Horizontal Offset */}
        <div className="flex flex-col gap-1">
          <div className={`flex justify-between text-[11px] font-medium ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
            <span>Offset X</span>
            <span className="font-mono">{transform.offsetX}px</span>
          </div>
          <input
            type="range"
            min="-300"
            max="300"
            step="5"
            value={transform.offsetX}
            onChange={(e) => onTransformChange({ ...transform, offsetX: parseInt(e.target.value) })}
            className="cursor-pointer"
          />
        </div>

        {/* Vertical Offset */}
        <div className="flex flex-col gap-1">
          <div className={`flex justify-between text-[11px] font-medium ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
            <span>Offset Y</span>
            <span className="font-mono">{transform.offsetY}px</span>
          </div>
          <input
            type="range"
            min="-300"
            max="300"
            step="5"
            value={transform.offsetY}
            onChange={(e) => onTransformChange({ ...transform, offsetY: parseInt(e.target.value) })}
            className="cursor-pointer"
          />
        </div>
      </div>

      {/* Image Filter Style Options */}
      <div className="flex flex-col gap-1.5 pt-1">
        <div className={`flex items-center justify-between text-[11px] font-medium ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Image Filter
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {filters.map((f) => {
            const isActive = currentFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => handleFilterChange(f.id)}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-medium transition-all cursor-pointer border text-center ${
                  isActive
                    ? isDark
                      ? 'bg-zinc-100 text-zinc-900 border-zinc-100 shadow-2xs font-semibold'
                      : 'bg-zinc-900 text-white border-zinc-900 shadow-2xs font-semibold'
                    : isDark
                    ? 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    : 'bg-white border-zinc-200 text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

