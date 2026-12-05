export interface WhatsAppEnquiryContext {
  eventType?: string;
  eventDate?: string;
  location?: string;
  guestCount?: number | string;
  requiredServices?: string;
  budget?: string;
  referenceNumber?: string;
}

export function buildWhatsAppEnquiryMessage(context: WhatsAppEnquiryContext = {}): string {
  const lines = [
    'Hello The Liquid Department,',
    '',
    'I would like to enquire about booking your services for an upcoming event.',
    '',
    `Event Type: ${context.eventType || 'Not specified yet'}`,
    `Event Date: ${context.eventDate || 'Flexible / To be discussed'}`,
    `Location: ${context.location || 'To be confirmed'}`,
    `Guest Count: ${context.guestCount || 'To be confirmed'}`,
    `Required Services: ${context.requiredServices || 'Bespoke Event & Bar Catering'}`,
    `Budget: ${context.budget || 'To be discussed'}`,
  ];

  if (context.referenceNumber) {
    lines.push(`Enquiry Reference: ${context.referenceNumber}`);
  }

  lines.push('', 'Please share further details and availability.');
  return lines.join('\n');
}

export function buildWhatsAppHref(
  rawPhone: string | undefined | null,
  context: WhatsAppEnquiryContext = {}
): string | null {
  if (!rawPhone) return null;
  let cleaned = rawPhone.replace(/\D/g, '');
  if (cleaned.length < 8) return null;
  if (cleaned.length === 10) {
    cleaned = `91${cleaned}`;
  }
  const message = buildWhatsAppEnquiryMessage(context);
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}
