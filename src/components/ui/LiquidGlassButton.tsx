'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';

interface LiquidGlassButtonProps {
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  variant?: 'gold' | 'crimson' | 'smoked';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children: React.ReactNode;
  target?: string;
  rel?: string;
}

const VARIANT_CLASSES: Record<NonNullable<LiquidGlassButtonProps['variant']>, string> = {
  gold: 'bg-gradient-to-b from-[#F3DAA0] via-[#E0B456] to-[#B5892E] text-[#080808] border border-[#FFF2CE]/60 shadow-[0_8px_28px_rgba(224,180,86,0.32),inset_0_1px_1px_rgba(255,255,255,0.75)] hover:shadow-[0_10px_36px_rgba(224,180,86,0.52),inset_0_1px_2px_rgba(255,255,255,0.9)]',
  crimson:
    'bg-gradient-to-b from-[#B3192F] via-[#920E20] to-[#560713] text-[#F7F1E6] border border-[#E0B456]/40 shadow-[0_8px_28px_rgba(146,14,32,0.42),inset_0_1px_1px_rgba(255,255,255,0.28)] hover:shadow-[0_10px_34px_rgba(146,14,32,0.6),inset_0_1px_2px_rgba(255,255,255,0.4)]',
  smoked:
    'bg-obsidian/80 text-pearl border border-gold/40 shadow-[0_8px_26px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.18)] hover:border-gold hover:text-gold',
};

const SIZE_CLASSES: Record<NonNullable<LiquidGlassButtonProps['size']>, string> = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-7 py-3.5 text-sm',
  lg: 'px-8 py-4 text-base',
};

export function LiquidGlassButton({
  href,
  onClick,
  type = 'button',
  disabled = false,
  variant = 'gold',
  size = 'md',
  className,
  children,
  target,
  rel,
}: LiquidGlassButtonProps) {
  const classes = cn(
    'group relative inline-flex items-center justify-center rounded-full font-medium tracking-[0.12em] uppercase overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96] hover:scale-[1.02] disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-gold',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className
  );

  const inner = (
    <>
      {/* Optical top specular highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 top-0.5 h-[42%] rounded-full bg-gradient-to-b from-white/30 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-90"
      />
      {/* Molten liquid sheen sweep on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-full translate-x-[-60%] rotate-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[60%]"
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );

  if (href) {
    if (href.startsWith('http') || href.startsWith('tel:') || href.startsWith('mailto:')) {
      return (
        <a href={href} target={target} rel={rel} className={classes}>
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {inner}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes}>
      {inner}
    </button>
  );
}
