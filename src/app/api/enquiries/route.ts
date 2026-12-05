import { NextResponse } from 'next/server';
import { enquiryFormSchema, sanitizeText } from '@/lib/validations';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { verifyTurnstileToken } from '@/lib/turnstile';
import { generateReferenceNumber, sleep } from '@/lib/utils';
import { createEmailLog, createEnquiry, getSiteSettings } from '@/lib/data-store';
import {
  buildAdminEnquiryNotificationEmail,
  buildCustomerConfirmationEmail,
  sendTransactionalEmail,
} from '@/lib/email';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`enquiry:${ip}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Too many enquiry submissions. Please wait a few minutes before trying again.',
        },
        { status: 429 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const parsed = enquiryFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || 'Invalid enquiry data',
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.honeypot && data.honeypot.length > 0) {
      return NextResponse.json({ success: false, error: 'Spam detected' }, { status: 400 });
    }

    const turnstileOk = await verifyTurnstileToken(data.turnstileToken);
    if (!turnstileOk) {
      return NextResponse.json(
        { success: false, error: 'Security verification failed. Please retry.' },
        { status: 400 }
      );
    }

    const referenceNumber = generateReferenceNumber();

    const enquiry = await createEnquiry({
      referenceNumber,
      eventType: sanitizeText(data.eventType),
      eventDate: sanitizeText(data.eventDate),
      preferredTime: sanitizeText(data.preferredTime),
      eventCity: sanitizeText(data.eventCity),
      venueLocation: sanitizeText(data.venueLocation),
      guestCount: data.guestCount,
      cateringRequirements: sanitizeText(data.cateringRequirements || ''),
      barServiceRequirements: sanitizeText(data.barServiceRequirements || ''),
      beveragePreferences: sanitizeText(data.beveragePreferences || ''),
      eventDuration: sanitizeText(data.eventDuration),
      additionalRequirements: sanitizeText(data.additionalRequirements || ''),
      budgetRange: sanitizeText(data.budgetRange),
      fullName: sanitizeText(data.fullName),
      companyName: data.companyName ? sanitizeText(data.companyName) : undefined,
      email: sanitizeText(data.email).toLowerCase(),
      mobileNumber: sanitizeText(data.mobileNumber),
      whatsappNumber: sanitizeText(data.whatsappNumber || data.mobileNumber),
      preferredContactMethod: data.preferredContactMethod,
      additionalMessage: sanitizeText(data.additionalMessage || ''),
      privacyConsent: data.privacyConsent,
    });

    const settings = await getSiteSettings();
    const adminRecipient = (
      settings.enquiryRecipientEmail ||
      settings.email ||
      process.env.ADMIN_ENQUIRY_EMAIL ||
      'tanmayroy668@gmail.com'
    ).trim();

    // Admin notification email (sent first so owner always receives enquiry)
    const adminTpl = buildAdminEnquiryNotificationEmail(enquiry);
    const adminSend = await sendTransactionalEmail({
      to: adminRecipient,
      subject: adminTpl.subject,
      html: adminTpl.html,
      replyTo: enquiry.email,
    });
    await createEmailLog({
      toEmail: adminRecipient,
      replyTo: enquiry.email,
      subject: adminTpl.subject,
      template: 'admin-enquiry-notification',
      referenceNumber: enquiry.referenceNumber,
      payload: { html: adminTpl.html },
      status: adminSend.ok ? 'sent' : 'failed',
      error: adminSend.error,
      sentAt: adminSend.ok ? new Date().toISOString() : undefined,
    });

    // Pace second email to respect Resend's 2 req/sec rate limit
    await sleep(600);

    // Customer confirmation email
    const customerTpl = buildCustomerConfirmationEmail(enquiry);
    const customerSend = await sendTransactionalEmail({
      to: enquiry.email,
      subject: customerTpl.subject,
      html: customerTpl.html,
      replyTo: adminRecipient || undefined,
    });
    await createEmailLog({
      toEmail: enquiry.email,
      replyTo: adminRecipient || undefined,
      subject: customerTpl.subject,
      template: 'customer-enquiry-confirmation',
      referenceNumber: enquiry.referenceNumber,
      payload: { html: customerTpl.html },
      status: customerSend.ok ? 'sent' : 'failed',
      error: customerSend.error,
      sentAt: customerSend.ok ? new Date().toISOString() : undefined,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          referenceNumber: enquiry.referenceNumber,
          enquiryId: enquiry.id,
          emailSent: customerSend.ok,
          adminEmailSent: adminSend.ok,
          ...(adminSend.error ? { adminEmailError: adminSend.error } : {}),
        },
        message:
          'Your event enquiry has been received. Please note that submitting an enquiry does not automatically confirm a booking.',
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Unable to submit enquiry',
      },
      { status: 500 }
    );
  }
}
