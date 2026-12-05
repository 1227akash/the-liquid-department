import { describe, expect, it } from 'vitest';
import {
  buildAdminEnquiryNotificationEmail,
  buildCustomerConfirmationEmail,
} from '@/lib/email';
import { generateReferenceNumber } from '@/lib/utils';
import type { Enquiry } from '@/types';

describe('Email Templates & Reference Generation', () => {
  it('generates unique TLD-prefixed reference numbers', () => {
    const a = generateReferenceNumber();
    const b = generateReferenceNumber();
    expect(a).toMatch(/^TLD-/);
    expect(a).not.toBe(b);
  });

  it('escapes HTML in customer & admin email templates and includes non-confirmation notice', () => {
    const sample: Enquiry = {
      id: '1',
      referenceNumber: 'TLD-TEST-123',
      eventType: 'Corporate Events',
      eventDate: '2027-05-10',
      preferredTime: '19:00',
      eventCity: 'Mumbai',
      venueLocation: '<script>xss</script> Ballroom',
      guestCount: 120,
      cateringRequirements: 'Canapes',
      barServiceRequirements: 'Craft Cocktail Bar',
      beveragePreferences: 'Gin & Zero-Proof',
      eventDuration: '4–6 Hours',
      additionalRequirements: '',
      budgetRange: '₹3,50,000 – ₹7,50,000',
      fullName: 'Rohan <Admin>',
      email: 'rohan@example.com',
      mobileNumber: '9876543210',
      whatsappNumber: '9876543210',
      preferredContactMethod: 'whatsapp',
      additionalMessage: '',
      privacyConsent: true,
      status: 'new',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const cust = buildCustomerConfirmationEmail(sample);
    expect(cust.subject).toContain('TLD-TEST-123');
    expect(cust.html).not.toContain('<script>');
    expect(cust.html).toContain('&lt;script&gt;xss&lt;/script&gt;');
    expect(cust.html).toContain('does not automatically confirm an event booking');

    const adm = buildAdminEnquiryNotificationEmail(sample);
    expect(adm.subject).toContain('TLD-TEST-123');
    expect(adm.html).toContain('Rohan &lt;Admin&gt;');
  });
});
