'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { cn } from '@/lib/utils';

interface NavbarProps {
  logoUrl?: string;
  siteName?: string;
  hasTestimonials?: boolean;
}

export function Navbar({
  logoUrl,
  siteName = 'The Liquid Department',
  hasTestimonials = false,
}: NavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about' },
    { label: 'Services', href: '/services' },
    { label: 'Our Experiences', href: '/experiences' },
    { label: 'Gallery', href: '/gallery' },
    ...(hasTestimonials ? [{ label: 'Testimonials', href: '/#testimonials' }] : []),
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-500',
        scrolled
          ? 'bg-obsidian/85 backdrop-blur-xl border-b border-gold/25 py-3.5 shadow-glass'
          : 'bg-gradient-to-b from-obsidian/80 via-obsidian/35 to-transparent py-5'
      )}
    >
      <div className="container-luxury flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={siteName}
              className="h-9 w-auto object-contain"
            />
          ) : (
            <span className="inline-flex h-10 w-10 items-center justify-center border border-gold/45 bg-carbon/80 group-hover:border-gold transition-colors">
              <BrandLogo variant="crest" className="w-8 h-8" />
            </span>
          )}
          <span className="font-heading text-lg sm:text-xl tracking-[0.14em] uppercase text-pearl group-hover:text-gold transition-colors">
            {siteName}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6">
          {navLinks.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'relative text-xs uppercase tracking-[0.16em] transition-colors py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold',
                  active ? 'text-gold' : 'text-pearl/80 hover:text-gold'
                )}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-px bg-gold" />
                )}
              </Link>
            );
          })}
          <ThemeToggle />
          <Link
            href="/book"
            className="relative px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-medium text-[#080808] bg-gradient-to-b from-[#F3DAA0] via-[#E0B456] to-[#B5892E] border border-[#FFF2CE]/60 shadow-[0_6px_20px_rgba(224,180,86,0.28),inset_0_1px_1px_rgba(255,255,255,0.75)] hover:scale-[1.03] active:scale-95 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            Book Now
          </Link>
        </nav>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="p-2 text-pearl border border-gold/30 hover:border-gold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-navigation-drawer"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden bg-obsidian/95 backdrop-blur-xl border-b border-gold/25 overflow-hidden"
          >
            <div className="container-luxury py-6 flex flex-col gap-4">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'text-sm uppercase tracking-[0.18em] py-2 border-b border-white/5 transition-colors',
                    pathname === item.href ? 'text-gold' : 'text-pearl/85 hover:text-gold'
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <Link href="/book" className="mt-2 btn-primary text-center">
                <span>Book Now</span>
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
