import { HeroExperience } from '@/components/3d/HeroExperience';
import { HomepageSections } from '@/components/home/HomepageSections';
import {
  getPublishedEvents,
  getPublishedMedia,
  getServices,
  getSiteSettings,
  getTestimonials,
} from '@/lib/data-store';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [settings, services, events, media, testimonials] = await Promise.all([
    getSiteSettings(),
    getServices(false),
    getPublishedEvents(),
    getPublishedMedia(false),
    getTestimonials(true),
  ]);

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: settings.siteName,
    description: settings.metaDescription,
    url: baseUrl,
    sameAs: [settings.instagramUrl].filter(Boolean),
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(settings.address ? { address: settings.address } : {}),
    ...(settings.serviceCities.length > 0 ? { areaServed: settings.serviceCities } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HeroExperience
        heroVideoUrl={settings.heroVideoUrl}
        heroPosterUrl={settings.heroPosterUrl}
        whatsappNumber={settings.whatsappNumber}
        phone={settings.phone}
        instagramUrl={settings.instagramUrl}
      />
      <HomepageSections
        settings={settings}
        services={services}
        events={events}
        media={media}
        testimonials={testimonials}
      />
    </>
  );
}
