import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, MessageCircle } from 'lucide-react';
import { BrandVisualArt } from '@/components/ui/BrandVisualArt';
import { getServiceBySlug, getSiteSettings } from '@/lib/data-store';
import { buildWhatsAppHref } from '@/lib/whatsapp';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const service = await getServiceBySlug(params.slug);
  if (!service) return { title: 'Service Not Found' };
  return {
    title: service.name,
    description: service.shortDescription,
  };
}

export default async function ServiceDetailPage({ params }: { params: { slug: string } }) {
  const [service, settings] = await Promise.all([
    getServiceBySlug(params.slug),
    getSiteSettings(),
  ]);

  if (!service) notFound();

  const whatsappHref = buildWhatsAppHref(settings.whatsappNumber, {
    eventType: service.name,
    requiredServices: service.name,
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.description,
    provider: {
      '@type': 'LocalBusiness',
      name: settings.siteName,
    },
  };

  return (
    <div className="pt-32 pb-24 bg-obsidian">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container-luxury">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-gold hover:text-champagne mb-8"
        >
          <ArrowLeft className="w-4 h-4" /> All Services
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] border border-gold/30 overflow-hidden mb-6">
              {service.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={service.image}
                  alt={service.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <BrandVisualArt title={service.name} subtitle="The Liquid Department" />
              )}
            </div>

            {service.gallery.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {service.gallery.map((imgUrl, idx) => (
                  <div key={idx} className="aspect-square border border-white/10 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgUrl}
                      alt={`${service.name} highlight ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6">
            <p className="caption mb-3">Signature Hospitality</p>
            <h1 className="heading-xl text-pearl mb-5">{service.name}</h1>
            <p className="body-lg mb-6">{service.shortDescription}</p>
            <p className="body-md mb-8">{service.description}</p>

            {service.features.length > 0 && (
              <div className="border border-gold/25 bg-carbon/60 p-6 mb-8">
                <h2 className="font-heading text-2xl text-pearl mb-4">What Is Included</h2>
                <ul className="space-y-3">
                  {service.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-3 text-sm text-pearl/85">
                      <CheckCircle2 className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap gap-4">
              <Link
                href={`/book?service=${encodeURIComponent(service.name)}`}
                className="btn-primary"
              >
                <span>Request Proposal</span>
              </Link>
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <span className="flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-gold" /> Enquire on WhatsApp
                  </span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
