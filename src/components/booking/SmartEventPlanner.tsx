'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { Service } from '@/types';

interface SmartEventPlannerProps {
  services: Service[];
}

export function SmartEventPlanner({ services }: SmartEventPlannerProps) {
  const [occasion, setOccasion] = useState('wedding');
  const [guests, setGuests] = useState(120);
  const [venueStyle, setVenueStyle] = useState<'indoor' | 'outdoor' | 'residence'>('outdoor');
  const [focus, setFocus] = useState<'bar' | 'full'>('full');

  const recommendations = useMemo(() => {
    const scored = services.map((service) => {
      let score = 0;
      const slug = service.slug;

      if (occasion === 'wedding' && slug.includes('wedding')) score += 5;
      if (occasion === 'corporate' && slug.includes('corporate')) score += 5;
      if (occasion === 'house' && slug.includes('house')) score += 5;
      if (occasion === 'milestone' && slug.includes('private')) score += 5;

      if (venueStyle === 'outdoor' && slug.includes('outdoor')) score += 4;
      if (venueStyle === 'residence' && slug.includes('house')) score += 4;
      if (focus === 'bar' && slug.includes('bar')) score += 4;
      if (focus === 'full' && (slug.includes('catering') || slug.includes('celebrations'))) {
        score += 2;
      }

      if (
        service.idealGuestMin !== undefined &&
        service.idealGuestMax !== undefined &&
        guests >= service.idealGuestMin &&
        guests <= service.idealGuestMax
      ) {
        score += 2;
      }

      return { service, score };
    });

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((item) => item.service);
  }, [services, occasion, guests, venueStyle, focus]);

  return (
    <div className="border border-gold/30 bg-carbon/70 p-6 sm:p-10">
      <div className="flex items-center gap-2.5 mb-3">
        <Sparkles className="w-5 h-5 text-gold" />
        <p className="caption">Interactive Assistant</p>
      </div>
      <h2 className="heading-md text-pearl mb-3">Smart Event Planner</h2>
      <p className="body-md mb-8 max-w-2xl">
        Select your celebration profile below to discover which of our configured services best fit your guest count and setting.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div>
          <label htmlFor="planner-occasion" className="label-luxury">
            Occasion
          </label>
          <select
            id="planner-occasion"
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            className="input-luxury"
          >
            <option value="wedding" className="bg-obsidian">
              Destination Wedding
            </option>
            <option value="corporate" className="bg-obsidian">
              Corporate Event / Launch
            </option>
            <option value="house" className="bg-obsidian">
              House Party / Residence
            </option>
            <option value="milestone" className="bg-obsidian">
              Private Milestone / Birthday
            </option>
          </select>
        </div>

        <div>
          <label htmlFor="planner-guests" className="label-luxury">
            Guest Count: <span className="text-gold">{guests}</span>
          </label>
          <input
            id="planner-guests"
            type="range"
            min={15}
            max={1500}
            step={5}
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-full mt-3 accent-gold"
          />
        </div>

        <div>
          <label htmlFor="planner-venue" className="label-luxury">
            Venue Setting
          </label>
          <select
            id="planner-venue"
            value={venueStyle}
            onChange={(e) => setVenueStyle(e.target.value as 'indoor' | 'outdoor' | 'residence')}
            className="input-luxury"
          >
            <option value="outdoor" className="bg-obsidian">
              Lawn / Estate / Outdoor
            </option>
            <option value="indoor" className="bg-obsidian">
              Ballroom / Hotel / Banquet
            </option>
            <option value="residence" className="bg-obsidian">
              Private Home / Penthouse
            </option>
          </select>
        </div>

        <div>
          <label htmlFor="planner-focus" className="label-luxury">
            Hospitality Focus
          </label>
          <select
            id="planner-focus"
            value={focus}
            onChange={(e) => setFocus(e.target.value as 'bar' | 'full')}
            className="input-luxury"
          >
            <option value="full" className="bg-obsidian">
              Full Bar + Catering
            </option>
            <option value="bar" className="bg-obsidian">
              Signature Bar &amp; Mixology
            </option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {recommendations.map((service) => (
          <div
            key={service.id}
            className="p-6 bg-obsidian border border-gold/25 flex flex-col justify-between"
          >
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-gold">
                Recommended Experience
              </span>
              <h3 className="font-heading text-2xl text-pearl mt-1 mb-2">{service.name}</h3>
              <p className="text-xs text-pearl/70 leading-relaxed mb-4">
                {service.shortDescription}
              </p>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <Link
                href={`/services/${service.slug}`}
                className="text-xs uppercase tracking-[0.15em] text-pearl/75 hover:text-gold"
              >
                Details
              </Link>
              <Link
                href={`/book?service=${encodeURIComponent(service.name)}&guests=${guests}`}
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.15em] text-gold hover:text-champagne"
              >
                <span>Enquire Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
