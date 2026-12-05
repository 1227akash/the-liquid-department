import { z } from 'zod';

const urlOrLocalPath = z
  .string()
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('/') ||
      val.startsWith('https://') ||
      val.startsWith('http://'),
    { message: 'Must be a valid URL or local path' }
  );

export function sanitizeText(input: string): string {
  return input
    .replace(/[<>]/g, '')
    .replace(/\u0000/g, '')
    .trim();
}

export const enquiryFormSchema = z.object({
  eventType: z.string().min(1, 'Event type is required').max(100),
  eventDate: z
    .string()
    .min(1, 'Event date is required')
    .refine(
      (date) => {
        const selectedDate = new Date(date);
        if (Number.isNaN(selectedDate.getTime())) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return selectedDate >= today;
      },
      { message: 'Event date must be today or in the future' }
    ),
  preferredTime: z.string().min(1, 'Preferred time is required').max(50),
  eventCity: z.string().min(1, 'Event city is required').max(100),
  venueLocation: z.string().min(1, 'Venue or location is required').max(200),
  guestCount: z.coerce
    .number()
    .int()
    .min(1, 'Guest count must be at least 1')
    .max(20000, 'Guest count seems too high'),
  cateringRequirements: z.string().max(1000).optional().default(''),
  barServiceRequirements: z.string().max(1000).optional().default(''),
  beveragePreferences: z.string().max(1000).optional().default(''),
  eventDuration: z.string().min(1, 'Event duration is required').max(80),
  additionalRequirements: z.string().max(1500).optional().default(''),
  budgetRange: z.string().min(1, 'Estimated budget range is required').max(100),
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100),
  companyName: z.string().max(120).optional().default(''),
  email: z.string().email('Invalid email address').max(160),
  mobileNumber: z
    .string()
    .min(8, 'Mobile number must be at least 8 digits')
    .max(20, 'Mobile number is too long'),
  whatsappNumber: z.string().max(20).optional().default(''),
  preferredContactMethod: z.enum(['email', 'whatsapp', 'phone']),
  additionalMessage: z.string().max(2000).optional().default(''),
  privacyConsent: z.literal(true, {
    errorMap: () => ({ message: 'You must agree to the privacy policy' }),
  }),
  turnstileToken: z.string().optional(),
  honeypot: z.string().max(0).optional(),
});

export const contactFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address').max(160),
  phone: z.string().min(8, 'Phone number must be at least 8 digits').max(20),
  subject: z.string().min(3, 'Subject must be at least 3 characters').max(200),
  message: z.string().min(10, 'Message must be at least 10 characters').max(3000),
  privacyConsent: z.literal(true, {
    errorMap: () => ({ message: 'You must agree to the privacy policy' }),
  }),
  turnstileToken: z.string().optional(),
  honeypot: z.string().max(0).optional(),
});

export const availabilityCheckSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  eventType: z.string().max(100).optional(),
  guestCount: z.coerce.number().int().min(1).max(20000).optional(),
});

export const adminLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const enquiryUpdateSchema = z.object({
  status: z
    .enum([
      'new',
      'contacted',
      'quotation-sent',
      'negotiation',
      'confirmed',
      'completed',
      'cancelled',
    ])
    .optional(),
  quotationAmount: z.coerce.number().min(0).max(100000000).nullable().optional(),
  internalNotes: z.string().max(5000).optional(),
  isArchived: z.boolean().optional(),
});

