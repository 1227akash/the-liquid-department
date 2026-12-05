'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { contactFormSchema, type ContactFormData } from '@/lib/validations';
import { trackAnalyticsEvent } from '@/components/providers/AnalyticsScripts';

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
      privacyConsent: undefined as unknown as true,
      honeypot: '',
    },
  });

  const onSubmit = async (data: ContactFormData) => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as { success: boolean; error?: string };
      if (!res.ok || !json.success) {
        toast.error(json.error || 'Could not send message.');
        return;
      }
      setSent(true);
      reset();
      trackAnalyticsEvent('contact_enquiry_submitted');
      toast.success('Message sent successfully.');
    } catch {
      toast.error('Network error while sending message.');
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="border border-gold/35 bg-carbon/80 p-8 sm:p-10 text-center">
        <CheckCircle2 className="w-12 h-12 text-gold mx-auto mb-4" />
        <h3 className="heading-sm text-pearl mb-2">Message Received</h3>
        <p className="text-sm text-pearl/75 mb-6">
          Thank you for writing to The Liquid Department. Our team will review your message and get back to you promptly.
        </p>
        <button type="button" onClick={() => setSent(false)} className="btn-secondary">
          <span>Send Another Message</span>
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="border border-gold/25 bg-carbon/70 p-6 sm:p-10 space-y-6"
    >
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...register('honeypot')}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor="contact-name" className="label-luxury">
            Full Name *
          </label>
          <input id="contact-name" type="text" className="input-luxury" {...register('name')} />
          {errors.name && <p className="text-xs text-crimson mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="contact-email" className="label-luxury">
            Email Address *
          </label>
          <input id="contact-email" type="email" className="input-luxury" {...register('email')} />
          {errors.email && <p className="text-xs text-crimson mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="contact-phone" className="label-luxury">
            Phone / WhatsApp *
          </label>
          <input id="contact-phone" type="tel" className="input-luxury" {...register('phone')} />
          {errors.phone && <p className="text-xs text-crimson mt-1">{errors.phone.message}</p>}
        </div>

        <div>
          <label htmlFor="contact-subject" className="label-luxury">
            Subject *
          </label>
          <input
            id="contact-subject"
            type="text"
            className="input-luxury"
            {...register('subject')}
          />
          {errors.subject && (
            <p className="text-xs text-crimson mt-1">{errors.subject.message}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="label-luxury">
          Message *
        </label>
        <textarea
          id="contact-message"
          rows={5}
          className="input-luxury"
          {...register('message')}
        />
        {errors.message && <p className="text-xs text-crimson mt-1">{errors.message.message}</p>}
      </div>

      <div>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 accent-gold"
            {...register('privacyConsent')}
          />
          <span className="text-xs text-pearl/75 leading-relaxed">
            I agree to the{' '}
            <Link href="/privacy-policy" className="text-gold underline">
              Privacy Policy
            </Link>
            . *
          </span>
        </label>
        {errors.privacyConsent && (
          <p className="text-xs text-crimson mt-1">{errors.privacyConsent.message}</p>
        )}
      </div>

      <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
        <span className="flex items-center justify-center gap-2">
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {submitting ? 'Sending...' : 'Send Message'}
        </span>
      </button>
    </form>
  );
}
