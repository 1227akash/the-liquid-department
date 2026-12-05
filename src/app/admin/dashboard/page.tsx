import { redirect } from 'next/navigation';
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
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect('/admin/login');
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

  return (
    <AdminDashboardClient
      initialData={{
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
      }}
    />
  );
}
