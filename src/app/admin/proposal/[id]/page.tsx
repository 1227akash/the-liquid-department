import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { getEnquiryById, getSiteSettings } from '@/lib/data-store';
import { formatCurrency, formatDate } from '@/lib/utils';
import { PrintProposalButton } from '@/components/admin/PrintProposalButton';

export const dynamic = 'force-dynamic';

export default async function AdminProposalPage({ params }: { params: { id: string } }) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) redirect('/admin/login');

  const [enquiry, settings] = await Promise.all([
    getEnquiryById(params.id),
    getSiteSettings(),
  ]);
  if (!enquiry) notFound();

  return (
    <main className="min-h-screen bg-obsidian text-pearl py-10 px-4 sm:px-8 print:bg-white print:text-black print:p-0">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-6 print:hidden">
          <Link
            href="/admin/dashboard"
            className="text-xs uppercase tracking-[0.18em] text-gold hover:text-champagne"
          >
            &larr; Back to Dashboard
          </Link>
          <PrintProposalButton />
        </div>

        <article className="border border-gold/40 bg-carbon p-8 sm:p-12 print:border-black print:bg-white">
          <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-gold/30 print:border-black">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-gold print:text-black mb-2">
                Personalized Event Proposal
              </p>
              <h1 className="font-heading text-4xl tracking-wide text-pearl print:text-black">
                {settings.siteName}
              </h1>
              <p className="text-sm italic text-champagne print:text-gray-700 mt-1">
                {settings.siteTagline}
              </p>
            </div>
            <div className="text-left sm:text-right text-xs space-y-1">
              <p className="uppercase tracking-widest text-gold print:text-black">
                Ref: {enquiry.referenceNumber}
              </p>
              <p>Prepared: {formatDate(new Date())}</p>
              <p>Status: {enquiry.status.toUpperCase()}</p>
            </div>
          </header>

          <section className="grid grid-cols-1 sm:grid-cols-2 gap-8 py-8 border-b border-white/10 print:border-gray-300 text-sm">
            <div className="space-y-1.5">
              <h2 className="text-xs uppercase tracking-[0.2em] text-gold print:text-black mb-2">
                Prepared For
              </h2>
              <p className="font-semibold text-base">{enquiry.fullName}</p>
              {enquiry.companyName && <p>{enquiry.companyName}</p>}
              <p>{enquiry.email}</p>
              <p>{enquiry.mobileNumber}</p>
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xs uppercase tracking-[0.2em] text-gold print:text-black mb-2">
                Event Schedule &amp; Venue
              </h2>
              <p>
                <strong>Occasion:</strong> {enquiry.eventType}
              </p>
              <p>
                <strong>Date &amp; Time:</strong> {enquiry.eventDate} ({enquiry.preferredTime})
              </p>
              <p>
                <strong>Duration:</strong> {enquiry.eventDuration}
              </p>
              <p>
                <strong>Venue:</strong> {enquiry.venueLocation}, {enquiry.eventCity}
              </p>
              <p>
                <strong>Estimated Guests:</strong> {enquiry.guestCount}
              </p>
            </div>
          </section>

          <section className="py-8 border-b border-white/10 print:border-gray-300 space-y-4 text-sm">
            <h2 className="text-xs uppercase tracking-[0.2em] text-gold print:text-black">
              Curated Hospitality Scope
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 border border-white/10 print:border-gray-300">
                <p className="text-xs uppercase tracking-wider text-gold print:text-black mb-1">
                  Bar Service Requirements
                </p>
                <p>{enquiry.barServiceRequirements || 'Bespoke luxury bar setup & mixology team'}</p>
              </div>
              <div className="p-4 border border-white/10 print:border-gray-300">
                <p className="text-xs uppercase tracking-wider text-gold print:text-black mb-1">
                  Catering Requirements
                </p>
                <p>{enquiry.cateringRequirements || 'Tailored event catering & presentation'}</p>
              </div>
              <div className="p-4 border border-white/10 print:border-gray-300">
                <p className="text-xs uppercase tracking-wider text-gold print:text-black mb-1">
                  Beverage Preferences
                </p>
                <p>{enquiry.beveragePreferences || 'To be finalized in tasting consultation'}</p>
              </div>
              <div className="p-4 border border-white/10 print:border-gray-300">
                <p className="text-xs uppercase tracking-wider text-gold print:text-black mb-1">
                  Additional Requirements
                </p>
                <p>{enquiry.additionalRequirements || 'Standard luxury glassware & service setup'}</p>
              </div>
            </div>
          </section>

          <section className="py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-white/10 print:border-gray-300">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-gold print:text-black mb-1">
                Proposed Investment
              </p>
              <p className="text-xs text-pearl/65 print:text-gray-600">
                Client Budget Indication: {enquiry.budgetRange}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="font-heading text-4xl text-gradient-gold print:text-black">
                {enquiry.quotationAmount
                  ? formatCurrency(enquiry.quotationAmount)
                  : 'Custom Quotation Pending'}
              </p>
            </div>
          </section>

          <footer className="pt-8 text-xs text-pearl/70 print:text-gray-700 flex flex-col sm:flex-row justify-between gap-4">
            <div>
              <p className="font-semibold text-pearl print:text-black">{settings.siteName}</p>
              <p>{settings.instagramUrl}</p>
              {settings.email && <p>{settings.email}</p>}
              {settings.phone && <p>{settings.phone}</p>}
            </div>
            <p className="max-w-sm sm:text-right">
              Validity &amp; booking confirmation are subject to formal acceptance and date availability at the time of confirmation.
            </p>
          </footer>
        </article>
      </div>
    </main>
  );
}
