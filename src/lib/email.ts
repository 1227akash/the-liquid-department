import { Resend } from 'resend';
import type { Enquiry } from '@/types';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapLuxuryEmail(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#080808;color:#F5F0E8;font-family:Georgia,serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#080808;padding:40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#141414;border:1px solid rgba(212,175,55,0.35);">
          <tr>
            <td style="padding:32px 36px 24px;border-bottom:1px solid rgba(212,175,55,0.2);text-align:center;">
              <div style="font-size:11px;letter-spacing:4px;text-transform:uppercase;color:#D4AF37;font-family:Arial,sans-serif;margin-bottom:8px;">
                Crafting Experiences &bull; Pouring Perfection
              </div>
              <div style="font-size:28px;letter-spacing:2px;color:#F5F0E8;font-weight:400;">
                THE LIQUID DEPARTMENT
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 36px;font-family:Arial,sans-serif;font-size:14px;line-height:1.7;color:#F5F0E8;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 36px;border-top:1px solid rgba(212,175,55,0.2);background-color:#0E0E0E;font-family:Arial,sans-serif;font-size:12px;color:#A09B8C;text-align:center;">
              The Liquid Department &bull; Luxury Event &amp; Bar Hospitality<br/>
              <a href="https://www.instagram.com/theliquiddepartment/" style="color:#D4AF37;text-decoration:none;">@theliquiddepartment</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildCustomerConfirmationEmail(enquiry: Enquiry): {
  subject: string;
  html: string;
} {
  const subject = `Enquiry Received (${enquiry.referenceNumber}) — The Liquid Department`;
  const html = wrapLuxuryEmail(
    subject,
    `
      <p style="margin:0 0 16px;color:#E8D3A2;font-size:16px;">Dear ${escapeHtml(enquiry.fullName)},</p>
      <p style="margin:0 0 20px;">
        Thank you for reaching out to <strong>The Liquid Department</strong>. We have received your event enquiry and our hospitality team will review your requirements carefully.
      </p>
      <div style="padding:18px 20px;background-color:#080808;border:1px solid rgba(212,175,55,0.3);margin-bottom:24px;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:2px;color:#D4AF37;margin-bottom:6px;">Enquiry Reference Number</div>
        <div style="font-size:22px;letter-spacing:2px;color:#F5F0E8;font-weight:bold;">${escapeHtml(enquiry.referenceNumber)}</div>
      </div>
      <table width="100%" cellspacing="0" cellpadding="6" style="border-collapse:collapse;margin-bottom:24px;font-size:13px;">
        <tr><td style="color:#A09B8C;border-bottom:1px solid rgba(255,255,255,0.08);">Event Type</td><td style="color:#F5F0E8;border-bottom:1px solid rgba(255,255,255,0.08);text-align:right;">${escapeHtml(enquiry.eventType)}</td></tr>
        <tr><td style="color:#A09B8C;border-bottom:1px solid rgba(255,255,255,0.08);">Preferred Date</td><td style="color:#F5F0E8;border-bottom:1px solid rgba(255,255,255,0.08);text-align:right;">${escapeHtml(enquiry.eventDate)} (${escapeHtml(enquiry.preferredTime)})</td></tr>
        <tr><td style="color:#A09B8C;border-bottom:1px solid rgba(255,255,255,0.08);">Location</td><td style="color:#F5F0E8;border-bottom:1px solid rgba(255,255,255,0.08);text-align:right;">${escapeHtml(enquiry.venueLocation)}, ${escapeHtml(enquiry.eventCity)}</td></tr>
        <tr><td style="color:#A09B8C;border-bottom:1px solid rgba(255,255,255,0.08);">Estimated Guests</td><td style="color:#F5F0E8;border-bottom:1px solid rgba(255,255,255,0.08);text-align:right;">${enquiry.guestCount}</td></tr>
        <tr><td style="color:#A09B8C;">Estimated Budget</td><td style="color:#E8D3A2;text-align:right;">${escapeHtml(enquiry.budgetRange)}</td></tr>
      </table>
      <p style="margin:0 0 16px;padding:14px;background-color:#350810;border-left:3px solid #920E20;color:#F5F0E8;font-size:13px;">
        <strong>Please note:</strong> Submitting an enquiry does not automatically confirm an event booking. Availability, tailored proposals, and confirmation are finalized after consultation with our team.
      </p>
      <p style="margin:0;color:#A09B8C;font-size:13px;">Warm regards,<br/><strong style="color:#D4AF37;">The Liquid Department</strong></p>
    `
  );
  return { subject, html };
}

export function buildAdminEnquiryNotificationEmail(enquiry: Enquiry): {
  subject: string;
  html: string;
} {
  const subject = `New Event Enquiry [${enquiry.referenceNumber}] — ${enquiry.eventType} (${enquiry.eventDate})`;
  const html = wrapLuxuryEmail(
    subject,
    `
      <p style="margin:0 0 16px;color:#E8D3A2;font-size:16px;">New Booking Enquiry Received</p>
      <p style="margin:0 0 20px;">Reference: <strong style="color:#D4AF37;">${escapeHtml(enquiry.referenceNumber)}</strong></p>
      <table width="100%" cellspacing="0" cellpadding="6" style="border-collapse:collapse;margin-bottom:20px;font-size:13px;">
        <tr><td style="color:#A09B8C;">Client</td><td style="color:#F5F0E8;text-align:right;">${escapeHtml(enquiry.fullName)}${enquiry.companyName ? ` (${escapeHtml(enquiry.companyName)})` : ''}</td></tr>
        <tr><td style="color:#A09B8C;">Email</td><td style="color:#F5F0E8;text-align:right;">${escapeHtml(enquiry.email)}</td></tr>
        <tr><td style="color:#A09B8C;">Mobile / WhatsApp</td><td style="color:#F5F0E8;text-align:right;">${escapeHtml(enquiry.mobileNumber)} / ${escapeHtml(enquiry.whatsappNumber || enquiry.mobileNumber)}</td></tr>
        <tr><td style="color:#A09B8C;">Preferred Contact</td><td style="color:#D4AF37;text-align:right;text-transform:uppercase;">${escapeHtml(enquiry.preferredContactMethod)}</td></tr>
        <tr><td style="color:#A09B8C;">Event</td><td style="color:#F5F0E8;text-align:right;">${escapeHtml(enquiry.eventType)} — ${escapeHtml(enquiry.eventDate)} (${escapeHtml(enquiry.eventDuration)})</td></tr>
        <tr><td style="color:#A09B8C;">City &amp; Venue</td><td style="color:#F5F0E8;text-align:right;">${escapeHtml(enquiry.venueLocation)}, ${escapeHtml(enquiry.eventCity)}</td></tr>
        <tr><td style="color:#A09B8C;">Guests</td><td style="color:#F5F0E8;text-align:right;">${enquiry.guestCount}</td></tr>
        <tr><td style="color:#A09B8C;">Budget Range</td><td style="color:#E8D3A2;text-align:right;">${escapeHtml(enquiry.budgetRange)}</td></tr>
        <tr><td style="color:#A09B8C;">Catering</td><td style="color:#F5F0E8;text-align:right;">${escapeHtml(enquiry.cateringRequirements || 'Not specified')}</td></tr>
        <tr><td style="color:#A09B8C;">Bar Service</td><td style="color:#F5F0E8;text-align:right;">${escapeHtml(enquiry.barServiceRequirements || 'Not specified')}</td></tr>
        <tr><td style="color:#A09B8C;">Beverage Prefs</td><td style="color:#F5F0E8;text-align:right;">${escapeHtml(enquiry.beveragePreferences || 'Not specified')}</td></tr>
      </table>
      ${
        enquiry.additionalMessage
          ? `<div style="padding:14px;background-color:#080808;border:1px solid rgba(255,255,255,0.1);margin-bottom:16px;">
              <div style="font-size:11px;color:#D4AF37;text-transform:uppercase;margin-bottom:4px;">Client Notes</div>
              <div>${escapeHtml(enquiry.additionalMessage)}</div>
            </div>`
          : ''
      }
    `
  );
  return { subject, html };
}

export function buildContactEmail(data: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): { subject: string; html: string } {
  const subject = `Website Contact: ${data.subject}`;
  const html = wrapLuxuryEmail(
    subject,
    `
      <p style="margin:0 0 16px;color:#E8D3A2;font-size:16px;">New Contact Form Message</p>
      <p><strong>From:</strong> ${escapeHtml(data.name)} (${escapeHtml(data.email)} / ${escapeHtml(data.phone)})</p>
      <p><strong>Subject:</strong> ${escapeHtml(data.subject)}</p>
      <div style="padding:16px;background-color:#080808;border:1px solid rgba(212,175,55,0.25);margin-top:16px;">
        ${escapeHtml(data.message).replace(/\n/g, '<br/>')}
      </div>
    `
  );
  return { subject, html };
}

export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return {
      ok: false,
      error: 'RESEND_API_KEY is not configured; email queued in email_logs for review/retry.',
    };
  }

  try {
    const resend = new Resend(apiKey);
    const from =
      process.env.RESEND_FROM_EMAIL?.trim() ||
      'The Liquid Department <onboarding@resend.dev>';
    const { error } = await resend.emails.send({
      from,
      to: params.to.trim(),
      subject: params.subject,
      html: params.html,
      replyTo: params.replyTo?.trim(),
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unknown email transport error',
    };
  }
}
