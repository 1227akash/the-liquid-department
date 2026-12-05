'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gift,
  Home,
  Instagram,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Tent,
  Wine,
} from 'lucide-react';
import { BrandVisualArt } from '@/components/ui/BrandVisualArt';
import { GallerySection } from '@/components/gallery/GallerySection';
import { buildWhatsAppHref } from '@/lib/whatsapp';
import type { EventItem, MediaAsset, Service, SiteSettings, Testimonial } from '@/types';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  briefcase: Briefcase,
  home: Home,
  sparkles: Sparkles,
  tent: Tent,
  gift: Gift,
  wine: Wine,
};

const STRENGTHS = [
  {
    title: 'Customized Event Experiences',
    description:
      'Every bar facade, beverage program, and catering menu is curated around your venue, guest profile, and occasion.',
    icon: Sparkles,
  },
  {
    title: 'Professional Hospitality',
    description:
      'Trained mixologists, sommeliers, and service staff delivering attentive, poised hospitality throughout your celebration.',
    icon: Award,
  },
  {
    title: 'Premium Presentation',
    description:
      'Architectural obsidian and gold setups, crystal glassware, artisanal ice, and refined culinary styling.',
    icon: Wine,
  },
  {
    title: 'Attention to Detail',
    description:
      'Balanced flavour profiles, curated garnishes, zero-proof craft options, and spotless service execution.',
    icon: CheckCircle2,
  },
  {
    title: 'Seamless Event Execution',
    description:
      'Structured pre-event coordination, punctual setup, and disciplined back-of-house logistics from start to finish.',
    icon: Clock,
  },
  {
    title: 'Personalized Service',
    description:
      'Dedicated consultation and bespoke proposals tailored specifically to your celebration timeline and budget.',
    icon: ShieldCheck,
  },
];

const BOOKING_STEPS = [
  {
    step: '01',
    title: 'Share Your Event Details',
    description:
      'Submit your occasion type, preferred date, venue city, guest count, and hospitality preferences in minutes.',
  },
  {
    step: '02',
    title: 'Discuss Your Requirements',
    description:
      'Connect with our curation team to refine your beverage program, bar aesthetics, and catering format.',
  },
  {
    step: '03',
    title: 'Receive Your Personalized Proposal',
    description:
      'Review a transparent, tailored event quotation built specifically around your guest experience.',
  },
  {
    step: '04',
    title: 'Confirm and Celebrate',
    description:
      'Lock in your event date and leave the setup, service choreography, and hospitality execution to us.',
  },
];

interface HomepageSectionsProps {
  settings: SiteSettings;
  services: Service[];
  events: EventItem[];
  media: MediaAsset[];
  testimonials: Testimonial[];
}

