import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import {
  computeBookingMetrics,
  getActivityLogs,
  getAllEvents,
  getBlockedDates,
  getEmailLogs,
  getEnquiries,
  getPublishedMedia,
  getServices,
  getSiteSettings,
  getTestimonials,
} from '@/lib/data-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const [
    metrics,
    enquiries,
    services,
    events,
    media,
    testimonials,
    blockedDates,
    settings,
    emailLogs,
    activityLogs,
  ] = await Promise.all([
    computeBookingMetrics(),
    getEnquiries(true),
    getServices(true),
    getAllEvents(),
    getPublishedMedia(true),
    getTestimonials(false),
    getBlockedDates(),
    getSiteSettings(),
    getEmailLogs(),
    getActivityLogs(),
  ]);

  return NextResponse.json({
    success: true,
    data: {
      admin,
      metrics,
      enquiries,
      services,
      events,
      media,
      testimonials,
      blockedDates,
      settings,
      emailLogs,
      activityLogs,
    },
  });
}
