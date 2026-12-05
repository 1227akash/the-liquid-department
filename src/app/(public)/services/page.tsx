import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { BrandVisualArt } from '@/components/ui/BrandVisualArt';
import { getServices } from '@/lib/data-store';

export const metadata: Metadata = {
  title: 'Services',
  description:
    'Explore corporate event catering, destination weddings, house parties, outdoor catering (ODC), private celebrations, and luxury bar experiences.',
};

export default async function ServicesPage() {
  const services = await getServices(false);

  return (
    <div className="pt-32 pb-24 bg-obsidian">
      <div className="container-luxury">
        <div className="max-w-3xl mb-14">
          <p className="caption mb-3">Hospitality Portfolio</p>
          <h1 className="heading-xl text-pearl mb-5">Our Signature Services</h1>
          <p className="body-lg">
            Tailored bar catering, event hospitality, and curated celebration experiences designed around your venue and guest list.
          </p>
        </div>

        <div className="space-y-10">
          {services.map((service, idx) => (
            <article
              key={service.id}
              className="grid grid-cols-1 lg:grid-cols-12 border border-gold/25 bg-carbon/60 overflow-hidden"
            >
              <div className="lg:col-span-5 min-h-[260px] relative">
                {service.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={service.image}
                    alt={service.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <BrandVisualArt
                    title={service.name}
                    subtitle="Signature Experience"
                    accent={idx % 2 === 0 ? 'gold' : 'crimson'}
                  />
                )}
              </div>

              <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between">
                <div>
                  <span className="caption">0{idx + 1} &bull; Curated Service</span>
                  <h2 className="heading-md text-pearl mt-2 mb-4">{service.name}</h2>
                  <p className="body-md mb-6">{service.description}</p>
                  {service.features.length > 0 && (
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                      {service.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-sm text-pearl/80">
                          <CheckCircle2 className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-white/10">
                  <Link
                    href={`/book?service=${encodeURIComponent(service.name)}`}
                    className="btn-primary"
                  >
                    <span>Book This Service</span>
                  </Link>
                  <Link href={`/services/${service.slug}`} className="btn-secondary">
                    <span className="flex items-center gap-2">
                      View Details <ArrowRight className="w-4 h-4" />
                    </span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