export function HomepageSections({
  settings,
  services,
  events,
  media,
  testimonials,
}: HomepageSectionsProps) {
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  const featuredIntroImage = media.find((m) => m.isFeatured && m.type === 'image');
  const instagramMedia = media.filter((m) => m.isInstagramFeatured).slice(0, 6);
  const showcaseMedia = media.filter((m) => m.isFeatured).slice(0, 4);
  const whatsappHref = buildWhatsAppHref(settings.whatsappNumber);

  return (
    <>
      {/* SECTION B — BRAND INTRODUCTION */}
      <section id="about" className="section-padding bg-obsidian/85 relative overflow-hidden">
        <div className="container-luxury">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-6"
            >
              <p className="caption mb-4">The Philosophy</p>
              <h2 className="heading-lg text-pearl mb-6">
                {settings.introHeading || 'More Than Events. We Create Experiences.'}
              </h2>
              <div className="divider-gold mb-8" />
              <p className="body-lg mb-6">
                {settings.introBody ||
                  'The Liquid Department is a luxury hospitality, bespoke bar catering, and curated event experience house dedicated to transforming celebrations into timeless memories.'}
              </p>
              <p className="body-md mb-8">
                Whether orchestrating a multi-day destination wedding, an executive corporate summit, or an intimate residential soirée, we blend editorial aesthetics with disciplined hospitality.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/about" className="btn-secondary">
                  <span>Discover Our Story</span>
                </Link>
                <Link href="/book" className="btn-primary">
                  <span>Request a Proposal</span>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-6"
            >
              <div className="relative aspect-[4/5] border border-gold/30 bg-carbon overflow-hidden shadow-glass-gold">
                {featuredIntroImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={featuredIntroImage.url}
                    alt={featuredIntroImage.alt}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <BrandVisualArt
                    title="The Liquid Department"
                    subtitle="Signature Hospitality & Mixology"
                    accent="crimson"
                  />
                )}
                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-obsidian via-obsidian/70 to-transparent">
                  <p className="text-xs uppercase tracking-[0.2em] text-gold">
                    @theliquiddepartment &bull; Cocktails &bull; Spirits &bull; People &bull; Stories
                  </p>
                  <p className="font-script text-3xl text-champagne mt-1 text-gold-glow">
                    The Liquid Department
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION C — OUR SIGNATURE SERVICES */}
      <section id="services" className="section-padding bg-carbon/50 border-y border-white/5">
        <div className="container-luxury">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <p className="caption mb-3">Curated Offerings</p>
              <h2 className="heading-lg text-pearl">Our Signature Services</h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-gold hover:text-champagne transition-colors"
            >
              <span>View All Services</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {services.map((service, idx) => {
              const Icon = ICON_MAP[service.icon] || Sparkles;
              return (
                <motion.article
                  key={service.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: idx * 0.06 }}
                  className="card-luxury group flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-56 overflow-hidden border-b border-white/10">
                      {service.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={service.image}
                          alt={service.name}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      ) : (
                        <BrandVisualArt
                          title={service.name}
                          subtitle="Bespoke Hospitality"
                          accent={idx % 2 === 0 ? 'gold' : 'crimson'}
                        />
                      )}
                      <div className="absolute top-4 left-4 p-2.5 bg-obsidian/80 backdrop-blur-md border border-gold/35 text-gold">
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>

                    <div className="p-7">
                      <h3 className="font-heading text-2xl text-pearl group-hover:text-gold transition-colors mb-3">
                        {service.name}
                      </h3>
                      <p className="text-sm text-pearl/70 leading-relaxed mb-5">
                        {service.shortDescription}
                      </p>
                    </div>
                  </div>

                  <div className="px-7 pb-7 pt-2 flex items-center justify-between gap-4 border-t border-white/5">
                    <Link
                      href={`/services/${service.slug}`}
                      className="text-xs uppercase tracking-[0.16em] text-pearl/80 hover:text-gold transition-colors"
                    >
                      Explore Details
                    </Link>
                    <Link
                      href={`/book?service=${encodeURIComponent(service.name)}`}
                      className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-gold hover:text-champagne transition-colors font-medium"
                    >
                      <span>Enquire</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION D — CINEMATIC EVENT SHOWCASE */}
      <section className="section-padding bg-obsidian/80 relative overflow-hidden">
        <div className="container-luxury">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <p className="caption mb-3">Portfolio Storytelling</p>
            <h2 className="heading-lg text-pearl mb-4">
              Every Event Has a Story.{' '}
              <span className="text-gradient-gold">Let Us Create Yours.</span>
            </h2>
            <p className="body-md">
              Explore signature moments, atmospheric bar architecture, and celebratory hospitality experiences curated by our team.
            </p>
          </div>

          {events.length > 0 ? (
            <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory">
              {events.map((eventItem) => (
                <div
                  key={eventItem.id}
                  className="min-w-[85vw] sm:min-w-[440px] lg:min-w-[520px] snap-start border border-gold/25 bg-carbon overflow-hidden"
                >
                  <div className="relative h-72 bg-obsidian">
                    {eventItem.videos[0] ? (
                      <video
                        src={eventItem.videos[0]}
                        poster={eventItem.images[0] || undefined}
                        controls
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                    ) : eventItem.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={eventItem.images[0]}
                        alt={eventItem.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <BrandVisualArt title={eventItem.title} subtitle={eventItem.location} />
                    )}
                  </div>
                  <div className="p-6">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-gold">
                      {eventItem.category.replace('-', ' ')} &bull; {eventItem.location}
                    </span>
                    <h3 className="font-heading text-2xl text-pearl mt-2 mb-2">
                      {eventItem.title}
                    </h3>
                    <p className="text-sm text-pearl/70 line-clamp-2">{eventItem.description}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : showcaseMedia.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {showcaseMedia.map((item) => (
                <div
                  key={item.id}
                  className="relative aspect-[16/10] border border-gold/25 bg-carbon overflow-hidden"
                >
                  {item.type === 'video' ? (
                    <video
                      src={item.url}
                      controls
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.url}
                      alt={item.alt}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-obsidian to-transparent">
                    <p className="text-xs uppercase tracking-[0.18em] text-gold">
                      {item.category.replace('-', ' ')}
                    </p>
                    <p className="font-heading text-xl text-pearl">{item.alt}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: 'Destination Weddings & Sangeet Bars',
                  subtitle: 'Upload event reels & wedding highlights in Admin CMS',
                },
                {
                  title: 'Executive Corporate Galas',
                  subtitle: 'Upload corporate showcase photography in Admin CMS',
                },
                {
                  title: 'Private Residence Soirées',
                  subtitle: 'Upload house party bar setups in Admin CMS',
                },
              ].map((slot, i) => (
                <div key={slot.title} className="aspect-[4/3] border border-gold/25">
                  <BrandVisualArt
                    title={slot.title}
                    subtitle={slot.subtitle}
                    accent={i === 1 ? 'crimson' : 'gold'}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION E — WHY CHOOSE US */}
      <section className="section-padding bg-carbon/40 border-y border-white/5">
        <div className="container-luxury">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="caption mb-3">Hospitality Standards</p>
            <h2 className="heading-lg text-pearl">Why Choose The Liquid Department</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {STRENGTHS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05 }}
                  className="p-7 border border-white/10 bg-obsidian/70 hover:border-gold/35 transition-colors"
                >
                  <Icon className="w-6 h-6 text-gold mb-4" />
                  <h3 className="font-heading text-2xl text-pearl mb-2.5">{item.title}</h3>
                  <p className="text-sm text-pearl/70 leading-relaxed">{item.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION F — EVENT GALLERY */}
      <section id="gallery" className="section-padding bg-obsidian/80">
        <div className="container-luxury">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="caption mb-3">Visual Archive</p>
            <h2 className="heading-lg text-pearl mb-4">Event Gallery</h2>
            <p className="body-md">
              Browse curated moments across weddings, corporate functions, house parties, and bespoke bar builds.
            </p>
          </div>
          <GallerySection media={media} compact />
          {media.length > 9 && (
            <div className="text-center mt-10">
              <Link href="/gallery" className="btn-secondary">
                <span>View Complete Gallery</span>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* SECTION G — BOOKING PROCESS */}
      <section className="section-padding bg-carbon/50 border-y border-white/5">
        <div className="container-luxury">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="caption mb-3">How It Works</p>
            <h2 className="heading-lg text-pearl">Four Steps to an Effortless Event</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {BOOKING_STEPS.map((step, idx) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="relative p-7 border border-gold/25 bg-obsidian"
              >
                <span className="font-heading text-4xl text-gradient-gold block mb-4">
                  {step.step}
                </span>
                <h3 className="font-heading text-2xl text-pearl mb-3">{step.title}</h3>
                <p className="text-sm text-pearl/70 leading-relaxed">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION H — TESTIMONIALS (Shown ONLY when verified published testimonials exist) */}
      {testimonials.length > 0 && (
        <section id="testimonials" className="section-padding bg-obsidian">
          <div className="container-luxury max-w-4xl">
            <div className="text-center mb-12">
              <p className="caption mb-3">Verified Client Reflections</p>
              <h2 className="heading-lg text-pearl">Words From Our Hosts</h2>
            </div>

            {(() => {
              const current = testimonials[testimonialIndex % testimonials.length];
              return (
                <div className="border border-gold/30 bg-carbon/70 p-8 sm:p-12 text-center relative">
                  <div className="flex justify-center gap-1 mb-5">
                    {Array.from({ length: current.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-gold text-gold" />
                    ))}
                  </div>
                  <blockquote className="font-heading text-2xl sm:text-3xl text-pearl italic leading-relaxed mb-6">
                    &ldquo;{current.content}&rdquo;
                  </blockquote>
                  <p className="text-sm font-medium text-gold uppercase tracking-[0.18em]">
                    {current.clientName}
                  </p>
                  <p className="text-xs text-pearl/60 mt-1">
                    {[current.clientRole, current.companyName, current.eventType]
                      .filter(Boolean)
                      .join(' • ')}
                  </p>

                  {testimonials.length > 1 && (
                    <div className="flex items-center justify-center gap-3 mt-8">
                      <button
                        type="button"
                        aria-label="Previous testimonial"
                        onClick={() =>
                          setTestimonialIndex(
                            (i) => (i - 1 + testimonials.length) % testimonials.length
                          )
                        }
                        className="p-2.5 border border-white/15 hover:border-gold text-pearl hover:text-gold transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next testimonial"
                        onClick={() =>
                          setTestimonialIndex((i) => (i + 1) % testimonials.length)
                        }
                        className="p-2.5 border border-white/15 hover:border-gold text-pearl hover:text-gold transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </section>
      )}

      {/* SECTION I — INSTAGRAM SHOWCASE */}
      <section className="section-padding bg-carbon/40 border-t border-white/5">
        <div className="container-luxury">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
            <div>
              <p className="caption mb-3">Follow Our Craft</p>
              <h2 className="heading-md text-pearl">On Instagram @theliquiddepartment</h2>
            </div>
            <a
              href={settings.instagramUrl || 'https://www.instagram.com/theliquiddepartment/'}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary inline-flex items-center gap-2.5"
            >
              <Instagram className="w-4 h-4 text-gold" />
              <span>Follow Us on Instagram</span>
            </a>
          </div>

          {instagramMedia.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {instagramMedia.map((item) => (
                <a
                  key={item.id}
                  href={settings.instagramUrl || 'https://www.instagram.com/theliquiddepartment/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative aspect-square overflow-hidden border border-white/10 hover:border-gold/50 bg-obsidian"
                >
                  {item.type === 'video' ? (
                    <video
                      src={item.url}
                      poster={item.thumbnail || undefined}
                      muted
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.url}
                      alt={item.alt}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                </a>
              ))}
            </div>
          ) : (
            <div className="border border-gold/25 bg-obsidian/70 p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div>
                <p className="font-heading text-2xl text-pearl mb-2">
                  Curated Instagram Highlights
                </p>
                <p className="text-sm text-pearl/70 max-w-xl">
                  We never use unstable hotlinks or unauthorized scraping. Upload authorized Instagram reels and stills via the Admin Media Manager and mark them as Instagram Featured to showcase them here, or view our live feed directly on Instagram.
                </p>
              </div>
              <a
                href={settings.instagramUrl || 'https://www.instagram.com/theliquiddepartment/'}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary shrink-0"
              >
                <span className="flex items-center gap-2">
                  <Instagram className="w-4 h-4" /> Visit @theliquiddepartment
                </span>
              </a>
            </div>
          )}
        </div>
      </section>

      {/* SECTION J — FINAL BOOKING CTA */}
      <section className="section-padding relative overflow-hidden bg-obsidian border-t border-gold/20">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.18),transparent_60%),radial-gradient(ellipse_at_bottom_right,rgba(146,14,32,0.28),transparent_60%)]"
        />
        <div className="relative z-10 container-luxury text-center max-w-3xl">
          <p className="caption mb-4">Begin Your Celebration</p>
          <h2 className="heading-lg text-pearl mb-6">
            Your Celebration Deserves{' '}
            <span className="text-gradient-gold">Something Extraordinary.</span>
          </h2>
          <p className="body-lg mb-10">
            Share your event date, venue, and hospitality vision to receive a personalized proposal from The Liquid Department.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/book" className="btn-primary">
              <span>Book Your Event</span>
            </Link>
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <span className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-gold" />
                  Chat on WhatsApp
                </span>
              </a>
            ) : (
              <Link href="/contact" className="btn-secondary">
                <span>Speak With Our Concierge</span>
              </Link>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
