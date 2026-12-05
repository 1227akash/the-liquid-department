import type { Metadata } from 'next';
import Link from 'next/link';
import { Award, GlassWater, ShieldCheck, Sparkles } from 'lucide-react';
import { BrandVisualArt } from '@/components/ui/BrandVisualArt';
import { getPublishedMedia, getSiteSettings } from '@/lib/data-store';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Discover the hospitality philosophy, craft mixology standards, and bespoke event curation behind The Liquid Department.',
};

export default async function AboutPage() {
  const [settings, media] = await Promise.all([getSiteSettings(), getPublishedMedia(false)]);
  const portrait = media.find((m) => m.type === 'image');

  return (
    <div className="pt-32 pb-24 bg-obsidian">
      <div className="container-luxury">
        <div className="max-w-3xl mb-14">
          <p className="caption mb-3">About The Liquid Department</p>
          <h1 className="heading-xl text-pearl mb-6">
            {settings.introHeading || 'More Than Events. We Create Experiences.'}
          </h1>
          <p className="body-lg">
            {settings.introBody}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-20">
          <div className="lg:col-span-6 aspect-[4/3] border border-gold/30 overflow-hidden">
            {portrait ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={portrait.url} alt={portrait.alt} className="w-full h-full object-cover" />
            ) : (
              <BrandVisualArt
                title="The Liquid Department"
                subtitle="Hospitality & Bar Architecture"
                accent="crimson"
              />
            )}
          </div>
          <div className="lg:col-span-6 space-y-6">
            <h2 className="heading-md text-pearl">Crafted Around Every Guest &amp; Venue</h2>
            <p className="body-md">
              From intimate residential house parties to multi-day destination weddings and corporate galas, our approach unites bespoke visual bar design, balanced beverage programs, and calm, attentive service execution.
            </p>
            <p className="body-md">
              Every proposal is built from scratch around your venue layout, guest preferences, and celebration schedule—never an off-the-shelf package.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <Link href="/book" className="btn-primary">
                <span>Book Your Event</span>
              </Link>
              <Link href="/experiences" className="btn-secondary">
                <span>Try Smart Event Planner</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: GlassWater,
              title: 'Bespoke Mixology',
              text: 'Curated signature cocktails, seasonal infusions, and thoughtful zero-proof botanical menus.',
            },
            {
              icon: Sparkles,
              title: 'Editorial Bar Design',
              text: 'Obsidian, brass, and atmospheric lighting tailored to complement luxury event decor.',
            },
            {
              icon: Award,
              title: 'Disciplined Service',
              text: 'Courteous, well-presented bartenders and hospitality leads trained for seamless pacing.',
            },
            {
              icon: ShieldCheck,
              title: 'Transparent Planning',
              text: 'Clear requirements scoping, reliable logistics, and dedicated consultation from enquiry to finale.',
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="p-7 border border-white/10 bg-carbon/50">
                <Icon className="w-6 h-6 text-gold mb-4" />
                <h3 className="font-heading text-2xl text-pearl mb-2">{pillar.title}</h3>
                <p className="text-sm text-pearl/70 leading-relaxed">{pillar.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
