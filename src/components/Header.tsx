import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { ThemeMode } from '../types';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({ theme, onToggleTheme }) => {
  const isDark = theme === 'dark';

  return (
    <header
      className={`w-full px-4 py-3.5 md:px-8 border-b transition-colors duration-200 sticky top-0 z-50 backdrop-blur-md ${
        isDark
          ? 'bg-zinc-950/90 border-zinc-800/80 text-zinc-100 shadow-xs'
          : 'bg-white/90 border-zinc-200/80 text-zinc-900 shadow-2xs'
      }`}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-base md:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              HackerGoa '26 Pass Creator
            </h1>
            <span
              className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border tracking-wider ${
                isDark
                  ? 'bg-zinc-800/80 text-zinc-300 border-zinc-700'
                  : 'bg-zinc-100 text-zinc-700 border-zinc-200'
              }`}
            >
              BUILDER PASS
            </span>
          </div>
          <p className={`text-xs mt-0.5 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
            Get your official builder pass, customize your frame, and share it with the community.
          </p>
        </div>

        {/* Theme Toggle Button */}
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer border active:scale-98 ${
            isDark
              ? 'bg-zinc-900 hover:bg-zinc-800 border-zinc-800 text-zinc-200'
              : 'bg-zinc-50 hover:bg-zinc-100 border-zinc-200 text-zinc-700'
          }`}
        >
          {isDark ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="hidden sm:inline font-mono text-[11px]">Light</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-zinc-700 shrink-0" />
              <span className="hidden sm:inline font-mono text-[11px]">Dark</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};


