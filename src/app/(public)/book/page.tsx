import type { Metadata } from 'next';
import { BookingWizard } from '@/components/booking/BookingWizard';
import { getServices, getSiteSettings } from '@/lib/data-store';

export const metadata: Metadata = {
  title: 'Book Your Event',
  description:
    'Submit an event booking enquiry for corporate events, destination weddings, house parties, outdoor catering, and luxury bar experiences.',
};

export default async function BookPage({
  searchParams,
}: {
  searchParams: { service?: string; date?: string; guests?: string };
}) {
  const [services, settings] = await Promise.all([getServices(false), getSiteSettings()]);
  const parsedGuests = searchParams.guests ? Number(searchParams.guests) : 50;

  return (
    <div className="pt-32 pb-24 bg-obsidian">
      <div className="container-luxury">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <p className="caption mb-3">Event Concierge</p>
          <h1 className="heading-xl text-pearl mb-4">Book Your Event</h1>
          <p className="body-lg">
            Share your celebration details below. No account or login is required, and our hospitality team will prepare a personalized proposal.
          </p>
        </div>

        <BookingWizard
          services={services}
          whatsappNumber={settings.whatsappNumber}
          initialService={searchParams.service || ''}
          initialDate={searchParams.date || ''}
          initialGuests={Number.isFinite(parsedGuests) && parsedGuests > 0 ? parsedGuests : 50}
        />
      </div>
    </div>
  );
}
