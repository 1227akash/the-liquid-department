'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, Instagram, MessageCircle } from 'lucide-react';
import { useTheme } from '@/components/providers/ThemeProvider';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { LiquidGlassButton } from '@/components/ui/LiquidGlassButton';
import { LiquidCopyPill } from '@/components/ui/LiquidCopyPill';
import { buildWhatsAppHref } from '@/lib/whatsapp';

const HeroCanvas = dynamic(() => import('@/components/3d/HeroCanvas'), {
  ssr: false,
  loading: () => <HeroStaticBackdrop />,
});

function HeroStaticBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(224,180,86,0.18),transparent_55%),radial-gradient(circle_at_25%_70%,rgba(146,14,32,0.2),transparent_50%)] bg-obsidian bg-marble-luxury"
    />
  );
}

interface HeroExperienceProps {
  heroVideoUrl?: string;
  heroPosterUrl?: string;
  whatsappNumber?: string;
  phone?: string;
  instagramUrl?: string;
}

const STAGE_LABELS = [
  'I. Arrival in Black Marble & Gold',
  'II. Crystal Ice Descent',
  'III. The Signature Pour',
  'IV. Cocktails • Spirits • People • Stories',
  'V. Into the Celebration',
];

export function HeroExperience({
  heroVideoUrl,
  heroPosterUrl,
  whatsappNumber = '+91 7610183632',
  phone = '+91 7610183632',
  instagramUrl = 'https://www.instagram.com/theliquiddepartment/',
}: HeroExperienceProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoLayerRef = useRef<HTMLDivElement>(null);
  const videoElRef = useRef<HTMLVideoElement>(null);
  const scrollRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const { theme } = useTheme();
  const [activeStage, setActiveStage] = useState(0);
  const [inView, setInView] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [lowPower, setLowPower] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(motionQuery.matches);
    const mobileQuery = window.matchMedia('(max-width: 768px)');
    setLowPower(mobileQuery.matches || (navigator.hardwareConcurrency || 4) <= 4);

    let rafPending = false;
    const onScroll = () => {
      if (rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(() => {
        const el = sectionRef.current;
        if (el) {
          const rect = el.getBoundingClientRect();
          const total = Math.max(1, el.offsetHeight - window.innerHeight);
          const passed = Math.min(total, Math.max(0, -rect.top));
          const progress = passed / total;
          scrollRef.current = progress;

          const visibleNow = rect.bottom > 0 && rect.top < window.innerHeight;
          setInView((prev) => (prev === visibleNow ? prev : visibleNow));

          const nextStage = Math.min(4, Math.floor(progress * 5));
          setActiveStage((prev) => (prev === nextStage ? prev : nextStage));

          if (videoLayerRef.current) {
            const baseOpacity = 0.45;
            const scrollBoost = Math.max(0, (progress - 0.5) * 1.2);
            videoLayerRef.current.style.opacity = String(
              Math.min(0.92, baseOpacity + scrollBoost)
            );
          }
        }
        rafPending = false;
      });
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const v = videoElRef.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    v.play().catch(() => {
      // Mobile browser may defer autoplay until first interaction
    });
  }, [heroVideoUrl]);

  const whatsappHref = buildWhatsAppHref(whatsappNumber);

  return (
    <section
      ref={sectionRef}
      onMouseMove={(e) => {
        if (reducedMotion || lowPower) return;
        mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
      }}
      className="relative min-h-[165vh] bg-obsidian bg-marble-luxury"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center">
        {/* Background Layer: 3D Scene + Stage 5 Event Video/Backdrop Crossfade */}
        <div className="absolute inset-0 z-0">
          {reducedMotion ? (
            <HeroStaticBackdrop />
          ) : (
            <HeroCanvas
              scrollRef={scrollRef}
              mouseRef={mouseRef}
              lowPower={lowPower}
              active={inView}
              theme={theme}
            />
          )}

          {/* Stage 5 Portfolio Video / Poster Transition */}
          {(heroVideoUrl || heroPosterUrl) && (
            <div
              ref={videoLayerRef}
              style={{ opacity: 0.45 }}
              className="absolute inset-0 pointer-events-none transition-opacity duration-200"
            >
              {heroVideoUrl ? (
                <video
                  ref={videoElRef}
                  src={heroVideoUrl}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  poster={heroPosterUrl || undefined}
                  className="w-full h-full object-cover"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={heroPosterUrl}
                  alt="The Liquid Department luxury event showcase"
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          )}

          {/* Theme-aware Cinematic Vignette */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-obsidian/55 md:from-obsidian/75 via-transparent to-transparent pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-obsidian/35 via-transparent to-obsidian/85 pointer-events-none"
          />
        </div>

        {/* Hero Copy Overlay */}
        <div className="relative z-10 container-luxury pt-24 pb-10 w-full">
          <div className="max-w-3xl">
            <div className="flex items-center gap-4 mb-5">
              <BrandLogo
                variant="crest"
                className="w-12 h-12 shrink-0 drop-shadow-[0_0_16px_rgba(224,180,86,0.4)]"
              />
              <div className="ornate-gold-box">
                <span className="text-[11px] uppercase tracking-[0.26em] text-champagne font-medium">
                  Premium Bar Catering Services
                </span>
              </div>
            </div>

            <h1 className="heading-xl text-pearl tracking-wide mb-3 text-gold-glow">
              THE LIQUID{' '}
              <span className="block text-gradient-gold font-normal">DEPARTMENT</span>
            </h1>

            <div className="mb-5">
              <p className="text-xs sm:text-sm uppercase tracking-[0.26em] text-gold font-medium">
                Feel Premium Experience
              </p>
              <p className="font-script text-4xl sm:text-5xl text-champagne leading-tight text-gold-glow">
                with our service.
              </p>
            </div>

            <div className="inline-block ornate-gold-box mb-6">
              <p className="text-[11px] sm:text-xs uppercase tracking-[0.24em] text-gold font-semibold">
                Bookings Are Open For 2026 &ndash; 2027
              </p>
            </div>

            <p className="text-xs sm:text-sm uppercase tracking-[0.2em] text-pearl/80 max-w-2xl mb-8">
              Premium Experience. Professional Service. Unforgettable Events.
            </p>

            <div className="flex flex-wrap items-center gap-4 mb-7">
              <LiquidGlassButton href="/book" variant="gold" size="lg">
                Book Your Event
                <ArrowDownRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </LiquidGlassButton>
              <LiquidGlassButton href="/experiences" variant="smoked" size="lg">
                Explore Our Experiences
              </LiquidGlassButton>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-pearl/85">
              {whatsappHref && (
                <LiquidGlassButton
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="smoked"
                  size="sm"
                  className="normal-case tracking-wide"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                  WhatsApp: {whatsappNumber}
                </LiquidGlassButton>
              )}
              {phone && <LiquidCopyPill value={phone} label={`Copy ${phone}`} />}
              <LiquidGlassButton
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="smoked"
                size="sm"
                className="normal-case tracking-wide"
              >
                <Instagram className="w-3.5 h-3.5 text-gold" />
                @theliquiddepartment
              </LiquidGlassButton>
            </div>
          </div>

          <div className="mt-10 sm:mt-12 flex items-center justify-between border-t border-gold/25 pt-4 text-xs text-pearl/70">
            <span className="uppercase tracking-[0.2em] text-gold">
              {STAGE_LABELS[activeStage]}
            </span>
            <span className="hidden sm:inline uppercase tracking-[0.18em]">
              Cocktails &bull; Spirits &bull; People &bull; Stories
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
