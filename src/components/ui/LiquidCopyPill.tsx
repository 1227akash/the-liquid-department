'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LiquidCopyPillProps {
  value: string;
  label?: string;
  className?: string;
}

/**
 * Smoked optical glass copy pill inspired by liquid mitosis split feedback:
 * clicking pops a floating "Copied" optical chip upward with spring easing.
 */
export function LiquidCopyPill({ value, label, className }: LiquidCopyPillProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className={cn('relative inline-flex flex-col items-center', className)}>
      {/* Mitosis floating feedback chip */}
      <span
        role="status"
        aria-live="polite"
        className={cn(
          'pointer-events-none absolute -top-9 px-3 py-1 rounded-full text-[10px] uppercase tracking-[0.18em] font-semibold bg-gradient-to-b from-[#F3DAA0] to-[#D4AF37] text-[#080808] shadow-[0_6px_18px_rgba(224,180,86,0.4)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]',
          copied ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-3 scale-75'
        )}
      >
        Copied
      </span>

      <button
        type="button"
        onClick={handleCopy}
        className={cn(
          'group relative inline-flex items-center gap-2.5 px-4 py-2 rounded-full border text-xs transition-all duration-300 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold',
          copied
            ? 'bg-gradient-to-b from-[#E0B456] to-[#A67616] text-[#080808] border-[#FFF2CE]/60 shadow-[0_0_24px_rgba(224,180,86,0.45)]'
            : 'bg-carbon/85 text-pearl border-gold/35 shadow-[0_6px_20px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.16)] hover:border-gold'
        )}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-0.5 h-1/2 rounded-full bg-gradient-to-b from-white/20 to-transparent"
        />
        {copied ? (
          <Check className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <Copy className="w-3.5 h-3.5 text-gold shrink-0 group-hover:scale-110 transition-transform" />
        )}
        <span className="relative z-10 font-medium tracking-wide">{label || value}</span>
      </button>
    </div>
  );
}
