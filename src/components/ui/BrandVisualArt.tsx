import { BrandLogo } from '@/components/ui/BrandLogo';
import { cn } from '@/lib/utils';

interface BrandVisualArtProps {
  title: string;
  subtitle?: string;
  accent?: 'gold' | 'crimson';
  className?: string;
}

/**
 * Editorial black-marble & backlit gold emblem card rendered when the brand owner
 * has not yet uploaded an image/video for a slot in the Admin CMS.
 */
export function BrandVisualArt({
  title,
  subtitle = 'Cocktails • Spirits • People • Stories',
  accent = 'gold',
  className,
}: BrandVisualArtProps) {
  return (
    <div
      className={cn(
        'relative w-full h-full overflow-hidden bg-obsidian bg-marble-luxury flex flex-col items-center justify-center p-6 text-center select-none',
        className
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 opacity-45',
          accent === 'crimson'
            ? 'bg-[radial-gradient(circle_at_50%_35%,rgba(224,180,86,0.22),transparent_55%),radial-gradient(circle_at_75%_80%,rgba(146,14,32,0.34),transparent_55%)]'
            : 'bg-[radial-gradient(circle_at_50%_35%,rgba(224,180,86,0.28),transparent_55%),radial-gradient(circle_at_25%_80%,rgba(168,121,24,0.2),transparent_55%)]'
        )}
      />

      {/* Inner gold hairline frame */}
      <div
        aria-hidden="true"
        className="absolute inset-3 border border-gold/25 pointer-events-none"
      />

      <BrandLogo variant="halo" className="relative z-10 w-20 h-20 mb-4 drop-shadow-[0_0_18px_rgba(224,180,86,0.35)]" />

      <p className="relative z-10 font-heading text-xl text-pearl tracking-wide">{title}</p>
      <p className="relative z-10 mt-1.5 text-[10px] uppercase tracking-[0.22em] text-gold/85">
        {subtitle}
      </p>
    </div>
  );
}
