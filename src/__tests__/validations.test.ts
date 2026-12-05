import { describe, expect, it } from 'vitest';
import {
  contactFormSchema,
  enquiryFormSchema,
  sanitizeText,
} from '@/lib/validations';
import { buildWhatsAppEnquiryMessage, buildWhatsAppHref } from '@/lib/whatsapp';
import { checkRateLimit } from '@/lib/rate-limit';

describe('Validations & Sanitization', () => {
  it('strips angle brackets and null bytes cleanly', () => {
    expect(sanitizeText('  <script>alert(1)</script> Hello \u0000 ')).toBe(
      'scriptalert(1)/script Hello'
    );
  });

  it('validates a complete future event enquiry', () => {
    const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    const parsed = enquiryFormSchema.safeParse({
      eventType: 'Corporate Events',
      eventDate: tomorrow,
      preferredTime: '19:30',
      eventCity: 'Mumbai',
      venueLocation: 'Grand Terrace',
      guestCount: 150,
      eventDuration: '4–6 Hours',
      budgetRange: '₹3,50,000 – ₹7,50,000',
      fullName: 'Aarav Mehta',
      email: 'aarav@example.com',
      mobileNumber: '+91 9876543210',
      preferredContactMethod: 'whatsapp',
      privacyConsent: true,
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects past dates and missing privacy consent', () => {
    const parsed = enquiryFormSchema.safeParse({
      eventType: 'House Parties',
      eventDate: '2020-01-01',
      preferredTime: '19:00',
      eventCity: 'Delhi',
      venueLocation: 'Private Residence',
      guestCount: 40,
      eventDuration: '4–6 Hours',
      budgetRange: 'Under ₹1,50,000',
      fullName: 'Test Host',
      email: 'host@example.com',
      mobileNumber: '9876543210',
      preferredContactMethod: 'email',
      privacyConsent: false,
    });
    expect(parsed.success).toBe(false);
  });

  it('rejects honeypot-filled contact spam', () => {
    const parsed = contactFormSchema.safeParse({
      name: 'Bot',
      email: 'bot@example.com',
      phone: '9876543210',
      subject: 'Spam offer',
      message: 'Buy something right now please.',
      privacyConsent: true,
      honeypot: 'filled-by-bot',
    });
    expect(parsed.success).toBe(false);
  });
});

describe('WhatsApp Builder', () => {
  it('returns null when no verified WhatsApp number is configured', () => {
    expect(buildWhatsAppHref('')).toBeNull();
    expect(buildWhatsAppHref(undefined)).toBeNull();
    expect(buildWhatsAppHref('123')).toBeNull();
  });

  it('generates encoded wa.me URL for 10-digit and +91 numbers with structured event details', () => {
    const tenDigitUrl = buildWhatsAppHref('7610183632', {
      eventType: 'Premium Bar Experiences',
    });
    expect(tenDigitUrl).toContain('https://wa.me/917610183632?text=');

    const url = buildWhatsAppHref('+91 98200 11223', {
      eventType: 'Destination Weddings',
      eventDate: '2027-02-14',
      location: 'Udaipur',
      guestCount: 300,
    });
    expect(url).toContain('https://wa.me/919820011223?text=');
    const msg = buildWhatsAppEnquiryMessage({
      eventType: 'Destination Weddings',
      location: 'Udaipur',
    });
    expect(msg).toContain('Hello The Liquid Department,');
    expect(msg).toContain('Event Type: Destination Weddings');
    expect(msg).toContain('Location: Udaipur');
  });
});

describe('Rate Limiter', () => {
  it('blocks requests above threshold within window', () => {
    const key = `test-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    const third = checkRateLimit(key, 2, 60_000);
    expect(third.allowed).toBe(false);
    expect(third.remaining).toBe(0);
  });
});
