import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Event enquiry, proposal, and service terms for The Liquid Department.',
};

export default function TermsPage() {
  return (
    <div className="pt-32 pb-24 bg-obsidian">
      <div className="container-luxury max-w-3xl space-y-8">
        <div>
          <p className="caption mb-3">Legal Terms</p>
          <h1 className="heading-lg text-pearl mb-4">Terms &amp; Conditions</h1>
          <p className="text-xs text-pearl/55">Last updated: December 4, 2026</p>
        </div>

        <section className="space-y-4 text-sm text-pearl/80 leading-relaxed">
          <h2 className="font-heading text-2xl text-gold">1. Enquiries &amp; Booking Confirmation</h2>
          <p>
            Submitting an event enquiry or checking tentative calendar availability on this website generates an enquiry reference number only and does not automatically confirm an event booking. Bookings are confirmed strictly upon formal written proposal acceptance and fulfilment of agreed booking terms.
          </p>

          <h2 className="font-heading text-2xl text-gold pt-3">2. Proposals &amp; Quotations</h2>
          <p>
            All quotations are customized based on guest count, venue logistics, service duration, bar architecture, and menu selections. Changes to event scope, venue access, or guest volume may require a revised quotation.
          </p>

          <h2 className="font-heading text-2xl text-gold pt-3">3. Venue Permissions &amp; Compliance</h2>
          <p>
            Hosts and venue partners are responsible for ensuring required venue permissions, power/water access for outdoor catering (ODC), and applicable local beverage service permits where required by law.
          </p>

          <h2 className="font-heading text-2xl text-gold pt-3">4. Intellectual Property</h2>
          <p>
            All brand assets, visual designs, and original photography/videos displayed on this site belong to The Liquid Department and may not be reproduced without authorization.
          </p>
        </section>
      </div>
    </div>
  );
}
