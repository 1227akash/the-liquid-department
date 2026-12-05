import Link from 'next/link';
import { Instagram, Mail, MapPin, Phone, MessageCircle } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { buildWhatsAppHref } from '@/lib/whatsapp';
import type { Service, SiteSettings } from '@/types';

interface FooterProps {
  settings: SiteSettings;
  services: Service[];
}

export function Footer({ settings, services }: FooterProps) {
  const whatsappHref = buildWhatsAppHref(settings.whatsappNumber);

  return (
    <footer className="bg-obsidian border-t border-gold/20 pt-16 pb-10">
      <div className="container-luxury">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          <div>
            <Link href="/" className="inline-flex items-center gap-3 mb-4">
              {settings.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={settings.logoUrl}
                  alt={settings.siteName}
                  className="h-10 w-auto object-contain"
                />
              ) : (
                <span className="inline-flex h-10 w-10 items-center justify-center border border-gold/45 bg-carbon">
                  <BrandLogo variant="crest" className="w-8 h-8" />
                </span>
              )}
              <span className="font-heading text-xl tracking-[0.14em] uppercase text-pearl">
                {settings.siteName}
              </span>
            </Link>
            <p className="text-sm text-pearl/70 leading-relaxed mb-5">
              {settings.siteTagline || 'Crafting Experiences. Pouring Perfection.'}
            </p>
            <div className="flex items-center gap-3">
              <a
                href={settings.instagramUrl || 'https://www.instagram.com/theliquiddepartment/'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow The Liquid Department on Instagram"
                className="inline-flex items-center gap-2 px-3.5 py-2 border border-gold/30 text-xs uppercase tracking-widest text-gold hover:bg-[#D4AF37] hover:text-[#080808] transition-colors"
              >
                <Instagram className="w-4 h-4" />
                <span>@theliquiddepartment</span>
              </a>
            </div>
          </div>

          <div>
            <h3 className="caption mb-5">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-pearl/75">
              <li>
                <Link href="/" className="hover:text-gold transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-gold transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/experiences" className="hover:text-gold transition-colors">
                  Our Experiences &amp; Planner
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-gold transition-colors">
                  Event Gallery
                </Link>
              </li>
              <li>
                <Link href="/book" className="hover:text-gold transition-colors">
                  Book Your Event
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-gold transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="caption mb-5">Our Services</h3>
            <ul className="space-y-2.5 text-sm text-pearl/75">
              {services.slice(0, 6).map((service) => (
                <li key={service.id}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="hover:text-gold transition-colors"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="caption mb-5">Concierge &amp; Enquiries</h3>
            <ul className="space-y-3 text-sm text-pearl/75">
              {settings.email && (
                <li className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                  <a href={`mailto:${settings.email}`} className="hover:text-gold transition-colors">
                    {settings.email}
                  </a>
                </li>
              )}
              {settings.phone && (
                <li className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    className="hover:text-gold transition-colors"
                  >
                    {settings.phone}
                  </a>
                </li>
              )}
              {whatsappHref && (
                <li className="flex items-start gap-2.5">
                  <MessageCircle className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-gold transition-colors"
                  >
                    WhatsApp: {settings.whatsappNumber}
                  </a>
                </li>
              )}
              {settings.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                  <span>{settings.address}</span>
                </li>
              )}
              {!settings.email && !settings.phone && !whatsappHref && (
                <li className="text-pearl/60 text-xs leading-relaxed">
                  Submit an enquiry via our{' '}
                  <Link href="/book" className="text-gold underline">
                    Booking Concierge
                  </Link>{' '}
                  or reach us on{' '}
                  <a
                    href={settings.instagramUrl || 'https://www.instagram.com/theliquiddepartment/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gold underline"
                  >
                    Instagram
                  </a>
                  .
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-pearl/55">
          <p>
            &copy; {new Date().getFullYear()} {settings.siteName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy-policy" className="hover:text-gold transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-gold transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