export const serviceSchema = z.object({
  name: z.string().min(2).max(100),
  slug: z
    .string()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  description: z.string().min(10).max(5000),
  shortDescription: z.string().min(10).max(500),
  icon: z.string().max(50).default('sparkles'),
  image: urlOrLocalPath.optional().default(''),
  gallery: z.array(urlOrLocalPath).optional().default([]),
  features: z.array(z.string().max(200)).optional().default([]),
  idealGuestMin: z.coerce.number().int().min(1).max(10000).optional(),
  idealGuestMax: z.coerce.number().int().min(1).max(50000).optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const eventSchema = z.object({
  title: z.string().min(2).max(200),
  slug: z
    .string()
    .min(2)
    .max(200)
    .regex(/^[a-z0-9-]+$/),
  description: z.string().min(10).max(10000),
  category: z.enum([
    'weddings',
    'corporate',
    'house-parties',
    'outdoor-catering',
    'bar-experiences',
    'behind-scenes',
  ]),
  images: z.array(urlOrLocalPath).optional().default([]),
  videos: z.array(urlOrLocalPath).optional().default([]),
  location: z.string().min(1).max(200),
  date: z.string().optional().default(''),
  guestCount: z.coerce.number().int().min(0).max(50000).default(0),
  services: z.array(z.string()).optional().default([]),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const testimonialSchema = z.object({
  clientName: z.string().min(2).max(100),
  clientRole: z.string().max(100).optional().default(''),
  companyName: z.string().max(100).optional().default(''),
  content: z.string().min(10).max(3000),
  rating: z.coerce.number().int().min(1).max(5),
  eventType: z.string().min(1).max(100),
  image: urlOrLocalPath.optional().default(''),
  isVerified: z.boolean().default(false),
  isPublished: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const mediaAssetSchema = z.object({
  type: z.enum(['image', 'video']),
  url: urlOrLocalPath.refine((v) => v.length > 0, 'Media URL is required'),
  thumbnail: urlOrLocalPath.optional().default(''),
  alt: z.string().min(2).max(250),
  category: z.enum([
    'all',
    'weddings',
    'corporate',
    'house-parties',
    'outdoor-catering',
    'bar-experiences',
    'behind-scenes',
  ]),
  tags: z.array(z.string().max(50)).optional().default([]),
  isFeatured: z.boolean().default(false),
  isInstagramFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const siteSettingsSchema = z.object({
  siteName: z.string().min(1).max(100),
  siteTagline: z.string().max(200).optional().default(''),
  logoUrl: urlOrLocalPath.optional().default(''),
  faviconUrl: urlOrLocalPath.optional().default(''),
  heroVideoUrl: urlOrLocalPath.optional().default(''),
  heroPosterUrl: urlOrLocalPath.optional().default(''),
  whatsappNumber: z.string().max(20).optional().default(''),
  email: z.string().email().or(z.literal('')).optional().default(''),
  phone: z.string().max(20).optional().default(''),
  address: z.string().max(500).optional().default(''),
  serviceCities: z.array(z.string().max(100)).optional().default([]),
  instagramUrl: urlOrLocalPath.optional().default('https://www.instagram.com/theliquiddepartment/'),
  facebookUrl: urlOrLocalPath.optional().default(''),
  twitterUrl: urlOrLocalPath.optional().default(''),
  linkedinUrl: urlOrLocalPath.optional().default(''),
  introHeading: z.string().max(200).optional().default(''),
  introBody: z.string().max(2000).optional().default(''),
  enquiryRecipientEmail: z.string().email().or(z.literal('')).optional().default(''),
  metaTitle: z.string().max(120).optional().default(''),
  metaDescription: z.string().max(300).optional().default(''),
  ogImage: urlOrLocalPath.optional().default(''),
  maintenanceMode: z.boolean().default(false),
});

export const blockedDateSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  reason: z.string().min(1, 'Reason is required').max(500),
  isRecurring: z.boolean().default(false),
});

export type EnquiryFormData = z.infer<typeof enquiryFormSchema>;
export type ContactFormData = z.infer<typeof contactFormSchema>;
export type AdminLoginData = z.infer<typeof adminLoginSchema>;
export type ServiceFormData = z.infer<typeof serviceSchema>;
export type EventFormData = z.infer<typeof eventSchema>;
export type TestimonialFormData = z.infer<typeof testimonialSchema>;
export type MediaAssetFormData = z.infer<typeof mediaAssetSchema>;
export type SiteSettingsFormData = z.infer<typeof siteSettingsSchema>;
export type BlockedDateFormData = z.infer<typeof blockedDateSchema>;
