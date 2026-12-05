'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Loader2,
  MessageCircle,
  ShieldAlert,
} from 'lucide-react';
import { enquiryFormSchema, type EnquiryFormData } from '@/lib/validations';
import { buildWhatsAppHref } from '@/lib/whatsapp';
import { trackAnalyticsEvent } from '@/components/providers/AnalyticsScripts';
import { LiquidCopyPill } from '@/components/ui/LiquidCopyPill';
import { cn } from '@/lib/utils';
import type { Service } from '@/types';

const STEPS = [
  { id: 1, label: 'Event Details' },
  { id: 2, label: 'Service Requirements' },
  { id: 3, label: 'Customer Details' },
  { id: 4, label: 'Review & Submit' },
];

const BUDGET_RANGES = [
  'Under ₹1,50,000',
  '₹1,50,000 – ₹3,50,000',
  '₹3,50,000 – ₹7,50,000',
  '₹7,50,000 – ₹15,00,000',
  '₹15,00,000+',
  'Custom / To Be Discussed',
];

const DURATIONS = ['2–4 Hours', '4–6 Hours', '6–8 Hours', 'Full Day', 'Multi-Day Event'];

interface BookingWizardProps {
  services: Service[];
  whatsappNumber?: string;
  initialService?: string;
  initialDate?: string;
  initialGuests?: number;
}

