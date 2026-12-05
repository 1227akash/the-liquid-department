import { NextResponse } from 'next/server';
import {
  getPublishedEvents,
  getPublishedMedia,
  getServices,
  getSiteSettings,
  getTestimonials,
} from '@/lib/data-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [services, events, media, testimonials, settings] = await Promise.all([
    getServices(false),
    getPublishedEvents(),
    getPublishedMedia(false),
    getTestimonials(true),
    getSiteSettings(),
  ]);

  // Never leak admin-only recipient emails
  const publicSettings = {
    siteName: settings.siteName,
    siteTagline: settings.siteTagline,
    logoUrl: settings.logoUrl,
    heroVideoUrl: settings.heroVideoUrl,
    heroPosterUrl: settings.heroPosterUrl,
    whatsappNumber: settings.whatsappNumber,
    email: settings.email,
    phone: settings.phone,
    address: settings.address,
    serviceCities: settings.serviceCities,
    instagramUrl: settings.instagramUrl,
    introHeading: settings.introHeading,
    introBody: settings.introBody,
  };

  return NextResponse.json({
    success: true,
    data: {
      services,
      events,
      media,
      testimonials,
      settings: publicSettings,
    },
  });
}
