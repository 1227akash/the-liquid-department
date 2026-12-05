'use client';

/**
 * Pure GPU-composited ambient backdrop (zero 2D canvas per-frame gradient redraws)
 * delivering smooth 60fps luxury caustic glow & golden shimmer without jank on mobile.
 */
export function AmbientLuxuryBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    >
      <div
        className="absolute -top-1/4 -left-1/4 w-[70vw] h-[70vw] rounded-full opacity-35 blur-3xl will-change-transform animate-float"
        style={{
          background:
            'radial-gradient(circle, rgba(224,180,86,0.22) 0%, rgba(224,180,86,0.04) 55%, transparent 75%)',
          animationDuration: '14s',
        }}
      />
      <div
        className="absolute -bottom-1/4 -right-1/4 w-[65vw] h-[65vw] rounded-full opacity-35 blur-3xl will-change-transform animate-float"
        style={{
          background:
            'radial-gradient(circle, rgba(146,14,32,0.26) 0%, rgba(146,14,32,0.05) 55%, transparent 75%)',
          animationDuration: '18s',
          animationDelay: '-6s',
        }}
      />
    </div>
  );
}