export function BookingWizard({
  services,
  whatsappNumber,
  initialService = '',
  initialDate = '',
  initialGuests = 50,
}: BookingWizardProps) {
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submittedValues, setSubmittedValues] = useState<EnquiryFormData | null>(null);
  const [availabilityNote, setAvailabilityNote] = useState<string | null>(null);

  const defaultEventType =
    initialService || services[0]?.name || 'Corporate Events';

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    formState: { errors },
  } = useForm<EnquiryFormData>({
    resolver: zodResolver(enquiryFormSchema),
    defaultValues: {
      eventType: defaultEventType,
      eventDate: initialDate,
      preferredTime: '19:00',
      eventCity: '',
      venueLocation: '',
      guestCount: initialGuests,
      cateringRequirements: '',
      barServiceRequirements: '',
      beveragePreferences: '',
      eventDuration: '4–6 Hours',
      additionalRequirements: '',
      budgetRange: '₹3,50,000 – ₹7,50,000',
      fullName: '',
      companyName: '',
      email: '',
      mobileNumber: '',
      whatsappNumber: '',
      preferredContactMethod: 'whatsapp',
      additionalMessage: '',
      privacyConsent: undefined as unknown as true,
      honeypot: '',
    },
    mode: 'onTouched',
  });

  const values = watch();

  const checkDate = async (date: string) => {
    if (!date) return;
    try {
      const res = await fetch('/api/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date }),
      });
      const json = (await res.json()) as {
        success?: boolean;
        data?: { message: string };
      };
      if (json.success && json.data?.message) {
        setAvailabilityNote(json.data.message);
      }
    } catch {
      // ignore optional inline check failures
    }
  };

  const nextStep = async () => {
    let fields: (keyof EnquiryFormData)[] = [];
    if (step === 1) {
      fields = ['eventType', 'eventDate', 'preferredTime', 'eventCity', 'venueLocation', 'guestCount'];
    } else if (step === 2) {
      fields = ['eventDuration', 'budgetRange'];
    } else if (step === 3) {
      fields = [
        'fullName',
        'email',
        'mobileNumber',
        'preferredContactMethod',
        'privacyConsent',
      ];
    }

    const valid = await trigger(fields);
    if (!valid) {
      toast.error('Please complete the highlighted required fields.');
      return;
    }
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onSubmit = async (data: EnquiryFormData) => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: string;
        data?: { referenceNumber: string };
      };

      if (!res.ok || !json.success || !json.data) {
        toast.error(json.error || 'Could not submit enquiry. Please review your details.');
        return;
      }

      setSubmittedRef(json.data.referenceNumber);
      setSubmittedValues(data);
      trackAnalyticsEvent('booking_enquiry_submitted', {
        event_type: data.eventType,
        guest_count: data.guestCount,
      });
      toast.success('Enquiry received successfully.');
    } catch {
      toast.error('Network error while submitting your enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef && submittedValues) {
    const waHref = buildWhatsAppHref(whatsappNumber, {
      eventType: submittedValues.eventType,
      eventDate: submittedValues.eventDate,
      location: `${submittedValues.venueLocation}, ${submittedValues.eventCity}`,
      guestCount: submittedValues.guestCount,
      requiredServices: [
        submittedValues.barServiceRequirements,
        submittedValues.cateringRequirements,
      ]
        .filter(Boolean)
        .join(' | '),
      budget: submittedValues.budgetRange,
      referenceNumber: submittedRef,
    });

    return (
      <div className="max-w-2xl mx-auto border border-gold/40 bg-carbon/80 p-8 sm:p-12 text-center shadow-glass-gold">
        <CheckCircle2 className="w-14 h-14 text-gold mx-auto mb-5" />
        <p className="caption mb-3">Enquiry Submitted</p>
        <h2 className="heading-md text-pearl mb-4">Thank You, {submittedValues.fullName}</h2>

        <div className="my-6 py-5 px-6 bg-obsidian border border-gold/30 inline-flex flex-col items-center gap-3">
          <p className="text-[11px] uppercase tracking-[0.2em] text-gold/80">
            Enquiry Reference Number
          </p>
          <p className="font-heading text-3xl text-pearl tracking-widest">{submittedRef}</p>
          <LiquidCopyPill value={submittedRef} label="Copy Reference ID" />
        </div>

        <p className="text-sm text-pearl/80 leading-relaxed mb-6">
          A confirmation has been prepared for <strong>{submittedValues.email}</strong>. Our hospitality team will review your requirements for{' '}
          <strong>{submittedValues.eventType}</strong> on <strong>{submittedValues.eventDate}</strong> and reach out via{' '}
          <span className="uppercase text-gold">{submittedValues.preferredContactMethod}</span>.
        </p>

        <div className="p-4 bg-burgundy/40 border-l-2 border-crimson text-left text-xs text-pearl/85 mb-8 flex items-start gap-3">
          <ShieldAlert className="w-4 h-4 text-gold shrink-0 mt-0.5" />
          <span>
            Please note: Submitting an enquiry does not automatically confirm an event booking. Dates and services are finalized only after team review and proposal confirmation.
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAnalyticsEvent('whatsapp_click', { location: 'booking_success' })}
              className="btn-primary"
            >
              <span className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4" /> Continue on WhatsApp
              </span>
            </a>
          )}
          <Link href="/" className="btn-secondary">
            <span>Return to Homepage</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Stepper */}
      <nav aria-label="Enquiry Progress" className="mb-10">
        <ol className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {STEPS.map((item) => {
            const active = step === item.id;
            const completed = step > item.id;
            return (
              <li
                key={item.id}
                className={cn(
                  'p-3.5 border transition-colors',
                  active
                    ? 'border-gold bg-gold/10'
                    : completed
                      ? 'border-gold/40 bg-carbon/60'
                      : 'border-white/10 bg-carbon/30'
                )}
              >
                <span className="text-[10px] uppercase tracking-[0.2em] text-gold block">
                  Step 0{item.id}
                </span>
                <span className="text-sm font-medium text-pearl">{item.label}</span>
              </li>
            );
          })}
        </ol>
      </nav>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="border border-gold/25 bg-carbon/70 backdrop-blur-md p-6 sm:p-10"
      >
        {/* Honeypot anti-spam */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
          {...register('honeypot')}
        />

        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="heading-sm text-pearl mb-1">Step 1 — Event Details</h2>
              <p className="text-sm text-pearl/65">
                Tell us when and where you are celebrating.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="eventType" className="label-luxury">
                  Event Type *
                </label>
                <select id="eventType" className="input-luxury" {...register('eventType')}>
                  {services.map((s) => (
                    <option key={s.id} value={s.name} className="bg-obsidian">
                      {s.name}
                    </option>
                  ))}
                  <option value="Birthday Celebration" className="bg-obsidian">
                    Birthday Celebration
                  </option>
                  <option value="Cocktail Party" className="bg-obsidian">
                    Cocktail Party
                  </option>
                  <option value="Customized Event Experience" className="bg-obsidian">
                    Customized Event Experience
                  </option>
                </select>
                {errors.eventType && (
                  <p className="text-xs text-crimson mt-1.5">{errors.eventType.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="guestCount" className="label-luxury">
                  Estimated Guest Count *
                </label>
                <input
                  id="guestCount"
                  type="number"
                  min={1}
                  max={20000}
                  className="input-luxury"
                  {...register('guestCount')}
                />
                {errors.guestCount && (
                  <p className="text-xs text-crimson mt-1.5">{errors.guestCount.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="eventDate" className="label-luxury">
                  Event Date *
                </label>
                <input
                  id="eventDate"
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  className="input-luxury"
                  {...register('eventDate', {
                    onChange: (e) => checkDate(e.target.value),
                  })}
                />
                {errors.eventDate && (
                  <p className="text-xs text-crimson mt-1.5">{errors.eventDate.message}</p>
                )}
                {availabilityNote && (
                  <p className="text-xs text-champagne mt-2 flex items-start gap-1.5">
                    <CalendarCheck className="w-3.5 h-3.5 text-gold shrink-0 mt-0.5" />
                    <span>{availabilityNote}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="preferredTime" className="label-luxury">
                  Preferred Start Time *
                </label>
                <input
                  id="preferredTime"
                  type="time"
                  className="input-luxury"
                  {...register('preferredTime')}
                />
                {errors.preferredTime && (
                  <p className="text-xs text-crimson mt-1.5">{errors.preferredTime.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="eventCity" className="label-luxury">
                  Event City *
                </label>
                <input
                  id="eventCity"
                  type="text"
                  placeholder="Enter city"
                  className="input-luxury"
                  {...register('eventCity')}
                />
                {errors.eventCity && (
                  <p className="text-xs text-crimson mt-1.5">{errors.eventCity.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="venueLocation" className="label-luxury">
                  Venue or Location *
                </label>
                <input
                  id="venueLocation"
                  type="text"
                  placeholder="Hotel, private estate, residence, or venue name"
                  className="input-luxury"
                  {...register('venueLocation')}
                />
                {errors.venueLocation && (
                  <p className="text-xs text-crimson mt-1.5">{errors.venueLocation.message}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="heading-sm text-pearl mb-1">Step 2 — Service Requirements</h2>
              <p className="text-sm text-pearl/65">
                Share your hospitality, bar, catering, and budget preferences.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="eventDuration" className="label-luxury">
                  Event Duration *
                </label>
                <select id="eventDuration" className="input-luxury" {...register('eventDuration')}>
                  {DURATIONS.map((d) => (
                    <option key={d} value={d} className="bg-obsidian">
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="budgetRange" className="label-luxury">
                  Estimated Budget Range *
                </label>
                <select id="budgetRange" className="input-luxury" {...register('budgetRange')}>
                  {BUDGET_RANGES.map((b) => (
                    <option key={b} value={b} className="bg-obsidian">
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="barServiceRequirements" className="label-luxury">
                Bar Service Requirements
              </label>
              <input
                id="barServiceRequirements"
                type="text"
                placeholder="e.g., Signature cocktail bar, custom obsidian bar facade, zero-proof botanical bar"
                className="input-luxury"
                {...register('barServiceRequirements')}
              />
            </div>

            <div>
              <label htmlFor="cateringRequirements" className="label-luxury">
                Catering Requirements
              </label>
              <input
                id="cateringRequirements"
                type="text"
                placeholder="e.g., Passed hors d'oeuvres, live grazing stations, plated dinner, ODC setup"
                className="input-luxury"
                {...register('cateringRequirements')}
              />
            </div>

            <div>
              <label htmlFor="beveragePreferences" className="label-luxury">
                Beverage Preferences
              </label>
              <input
                id="beveragePreferences"
                type="text"
                placeholder="e.g., Craft cocktails, single malts, sparkling wine, artisanal mocktails"
                className="input-luxury"
                {...register('beveragePreferences')}
              />
            </div>

            <div>
              <label htmlFor="additionalRequirements" className="label-luxury">
                Additional Setup or Theme Notes
              </label>
              <textarea
                id="additionalRequirements"
                rows={3}
                placeholder="Glassware styling, theme colors, indoor/outdoor constraints, or special requests"
                className="input-luxury"
                {...register('additionalRequirements')}
              />
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="heading-sm text-pearl mb-1">Step 3 — Customer Details</h2>
              <p className="text-sm text-pearl/65">
                How should our hospitality concierge reach you?
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="fullName" className="label-luxury">
                  Full Name *
                </label>
                <input id="fullName" type="text" className="input-luxury" {...register('fullName')} />
                {errors.fullName && (
                  <p className="text-xs text-crimson mt-1.5">{errors.fullName.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="companyName" className="label-luxury">
                  Company Name (If Applicable)
                </label>
                <input
                  id="companyName"
                  type="text"
                  className="input-luxury"
                  {...register('companyName')}
                />
              </div>

              <div>
                <label htmlFor="email" className="label-luxury">
                  Email Address *
                </label>
                <input id="email" type="email" className="input-luxury" {...register('email')} />
                {errors.email && (
                  <p className="text-xs text-crimson mt-1.5">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="mobileNumber" className="label-luxury">
                  Mobile Number *
                </label>
                <input
                  id="mobileNumber"
                  type="tel"
                  className="input-luxury"
                  {...register('mobileNumber')}
                />
                {errors.mobileNumber && (
                  <p className="text-xs text-crimson mt-1.5">{errors.mobileNumber.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="whatsappNumber" className="label-luxury">
                  WhatsApp Number
                </label>
                <input
                  id="whatsappNumber"
                  type="tel"
                  placeholder="If different from mobile"
                  className="input-luxury"
                  {...register('whatsappNumber')}
                />
              </div>

              <div>
                <label htmlFor="preferredContactMethod" className="label-luxury">
                  Preferred Contact Method *
                </label>
                <select
                  id="preferredContactMethod"
                  className="input-luxury"
                  {...register('preferredContactMethod')}
                >
                  <option value="whatsapp" className="bg-obsidian">
                    WhatsApp
                  </option>
                  <option value="email" className="bg-obsidian">
                    Email
                  </option>
                  <option value="phone" className="bg-obsidian">
                    Phone Call
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="additionalMessage" className="label-luxury">
                Additional Message
              </label>
              <textarea
                id="additionalMessage"
                rows={3}
                className="input-luxury"
                {...register('additionalMessage')}
              />
            </div>

            <div className="pt-2">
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
                  </Link>{' '}
                  and consent to The Liquid Department using my submitted details to prepare a personalized event proposal. *
                </span>
              </label>
              {errors.privacyConsent && (
                <p className="text-xs text-crimson mt-1.5">{errors.privacyConsent.message}</p>
              )}
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="heading-sm text-pearl mb-1">Step 4 — Review &amp; Submit</h2>
              <p className="text-sm text-pearl/65">
                Please verify your event summary before submitting your enquiry.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-obsidian/80 border border-gold/25 p-6 text-sm">
              <div className="space-y-2.5">
                <p className="caption">Event Overview</p>
                <p>
                  <span className="text-pearl/55">Occasion:</span> {values.eventType}
                </p>
                <p>
                  <span className="text-pearl/55">Date &amp; Time:</span> {values.eventDate} at{' '}
                  {values.preferredTime}
                </p>
                <p>
                  <span className="text-pearl/55">Location:</span> {values.venueLocation},{' '}
                  {values.eventCity}
                </p>
                <p>
                  <span className="text-pearl/55">Guests &amp; Duration:</span> {values.guestCount}{' '}
                  guests ({values.eventDuration})
                </p>
                <p>
                  <span className="text-pearl/55">Budget Range:</span> {values.budgetRange}
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="caption">Contact &amp; Services</p>
                <p>
                  <span className="text-pearl/55">Name:</span> {values.fullName}
                  {values.companyName ? ` (${values.companyName})` : ''}
                </p>
                <p>
                  <span className="text-pearl/55">Email:</span> {values.email}
                </p>
                <p>
                  <span className="text-pearl/55">Mobile:</span> {values.mobileNumber}
                </p>
                <p>
                  <span className="text-pearl/55">Preferred Contact:</span>{' '}
                  <span className="uppercase text-gold">{values.preferredContactMethod}</span>
                </p>
                {values.barServiceRequirements && (
                  <p>
                    <span className="text-pearl/55">Bar:</span> {values.barServiceRequirements}
                  </p>
                )}
                {values.cateringRequirements && (
                  <p>
                    <span className="text-pearl/55">Catering:</span> {values.cateringRequirements}
                  </p>
                )}
              </div>
            </div>

            <div className="p-4 bg-burgundy/35 border-l-2 border-crimson text-xs text-pearl/85">
              Submitting an enquiry generates an official reference number and notifies our team, but{' '}
              <strong>does not automatically confirm an event booking</strong>. Availability and final terms are confirmed via a formal proposal.
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 pt-6 pb-4 border-t border-white/10 flex items-center justify-between gap-4 relative z-20">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="btn-secondary touch-manipulation min-h-[48px] px-6 py-3"
            >
              <span className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" /> Previous
              </span>
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={nextStep}
              className="btn-primary touch-manipulation min-h-[48px] px-8 py-3.5"
            >
              <span className="flex items-center gap-2">
                Continue <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary touch-manipulation min-h-[48px] px-8 py-3.5"
            >
              <span className="flex items-center gap-2">
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? 'Submitting Enquiry...' : 'Submit Event Enquiry'}
              </span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
