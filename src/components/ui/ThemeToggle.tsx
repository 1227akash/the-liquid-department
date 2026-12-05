'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/components/providers/ThemeProvider';
import { cn } from '@/lib/utils';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

/**
 * Smoked Optical Glass Lunar / Solar pill switch with mercury stretch transition.
 */
export function ThemeToggle({ className, showLabel = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Lunar Mode (Switch to Solar Light)' : 'Solar Mode (Switch to Lunar Dark)'}
      className={cn(
        'group relative inline-flex items-center h-9 w-[74px] rounded-full p-1 border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-x-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold',
        isDark
          ? 'bg-[#0C0B0B]/90 border-gold/40 shadow-[0_6px_18px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.16)]'
          : 'bg-[#EFE6D5]/95 border-gold/55 shadow-[0_6px_18px_rgba(166,118,22,0.18),inset_0_1px_1px_rgba(255,255,255,0.85)]',
        showLabel && 'w-auto pr-3 gap-2',
        className
      )}
    >
      {/* Top optical specular gloss */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2 top-0.5 h-3 rounded-full bg-gradient-to-b from-white/25 to-transparent"
      />

      {/* Mode Track Labels */}
      {!showLabel && (
        <span
          aria-hidden="true"
          className={cn(
            'absolute text-[9px] uppercase tracking-wider font-semibold transition-opacity duration-300',
            isDark ? 'left-2.5 text-champagne/80' : 'right-2.5 text-[#805412]'
          )}
        >
          {isDark ? 'Dark' : 'Light'}
        </span>
      )}

      {/* Mercury Sliding Puck */}
      <span
        className={cn(
          'relative z-10 inline-flex items-center justify-center w-7 h-7 rounded-full transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-active:w-8',
          isDark
            ? 'translate-x-[36px] bg-gradient-to-b from-[#231F1B] to-[#0E0C0A] border border-gold/55 text-gold shadow-[0_0_14px_rgba(224,180,86,0.45)]'
            : 'translate-x-0 bg-gradient-to-b from-[#FFF2CE] via-[#E0B456] to-[#B5892E] border border-white/70 text-[#080808] shadow-[0_0_14px_rgba(224,180,86,0.55)]',
          showLabel && 'translate-x-0'
        )}
      >
        {isDark ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
      </span>

      {showLabel && (
        <span className="relative z-10 text-[11px] uppercase tracking-[0.14em] font-medium text-pearl">
          {isDark ? 'Lunar' : 'Solar'}
        </span>
      )}
    </button>
  );
}
