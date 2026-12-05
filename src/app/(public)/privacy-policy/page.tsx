import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How The Liquid Department collects, uses, and protects your event enquiry information.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="pt-32 pb-24 bg-obsidian">
      <div className="container-luxury max-w-3xl space-y-8">
        <div>
          <p className="caption mb-3">Legal &amp; Data Protection</p>
          <h1 className="heading-lg text-pearl mb-4">Privacy Policy</h1>
          <p className="text-xs text-pearl/55">Last updated: December 4, 2026</p>
        </div>

        <section className="space-y-4 text-sm text-pearl/80 leading-relaxed">
          <h2 className="font-heading text-2xl text-gold">1. Information We Collect</h2>
          <p>
            When you submit an event enquiry or contact message on The Liquid Department website, we collect only the details you voluntarily provide: your name, company name (if applicable), email address, mobile and WhatsApp numbers, event date, venue city, guest count, and hospitality preferences.
          </p>

          <h2 className="font-heading text-2xl text-gold pt-3">2. How We Use Your Information</h2>
          <p>
            Your details are used strictly to verify date availability, communicate with you via your preferred contact method, prepare a personalized event quotation or proposal, and coordinate contracted hospitality services. We do not sell, rent, or trade your personal data to third parties.
          </p>

          <h2 className="font-heading text-2xl text-gold pt-3">3. Data Storage &amp; Security</h2>
          <p>
            Enquiry records are stored securely with strict role-based administrative access controls and database Row Level Security. Transactional confirmation emails are dispatched solely to acknowledge and follow up on your enquiry.
          </p>

          <h2 className="font-heading text-2xl text-gold pt-3">4. Analytics &amp; Consent</h2>
          <p>
            Optional website analytics (such as Google Analytics) are activated only with your consent so we can understand aggregate booking journeys without compromising your privacy.
          </p>

          <h2 className="font-heading text-2xl text-gold pt-3">5. Your Rights</h2>
          <p>
            You may request access to, correction of, or deletion of your enquiry records at any time by contacting us via our Contact page or official channels.
          </p>
        </section>
      </div>
    </div>
  );
}
