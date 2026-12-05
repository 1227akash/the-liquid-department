'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calendar, MessageCircle, Phone, Sparkles, X } from 'lucide-react';
import { buildWhatsAppHref } from '@/lib/whatsapp';
import { trackAnalyticsEvent } from '@/components/providers/AnalyticsScripts';
import { cn } from '@/lib/utils';

interface FloatingWhatsAppProps {
  whatsappNumber?: string;
}

/**
 * Smoked Optical Glass Share-Bloom concierge button:
 * expands radially into WhatsApp, Direct Call, and Book Event pills.
 */
export function FloatingWhatsApp({ whatsappNumber }: FloatingWhatsAppProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const href = buildWhatsAppHref(whatsappNumber);
  const cleanTel = whatsappNumber ? whatsappNumber.replace(/\s+/g, '') : '';

  // Avoid overlapping the booking form Continue/Submit buttons on mobile
  if (pathname === '/book') return null;

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2.5">
      {/* Bloom Satellite Pills */}
      <div
        aria-hidden={!open}
        className={cn(
          'flex flex-col items-end gap-2 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]',
          open
            ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
            : 'opacity-0 translate-y-4 scale-90 pointer-events-none'
        )}
      >
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackAnalyticsEvent('whatsapp_click', { location: 'concierge_bloom' })}
            className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-obsidian/90 backdrop-blur-md border border-emerald-400/50 text-pearl text-xs uppercase tracking-[0.14em] shadow-[0_8px_24px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.16)] hover:bg-emerald-500 hover:text-[#080808] transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-emerald-400" />
            <span>WhatsApp Chat</span>
          </a>
        )}
        {cleanTel && (
          <a
            href={`tel:${cleanTel}`}
            className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-obsidian/90 backdrop-blur-md border border-gold/45 text-pearl text-xs uppercase tracking-[0.14em] shadow-[0_8px_24px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.16)] hover:bg-[#E0B456] hover:text-[#080808] transition-colors"
          >
            <Phone className="w-4 h-4 text-gold" />
            <span>Call {whatsappNumber}</span>
          </a>
        )}
        <Link
          href="/book"
          onClick={() => setOpen(false)}
          className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-gradient-to-b from-[#F3DAA0] to-[#D4AF37] text-[#080808] font-semibold text-xs uppercase tracking-[0.14em] shadow-[0_8px_24px_rgba(224,180,86,0.4)] hover:scale-[1.03] transition-transform"
        >
          <Calendar className="w-4 h-4" />
          <span>Book Event</span>
        </Link>
      </div>

      {/* Main Smoked Optical Glass Trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Close concierge quick actions' : 'Open WhatsApp and booking concierge'}
        className={cn(
          'group relative inline-flex items-center gap-2.5 px-5 py-3 rounded-full border backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold',
          open
            ? 'bg-carbon/95 border-gold text-gold shadow-[0_0_28px_rgba(224,180,86,0.35)]'
            : 'bg-carbon/90 border-gold/50 text-pearl shadow-[0_10px_28px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.18)] hover:border-gold hover:scale-[1.03]'
        )}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-0.5 h-1/2 rounded-full bg-gradient-to-b from-white/20 to-transparent"
        />
        {open ? (
          <X className="w-4 h-4 text-gold relative z-10" />
        ) : (
          <Sparkles className="w-4 h-4 text-gold relative z-10" />
        )}
        <span className="relative z-10 text-xs uppercase tracking-[0.16em] font-medium">
          {open ? 'Close' : 'Concierge'}
        </span>
      </button>
    </div>
  );
}
