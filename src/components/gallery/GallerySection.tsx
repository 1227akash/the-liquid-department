'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Play, X, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { EventCategory, MediaAsset } from '@/types';

const CATEGORIES: { id: EventCategory; label: string }[] = [
  { id: 'all', label: 'All Events' },
  { id: 'weddings', label: 'Weddings' },
  { id: 'corporate', label: 'Corporate' },
  { id: 'house-parties', label: 'House Parties' },
  { id: 'outdoor-catering', label: 'Outdoor Catering' },
  { id: 'bar-experiences', label: 'Bar Experiences' },
  { id: 'behind-scenes', label: 'Behind the Scenes' },
];

interface GallerySectionProps {
  media: MediaAsset[];
  compact?: boolean;
}

export function GallerySection({ media, compact = false }: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<EventCategory>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const filtered =
    activeCategory === 'all'
      ? media
      : media.filter((item) => item.category === activeCategory);

  const visibleItems = compact ? filtered.slice(0, 9) : filtered;

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const prevItem = useCallback(() => {
    setLightboxIndex((idx) =>
      idx === null || visibleItems.length === 0
        ? null
        : (idx - 1 + visibleItems.length) % visibleItems.length
    );
  }, [visibleItems.length]);
  const nextItem = useCallback(() => {
    setLightboxIndex((idx) =>
      idx === null || visibleItems.length === 0 ? null : (idx + 1) % visibleItems.length
    );
  }, [visibleItems.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') prevItem();
      if (e.key === 'ArrowRight') nextItem();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, closeLightbox, prevItem, nextItem]);

  return (
    <div>
      {/* Category Filters */}
      <div
        role="tablist"
        aria-label="Gallery event categories"
        className="flex flex-wrap items-center justify-center gap-2.5 mb-10"
      >
        {CATEGORIES.map((cat) => {
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => {
                setActiveCategory(cat.id);
                setLightboxIndex(null);
              }}
              className={cn(
                'px-4 py-2 text-xs uppercase tracking-[0.16em] border transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold',
                active
                  ? 'bg-[#D4AF37] text-[#080808] border-[#D4AF37] font-semibold'
                  : 'bg-carbon/60 text-pearl/75 border-white/10 hover:border-gold/40 hover:text-gold'
              )}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Grid or Empty Owner-Asset State */}
      {visibleItems.length === 0 ? (
        <div className="border border-gold/25 bg-carbon/50 p-12 text-center max-w-2xl mx-auto">
          <Sparkles className="w-8 h-8 text-gold/70 mx-auto mb-4" />
          <h3 className="font-heading text-2xl text-pearl mb-2">
            Portfolio Media Ready for Curation
          </h3>
          <p className="text-sm text-pearl/70 leading-relaxed">
            No uploaded photographs or event reels are currently published in this category. Authorized brand imagery and videos uploaded via the Admin Media Manager will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {visibleItems.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              layout
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45 }}
              onClick={() => setLightboxIndex(idx)}
              className="group relative block w-full break-inside-avoid overflow-hidden border border-white/10 hover:border-gold/50 bg-carbon text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              {item.type === 'video' ? (
                <div className="relative aspect-[9/14] w-full bg-obsidian">
                  <video
                    src={`${item.url}#t=0.5`}
                    poster={item.thumbnail || undefined}
                    muted
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 bg-obsidian/80 border border-gold/40 text-[10px] uppercase tracking-widest text-gold">
                    <Play className="w-3 h-3 fill-gold" /> Reel
                  </span>
                </div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.url}
                  alt={item.alt}
                  loading="lazy"
                  className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-700"
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5">
                <span className="text-[10px] uppercase tracking-[0.2em] text-gold mb-1">
                  {item.category.replace('-', ' ')}
                </span>
                <p className="text-sm text-pearl font-medium">{item.alt}</p>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {/* Full-Screen Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && visibleItems[lightboxIndex] && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={visibleItems[lightboxIndex].alt}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
            onTouchEnd={(e) => {
              if (touchStartX === null) return;
              const diff = (e.changedTouches[0]?.clientX ?? 0) - touchStartX;
              if (diff > 50) prevItem();
              if (diff < -50) nextItem();
              setTouchStartX(null);
            }}
            className="fixed inset-0 z-[90] bg-obsidian/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close lightbox"
              className="absolute top-5 right-5 p-3 border border-gold/40 text-pearl hover:bg-gold hover:text-obsidian transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {visibleItems.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevItem}
                  aria-label="Previous media"
                  className="absolute left-3 sm:left-6 p-3 border border-white/20 bg-obsidian/70 text-pearl hover:border-gold hover:text-gold transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={nextItem}
                  aria-label="Next media"
                  className="absolute right-3 sm:right-6 p-3 border border-white/20 bg-obsidian/70 text-pearl hover:border-gold hover:text-gold transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <div className="max-w-5xl w-full max-h-[85vh] flex flex-col items-center">
              {visibleItems[lightboxIndex].type === 'video' ? (
                <video
                  src={visibleItems[lightboxIndex].url}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[75vh] w-auto border border-gold/30"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={visibleItems[lightboxIndex].url}
                  alt={visibleItems[lightboxIndex].alt}
                  className="max-h-[75vh] w-auto object-contain border border-gold/30"
                />
              )}
              <div className="mt-4 text-center">
                <p className="text-sm text-pearl">{visibleItems[lightboxIndex].alt}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-gold/75 mt-1">
                  {lightboxIndex + 1} / {visibleItems.length}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
