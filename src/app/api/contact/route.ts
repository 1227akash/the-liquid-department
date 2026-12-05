import { NextResponse } from 'next/server';
import { contactFormSchema, sanitizeText } from '@/lib/validations';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { verifyTurnstileToken } from '@/lib/turnstile';
import { createEmailLog, getSiteSettings } from '@/lib/data-store';
import { buildContactEmail, sendTransactionalEmail } from '@/lib/email';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`contact:${ip}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const parsed = contactFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || 'Invalid contact form submission',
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
        { success: false, error: 'Security verification failed.' },
        { status: 400 }
      );
    }

    const clean = {
      name: sanitizeText(data.name),
      email: sanitizeText(data.email).toLowerCase(),
      phone: sanitizeText(data.phone),
      subject: sanitizeText(data.subject),
      message: sanitizeText(data.message),
    };

    const settings = await getSiteSettings();
    const recipient =
      settings.enquiryRecipientEmail ||
      settings.email ||
      process.env.ADMIN_ENQUIRY_EMAIL ||
      '';

    const tpl = buildContactEmail(clean);
    if (recipient) {
      const sendRes = await sendTransactionalEmail({
        to: recipient,
        subject: tpl.subject,
        html: tpl.html,
        replyTo: clean.email,
      });

      await createEmailLog({
        toEmail: recipient,
        replyTo: clean.email,
        subject: tpl.subject,
        template: 'general-contact',
        payload: { html: tpl.html, sender: clean },
        status: sendRes.ok ? 'sent' : 'failed',
        error: sendRes.error,
        sentAt: sendRes.ok ? new Date().toISOString() : undefined,
      });
    } else {
      await createEmailLog({
        toEmail: 'admin-unconfigured',
        replyTo: clean.email,
        subject: tpl.subject,
        template: 'general-contact',
        payload: { html: tpl.html, sender: clean },
        status: 'pending',
        error: 'No admin recipient email configured in Site Settings or ADMIN_ENQUIRY_EMAIL.',
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Thank you for contacting The Liquid Department. Our team will respond shortly.',
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Unable to send message',
      },
      { status: 500 }
    );
  }
}
