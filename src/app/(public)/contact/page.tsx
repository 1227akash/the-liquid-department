import type { Metadata } from 'next';
import { Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ContactForm } from '@/components/contact/ContactForm';
import { getSiteSettings } from '@/lib/data-store';
import { buildWhatsAppHref } from '@/lib/whatsapp';

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Connect with The Liquid Department for private events, corporate hospitality, weddings, and custom bar catering enquiries.',
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const whatsappHref = buildWhatsAppHref(settings.whatsappNumber);

  return (
    <div className="pt-32 pb-24 bg-obsidian">
      <div className="container-luxury">
        <div className="max-w-3xl mb-14">
          <p className="caption mb-3">Concierge Desk</p>
          <h1 className="heading-xl text-pearl mb-5">Contact Us</h1>
          <p className="body-lg">
            Have a question about bar concepts, outdoor catering logistics, or bespoke celebrations? Reach out directly below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-6 border border-gold/25 bg-carbon/60 p-7">
            <h2 className="font-heading text-2xl text-pearl">Verified Channels</h2>

            <div className="space-y-4 text-sm text-pearl/80">
              <div className="flex items-start gap-3">
                <Instagram className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-widest text-gold">Instagram</p>
                  <a
                    href={settings.instagramUrl || 'https://www.instagram.com/theliquiddepartment/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-gold transition-colors"
                  >
                    @theliquiddepartment
                  </a>
                </div>
              </div>

              {settings.email && (
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-widest text-gold">Email</p>
                    <a href={`mailto:${settings.email}`} className="hover:text-gold">
                      {settings.email}
                    </a>
                  </div>
                </div>
              )}

              {settings.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-widest text-gold">Phone &amp; WhatsApp</p>
                    <a
                      href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                      className="hover:text-gold"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>
              )}

              {settings.address && (
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-widest text-gold">Location</p>
                    <p>{settings.address}</p>
                  </div>
                </div>
              )}

              {settings.serviceCities.length > 0 && (
                <div>
                  <p className="text-xs uppercase tracking-widest text-gold mb-1.5">
                    Service Locations
                  </p>
                  <p className="text-xs text-pearl/70">{settings.serviceCities.join(' • ')}</p>
                </div>
              )}
            </div>

            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary w-full text-center"
              >
                <span className="flex items-center justify-center gap-2">
                  <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
                </span>
              </a>
            )}
          </div>

          <div className="lg:col-span-8">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
