import type { Metadata } from 'next';
import { SmartEventPlanner } from '@/components/booking/SmartEventPlanner';
import { AvailabilityChecker } from '@/components/booking/AvailabilityChecker';
import { BrandVisualArt } from '@/components/ui/BrandVisualArt';
import { getPublishedEvents, getServices } from '@/lib/data-store';

export const metadata: Metadata = {
  title: 'Our Experiences & Event Planner',
  description:
    'Use our interactive Smart Event Planner, check tentative date availability, and explore bespoke event experiences by The Liquid Department.',
};

export default async function ExperiencesPage() {
  const [services, events] = await Promise.all([getServices(false), getPublishedEvents()]);

  return (
    <div className="pt-32 pb-24 bg-obsidian">
      <div className="container-luxury space-y-16">
        <div className="max-w-3xl">
          <p className="caption mb-3">Interactive Event Curation</p>
          <h1 className="heading-xl text-pearl mb-5">Our Experiences</h1>
          <p className="body-lg">
            Plan your hospitality blueprint, explore tailored service recommendations, and check tentative date availability for your upcoming celebration.
          </p>
        </div>

        <SmartEventPlanner services={services} />

        <AvailabilityChecker />

        <section>
          <div className="mb-10">
            <p className="caption mb-2">Portfolio Highlights</p>
            <h2 className="heading-md text-pearl">Curated Event Stories</h2>
          </div>

          {events.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {events.map((ev) => (
                <article key={ev.id} className="border border-gold/25 bg-carbon/60 overflow-hidden">
                  <div className="aspect-[16/10] bg-obsidian">
                    {ev.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={ev.images[0]} alt={ev.title} className="w-full h-full object-cover" />
                    ) : (
                      <BrandVisualArt title={ev.title} subtitle={ev.location} />
                    )}
                  </div>
                  <div className="p-6">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-gold">
                      {ev.category.replace('-', ' ')} &bull; {ev.location}
                    </span>
                    <h3 className="font-heading text-2xl text-pearl mt-2 mb-2">{ev.title}</h3>
                    <p className="text-sm text-pearl/70 leading-relaxed">{ev.description}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="border border-gold/20 bg-carbon/40 p-10 text-center">
              <p className="font-heading text-2xl text-pearl mb-2">
                Event Case Studies Managed via CMS
              </p>
              <p className="text-sm text-pearl/70 max-w-xl mx-auto">
                Published event stories, reels, and hospitality case studies added by the administrator will appear in this portfolio showcase.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
