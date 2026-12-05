import type { Metadata } from 'next';
import Link from 'next/link';
import { GallerySection } from '@/components/gallery/GallerySection';
import { getPublishedMedia } from '@/lib/data-store';

export const metadata: Metadata = {
  title: 'Event Gallery',
  description:
    'Browse luxury weddings, corporate events, house parties, outdoor catering, and signature bar experiences by The Liquid Department.',
};

export default async function GalleryPage() {
  const media = await getPublishedMedia(false);

  return (
    <div className="pt-32 pb-24 bg-obsidian">
      <div className="container-luxury">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="caption mb-3">Visual Portfolio</p>
            <h1 className="heading-xl text-pearl mb-4">Event Gallery</h1>
            <p className="body-lg">
              Authentic moments across celebrations, atmospheric bar architecture, and behind-the-scenes hospitality craft.
            </p>
          </div>
          <Link href="/book" className="btn-primary shrink-0">
            <span>Book Your Event</span>
          </Link>
        </div>

        <GallerySection media={media} />
      </div>
    </div>
  );
}
