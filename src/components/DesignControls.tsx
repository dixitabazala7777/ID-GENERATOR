import React from 'react';
import { RefreshCw } from 'lucide-react';
import { CardFormat, BuilderMetadata, ThemeMode } from '../types';

interface DesignControlsProps {
  format: CardFormat;
  onFormatChange: (format: CardFormat) => void;
  metadata: BuilderMetadata;
  onMetadataChange: (metadata: BuilderMetadata) => void;
  showOverlay: boolean;
  onShowOverlayChange: (show: boolean) => void;
  badgeId: string;
  onBadgeIdChange: (newId: string) => void;
  onGenerateNewBadgeId: () => void;
  theme?: ThemeMode;
}

export const DesignControls: React.FC<DesignControlsProps> = ({
  format,
  onFormatChange,
  metadata,
  onMetadataChange,
  showOverlay,
  onShowOverlayChange,
  badgeId,
  onBadgeIdChange,
  onGenerateNewBadgeId,
  theme = 'light',
}) => {
  const isDark = theme === 'dark';

  return (
    <div className="w-full flex flex-col gap-4">
      {/* 1. Format Switcher Segmented Control */}
      <div className="flex flex-col gap-1.5">
        <label className={`text-xs font-semibold ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
          Pass Format
        </label>
        <div
          className={`grid grid-cols-2 gap-1 p-1 rounded-xl border transition-colors ${
            isDark ? 'bg-zinc-950/80 border-zinc-800' : 'bg-zinc-100/80 border-zinc-200'
          }`}
        >
          <button
            type="button"
            onClick={() => onFormatChange('pfp')}
            className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              format === 'pfp'
                ? isDark
                  ? 'bg-zinc-100 text-zinc-900 shadow-2xs'
                  : 'bg-zinc-900 text-white shadow-2xs'
                : isDark
                ? 'text-zinc-400 hover:text-zinc-200'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Format A (PFP Frame)
          </button>

          <button
            type="button"
            onClick={() => onFormatChange('idcard')}
            className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              format === 'idcard'
                ? isDark
                  ? 'bg-zinc-100 text-zinc-900 shadow-2xs'
                  : 'bg-zinc-900 text-white shadow-2xs'
                : isDark
                ? 'text-zinc-400 hover:text-zinc-200'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Format B (Builder ID Card)
          </button>
        </div>
      </div>

      {/* 2. Badge ID Code */}
      <div className="flex flex-col gap-1.5">
        <label className={`text-xs font-semibold ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
          Pass Reference ID
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={badgeId}
            onChange={(e) => onBadgeIdChange(e.target.value)}
            placeholder="HHG-2026-X8F2A"
            className={`flex-1 px-3 py-2 rounded-lg border font-mono text-xs font-semibold focus:outline-none focus:ring-1 ${
              isDark
                ? 'bg-zinc-950/80 border-zinc-800 text-zinc-100 focus:ring-zinc-400 placeholder:text-zinc-600'
                : 'bg-white border-zinc-200 text-zinc-900 focus:ring-zinc-700 placeholder:text-zinc-400'
            }`}
          />
          <button
            type="button"
            onClick={onGenerateNewBadgeId}
            className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer border shrink-0 transition-all ${
              isDark
                ? 'bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-200'
                : 'bg-zinc-100 hover:bg-zinc-200 border-zinc-200 text-zinc-800'
            }`}
            title="Generate a fresh unique pass ID"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Generate ID</span>
          </button>
        </div>
      </div>

      {/* 3. Builder Metadata Inputs */}
      <div className="flex flex-col gap-3 pt-1">
        <label className={`text-xs font-semibold ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
          Builder Details
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Full Name */}
          <div className="flex flex-col gap-1">
            <span className={`text-[11px] font-medium ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>Full Name</span>
            <input
              type="text"
              value={metadata.name}
              onChange={(e) => onMetadataChange({ ...metadata, name: e.target.value })}
              placeholder="Aarav Sharma"
              className={`px-3 py-2 rounded-lg border text-xs focus:outline-none focus:ring-1 ${
                isDark
                  ? 'bg-zinc-950/80 border-zinc-800 text-zinc-100 focus:ring-zinc-400 placeholder:text-zinc-600'
                  : 'bg-white border-zinc-200 text-zinc-900 focus:ring-zinc-700 placeholder:text-zinc-400'
              }`}
            />
          </div>

          {/* Twitter Handle */}
          <div className="flex flex-col gap-1">
            <span className={`text-[11px] font-medium ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>Handle</span>
            <input
              type="text"
              value={metadata.handle}
              onChange={(e) => onMetadataChange({ ...metadata, handle: e.target.value })}
              placeholder="@aarav_builds"
              className={`px-3 py-2 rounded-lg border text-xs focus:outline-none focus:ring-1 ${
                isDark
                  ? 'bg-zinc-950/80 border-zinc-800 text-zinc-100 focus:ring-zinc-400 placeholder:text-zinc-600'
                  : 'bg-white border-zinc-200 text-zinc-900 focus:ring-zinc-700 placeholder:text-zinc-400'
              }`}
            />
          </div>
        </div>

        {/* Role / Stack */}
        <div className="flex flex-col gap-1">
          <span className={`text-[11px] font-medium ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>Stack / Role</span>
          <input
            type="text"
            value={metadata.role}
            onChange={(e) => onMetadataChange({ ...metadata, role: e.target.value })}
            placeholder="Rust &amp; Systems Developer"
            className={`px-3 py-2 rounded-lg border text-xs focus:outline-none focus:ring-1 ${
              isDark
                ? 'bg-zinc-950/80 border-zinc-800 text-zinc-100 focus:ring-zinc-400 placeholder:text-zinc-600'
                : 'bg-white border-zinc-200 text-zinc-900 focus:ring-zinc-700 placeholder:text-zinc-400'
            }`}
          />
        </div>
      </div>

      {/* 4. Graphic Overlay Toggle Checkbox */}
      <div className="flex items-center gap-2.5 pt-1">
        <input
          type="checkbox"
          id="showOverlayCheckbox"
          checked={showOverlay}
          onChange={(e) => onShowOverlayChange(e.target.checked)}
          className={`w-4 h-4 rounded accent-zinc-900 dark:accent-zinc-100 cursor-pointer shrink-0`}
        />
        <label htmlFor="showOverlayCheckbox" className={`text-xs font-medium cursor-pointer select-none ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
          Show official event branding &amp; hashtag overlay
        </label>
      </div>
    </div>
  );
};


