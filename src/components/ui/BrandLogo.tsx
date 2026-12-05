import { cn } from '@/lib/utils';

interface BrandLogoProps {
  className?: string;
  variant?: 'crest' | 'halo';
}

/**
 * Custom interlocking "LD" monogram crest and circular cocktail halo emblem
 * matching The Liquid Department's black-and-gold visual identity.
 */
export function BrandLogo({ className, variant = 'crest' }: BrandLogoProps) {
  if (variant === 'halo') {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
        className={cn('w-16 h-16', className)}
      >
        <defs>
          <linearGradient id="tld-gold-halo" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F3DAA0" />
            <stop offset="50%" stopColor="#E0B456" />
            <stop offset="100%" stopColor="#A67616" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r="54" stroke="url(#tld-gold-halo)" strokeWidth="2" />
        <circle cx="60" cy="60" r="48" stroke="url(#tld-gold-halo)" strokeOpacity="0.35" strokeWidth="0.75" />
        <path
          d="M46 30H74L60 50V72H69V76H51V72H60V50L46 30Z"
          stroke="url(#tld-gold-halo)"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <line x1="62" y1="42" x2="72" y2="24" stroke="url(#tld-gold-halo)" strokeWidth="1.5" />
        <text
          x="60"
          y="93"
          textAnchor="middle"
          fill="url(#tld-gold-halo)"
          fontSize="8"
          letterSpacing="2.4"
          fontFamily="serif"
        >
          THE LIQUID
        </text>
        <text
          x="60"
          y="102"
          textAnchor="middle"
          fill="url(#tld-gold-halo)"
          fontSize="6"
          letterSpacing="2"
          fontFamily="serif"
        >
          DEPARTMENT
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn('w-9 h-9', className)}
    >
      <defs>
        <linearGradient id="tld-gold-crest" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F3DAA0" />
          <stop offset="50%" stopColor="#E0B456" />
          <stop offset="100%" stopColor="#A67616" />
        </linearGradient>
      </defs>
      {/* Interlocking L + D monogram crest */}
      <path
        d="M17 14V48H35"
        stroke="url(#tld-gold-crest)"
        strokeWidth="3.2"
        strokeLinecap="square"
      />
      <path
        d="M27 14H36C45.5 14 51 20.5 51 31C51 41.5 45.5 48 36 48H27V14Z"
        stroke="url(#tld-gold-crest)"
        strokeWidth="2.8"
      />
      {/* Subtle botanical swirl accent */}
      <path
        d="M14 23C10 26 10 34 15 37"
        stroke="url(#tld-gold-crest)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="32" cy="8" r="1.6" fill="url(#tld-gold-crest)" />
    </svg>
  );
}
