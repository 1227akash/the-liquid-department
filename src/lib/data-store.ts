import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { createAdminClient, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import type {
  ActivityLog,
  BlockedDate,
  BookingMetrics,
  EmailLog,
  Enquiry,
  EnquiryStatus,
  EventItem,
  MediaAsset,
  Service,
  SiteSettings,
  Testimonial,
} from '@/types';

const LOCAL_DB_PATH = process.env.VERCEL
  ? path.join(os.tmpdir(), 'tld-local-db.json')
  : path.join(process.cwd(), '.data', 'local-db.json');

let memoryDbFallback: LocalDbSchema | null = null;

interface LocalDbSchema {
  services: Service[];
  events: EventItem[];
  enquiries: Enquiry[];
  mediaAssets: MediaAsset[];
  testimonials: Testimonial[];
  blockedDates: BlockedDate[];
  siteSettings: SiteSettings;
  emailLogs: EmailLog[];
  activityLogs: ActivityLog[];
}

const NOW = '2026-12-04T00:00:00.000Z';

const DEFAULT_SERVICES: Service[] = [
  {
    id: 'svc-corporate-events',
    name: 'Corporate Events',
    slug: 'corporate-events',
    shortDescription:
      'Bespoke hospitality, executive cocktail receptions, product launches, and curated catering crafted with poise and precision.',
    description:
      'Designed for executive summits, brand launches, gala dinners, and milestone corporate gatherings. The Liquid Department delivers refined service protocols, bespoke signature drinks, and cohesive culinary presentation aligned with your brand identity.',
    icon: 'briefcase',
    image: '',
    gallery: [],
    features: [
      'Bespoke brand-aligned beverage & menu curation',
      'Uniformed, hospitality-trained service and bar staff',
      'Seamless multi-station setup for large corporate venues',
      'Non-alcoholic craft infusions & zero-proof signature bars',
    ],
    idealGuestMin: 30,
    idealGuestMax: 1500,
    isActive: true,
    sortOrder: 1,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'svc-house-parties',
    name: 'House Parties',
    slug: 'house-parties',
    shortDescription:
      'Intimate luxury bartending, private chef pairings, and effortless hosting transformed inside your residence.',
    description:
      'Elevate private gatherings and residential soirées with a tailored pop-up bar, artisanal mixers, crystal glassware, and discreet white-glove hospitality that lets you host effortlessly in your own space.',
    icon: 'home',
    image: '',
    gallery: [],
    features: [
      'Compact bespoke mobile bar setup tailored to home spaces',
      'Curated cocktail & mocktail tasting menus',
      'Crystal glassware, artisanal ice, and fresh garnishes',
      'Complete pre-event setup and spotless post-event wrap-up',
    ],
    idealGuestMin: 15,
    idealGuestMax: 150,
    isActive: true,
    sortOrder: 2,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'svc-destination-weddings',
    name: 'Destination Weddings',
    slug: 'destination-weddings',
    shortDescription:
      'Multi-day wedding hospitality, sangeet bars, welcome sundowners, and celebratory culinary experiences.',
    description:
      'From intimate welcome sundowners and energetic sangeet nights to black-tie wedding receptions, our team designs cohesive beverage and catering experiences across every chapter of your celebration.',
    icon: 'sparkles',
    image: '',
    gallery: [],
    features: [
      'Themed bar concepts for Mehndi, Sangeet, Cocktail & Reception',
      'Custom couple signature cocktails & monogrammed styling',
      'Experienced travel-ready hospitality & logistics crew',
      'Coordinated service pacing for large multi-day itineraries',
    ],
    idealGuestMin: 80,
    idealGuestMax: 2500,
    isActive: true,
    sortOrder: 3,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'svc-outdoor-catering',
    name: 'Outdoor Catering (ODC)',
    slug: 'outdoor-catering',
    shortDescription:
      'Full-scale outdoor catering and mobile hospitality infrastructure engineered for estates, lawns, and open-air venues.',
    description:
      'Whether hosting on manicured estate lawns, private farmhouses, or architectural courtyards, our Outdoor Catering (ODC) operations combine disciplined back-of-house logistics with refined front-of-house presentation.',
    icon: 'tent',
    image: '',
    gallery: [],
    features: [
      'Self-sufficient outdoor bar & catering station infrastructure',
      'Weather-conscious setup & ambient architectural bar lighting',
      'High-volume precision service without sacrificing elegance',
      'End-to-end equipment, glassware, and service management',
    ],
    idealGuestMin: 50,
    idealGuestMax: 3000,
    isActive: true,
    sortOrder: 4,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'svc-private-celebrations',
    name: 'Private Celebrations',
    slug: 'private-celebrations',
    shortDescription:
      'Milestones, birthdays, anniversaries, and curated private dining crafted around your personal style.',
    description:
      'Celebrate milestone birthdays, anniversaries, and intimate family achievements with customized hospitality menus, artisanal beverage pairings, and attentive personal service designed around your guest list.',
    icon: 'gift',
    image: '',
    gallery: [],
    features: [
      'Personalized menu & theme styling for milestone occasions',
      'Interactive craft cocktail & zero-proof tasting experiences',
      'Dedicated event lead for stress-free celebration pacing',
      'Flexible formats for intimate lounges or private venues',
    ],
    idealGuestMin: 20,
    idealGuestMax: 400,
    isActive: true,
    sortOrder: 5,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'svc-premium-bar-experiences',
    name: 'Premium Bar Experiences',
    slug: 'premium-bar-experiences',
    shortDescription:
      'Theatrical mixology, architectural bar counters, artisanal ice programs, and master bartenders.',
    description:
      'Our signature bar experiences bring editorial elegance to every pour—featuring custom-built obsidian and gold bar facades, house-made infusions, clear carved ice, and precision mixology tailored to discerning guests.',
    icon: 'wine',
    image: '',
    gallery: [],
    features: [
      'Architectural luxury bar counters & atmospheric lighting',
      'House-crafted syrups, shrubs, foams, and botanical infusions',
      'Hand-carved crystal-clear ice & theatrical finishing touches',
      'Zero-proof craft botanical cocktails alongside classic pours',
    ],
    idealGuestMin: 25,
    idealGuestMax: 2000,
    isActive: true,
    sortOrder: 6,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 'default-settings',
  siteName: 'The Liquid Department',
  siteTagline: 'Feel Premium Experience With Our Service.',
  logoUrl: '',
  faviconUrl: '',
  heroVideoUrl: process.env.VERCEL ? '/brand/showcase-bar-1.mp4' : '/api/brand-video/bar-reel-1',
  heroPosterUrl: '/brand/liquid-dept-poster.jpg',
  whatsappNumber: '+91 7610183632',
  email: 'tanmayroy668@gmail.com',
  phone: '+91 7610183632',
  address: '',
  serviceCities: [],
  instagramUrl: 'https://www.instagram.com/theliquiddepartment/',
  facebookUrl: '',
  twitterUrl: '',
  linkedinUrl: '',
  introHeading: 'Cocktails. Spirits. People. Stories.',
  introBody:
    'The Liquid Department delivers premium bar catering services and bespoke event hospitality. From curated craft cocktails and luxury bar setups to attentive hospitality teams, we bring an unforgettable experience to every celebration — bookings open for 2026–2027.',
  enquiryRecipientEmail: process.env.ADMIN_ENQUIRY_EMAIL || 'tanmayroy668@gmail.com',
  metaTitle: 'The Liquid Department | Premium Bar Catering & Luxury Event Experiences',
  metaDescription:
    'Premium Experience. Professional Service. Unforgettable Events. Bespoke bar catering, corporate events, destination weddings, house parties, and outdoor catering. Bookings open for 2026–2027.',
  ogImage: '',
  maintenanceMode: false,
  createdAt: NOW,
  updatedAt: NOW,
};

const DEFAULT_EVENTS: EventItem[] = [
  {
    id: 'evt-signature-bar-reel',
    title: 'Signature Luxury Bar Experience',
    slug: 'signature-luxury-bar-experience',
    description:
      'Live bartending choreography, handcrafted infusions, and ambient hospitality curated by The Liquid Department.',
    category: 'bar-experiences',
    images: ['/brand/liquid-dept-poster.jpg'],
    videos: ['/brand/showcase-bar-1.mp4'],
    location: 'Private Venue',
    date: '',
    guestCount: 0,
    services: ['Premium Bar Experiences'],
    isFeatured: true,
    isPublished: true,
    sortOrder: 1,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'evt-crimson-celebration-bar',
    title: 'Crimson & Gold Private Celebration Bar',
    slug: 'crimson-gold-private-celebration-bar',
    description:
      'Bespoke themed bar architecture, custom cocktail menus, and illuminated bottle presentation for private celebrations.',
    category: 'house-parties',
    images: ['/brand/crimson-bar-setup.jpg'],
    videos: ['/brand/showcase-bar-2.mp4'],
    location: 'Private Celebration',
    date: '',
    guestCount: 0,
    services: ['Private Celebrations', 'House Parties'],
    isFeatured: true,
    isPublished: true,
    sortOrder: 2,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

const EXTRA_REELS: Array<{
  slug: string;
  alt: string;
  category: MediaAsset['category'];
  thumb: string;
  ig?: boolean;
}> = [
  { slug: 'reel-4188', alt: 'Signature Bar Setup & Pour', category: 'bar-experiences', thumb: '/brand/liquid-dept-poster.jpg', ig: true },
  { slug: 'reel-4194', alt: 'Craft Cocktail Mixing', category: 'bar-experiences', thumb: '/brand/crimson-bar-setup.jpg' },
  { slug: 'reel-4195', alt: 'Private Celebration Cheers', category: 'house-parties', thumb: '/brand/bachelor-shot-list.jpg', ig: true },
  { slug: 'reel-4205', alt: 'Wedding Bar Night Highlight', category: 'weddings', thumb: '/brand/liquid-dept-poster.jpg' },
  { slug: 'reel-4206', alt: 'Corporate Cocktail Reception', category: 'corporate', thumb: '/brand/crimson-bar-setup.jpg' },
  { slug: 'reel-4369', alt: 'Grand Outdoor Bar Showcase', category: 'outdoor-catering', thumb: '/brand/liquid-dept-poster.jpg', ig: true },
  { slug: 'reel-4207', alt: 'Artisanal Garnish & Pour', category: 'behind-scenes', thumb: '/brand/bachelor-shot-list.jpg' },
  { slug: 'reel-4210', alt: 'House Party Mixology', category: 'house-parties', thumb: '/brand/crimson-bar-setup.jpg' },
  { slug: 'reel-4208', alt: 'Quick Shot Service', category: 'bar-experiences', thumb: '/brand/bachelor-shot-list.jpg' },
  { slug: 'reel-4372', alt: 'Luxury Celebration Evening', category: 'weddings', thumb: '/brand/crimson-bar-setup.jpg', ig: true },
  { slug: 'reel-4211', alt: 'Behind the Bar Craft', category: 'behind-scenes', thumb: '/brand/liquid-dept-poster.jpg' },
  { slug: 'reel-4213', alt: 'Cocktail Presentation', category: 'bar-experiences', thumb: '/brand/crimson-bar-setup.jpg' },
  { slug: 'reel-4212', alt: 'Evening Soiree Service', category: 'corporate', thumb: '/brand/liquid-dept-poster.jpg' },
  { slug: 'reel-4214', alt: 'Signature Spirit Pour', category: 'bar-experiences', thumb: '/brand/bachelor-shot-list.jpg' },
  { slug: 'reel-4368', alt: 'Outdoor Estate Hospitality', category: 'outdoor-catering', thumb: '/brand/crimson-bar-setup.jpg' },
  { slug: 'reel-4371', alt: 'Wedding Sangeet Bar Vibe', category: 'weddings', thumb: '/brand/liquid-dept-poster.jpg' },
  { slug: 'reel-4323', alt: 'Private Lounge Bar', category: 'house-parties', thumb: '/brand/bachelor-shot-list.jpg' },
  { slug: 'reel-4370', alt: 'Full-Scale Event Bar Setup', category: 'outdoor-catering', thumb: '/brand/crimson-bar-setup.jpg' },
];

const DEFAULT_MEDIA_ASSETS: MediaAsset[] = [
  {
    id: 'media-poster-official',
    type: 'image',
    url: '/brand/liquid-dept-poster.jpg',
    alt: 'The Liquid Department — Premium Bar Catering Services',
    category: 'bar-experiences',
    tags: ['bar', 'branding', 'cocktails'],
    isFeatured: true,
    isInstagramFeatured: true,
    isPublished: true,
    sortOrder: 1,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'media-crimson-bar-setup',
    type: 'image',
    url: '/brand/crimson-bar-setup.jpg',
    alt: 'Themed Crimson & Floral Luxury Bar Setup',
    category: 'house-parties',
    tags: ['private-events', 'bar-setup', 'cocktails'],
    isFeatured: true,
    isInstagramFeatured: true,
    isPublished: true,
    sortOrder: 2,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'media-bachelor-shot-list',
    type: 'image',
    url: '/brand/bachelor-shot-list.jpg',
    alt: 'Custom Cocktail & Shot Menu Styling',
    category: 'behind-scenes',
    tags: ['menu', 'bachelor', 'custom-bar'],
    isFeatured: true,
    isInstagramFeatured: true,
    isPublished: true,
    sortOrder: 3,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'media-reel-1',
    type: 'video',
    url: '/brand/showcase-bar-1.mp4',
    thumbnail: '/brand/liquid-dept-poster.jpg',
    alt: 'The Liquid Department — Live Bar & Cocktail Pour Reel',
    category: 'bar-experiences',
    tags: ['reel', 'mixology', 'events'],
    isFeatured: true,
    isInstagramFeatured: true,
    isPublished: true,
    sortOrder: 4,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'media-reel-2',
    type: 'video',
    url: '/brand/showcase-bar-2.mp4',
    thumbnail: '/brand/crimson-bar-setup.jpg',
    alt: 'The Liquid Department — Event Hospitality Showcase Reel',
    category: 'weddings',
    tags: ['reel', 'celebrations', 'hospitality'],
    isFeatured: true,
    isInstagramFeatured: true,
    isPublished: true,
    sortOrder: 5,
    createdAt: NOW,
    updatedAt: NOW,
  },
  ...(process.env.VERCEL
    ? []
    : EXTRA_REELS.map((r, idx) => ({
        id: `media-${r.slug}`,
        type: 'video' as const,
        url: `/api/brand-video/${r.slug}`,
        thumbnail: '',
        alt: r.alt,
        category: r.category,
        tags: ['reel', 'events'],
        isFeatured: idx < 4,
        isInstagramFeatured: Boolean(r.ig),
        isPublished: true,
        sortOrder: 6 + idx,
        createdAt: NOW,
        updatedAt: NOW,
      }))),
];

const DEFAULT_LOCAL_DB: LocalDbSchema = {
  services: DEFAULT_SERVICES,
  events: DEFAULT_EVENTS,
  enquiries: [],
  mediaAssets: DEFAULT_MEDIA_ASSETS,
  testimonials: [],
  blockedDates: [],
  siteSettings: DEFAULT_SITE_SETTINGS,
  emailLogs: [],
  activityLogs: [],
};

async function readLocalDb(): Promise<LocalDbSchema> {
  if (memoryDbFallback) return memoryDbFallback;
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalDbSchema>;
    const hydrated: LocalDbSchema = {
      services: parsed.services?.length ? parsed.services : DEFAULT_SERVICES,
      events: parsed.events?.length ? parsed.events : DEFAULT_EVENTS,
      enquiries: parsed.enquiries ?? [],
      mediaAssets: parsed.mediaAssets?.length ? parsed.mediaAssets : DEFAULT_MEDIA_ASSETS,
      testimonials: parsed.testimonials ?? [],
      blockedDates: parsed.blockedDates ?? [],
      siteSettings: parsed.siteSettings
        ? {
            ...DEFAULT_SITE_SETTINGS,
            ...parsed.siteSettings,
            whatsappNumber: parsed.siteSettings.whatsappNumber || DEFAULT_SITE_SETTINGS.whatsappNumber,
            email: parsed.siteSettings.email || DEFAULT_SITE_SETTINGS.email,
            phone: parsed.siteSettings.phone || DEFAULT_SITE_SETTINGS.phone,
            enquiryRecipientEmail:
              parsed.siteSettings.enquiryRecipientEmail ||
              DEFAULT_SITE_SETTINGS.enquiryRecipientEmail,
            instagramUrl: parsed.siteSettings.instagramUrl || DEFAULT_SITE_SETTINGS.instagramUrl,
            heroVideoUrl: parsed.siteSettings.heroVideoUrl || DEFAULT_SITE_SETTINGS.heroVideoUrl,
            heroPosterUrl: parsed.siteSettings.heroPosterUrl || DEFAULT_SITE_SETTINGS.heroPosterUrl,
          }
        : DEFAULT_SITE_SETTINGS,
      emailLogs: parsed.emailLogs ?? [],
      activityLogs: parsed.activityLogs ?? [],
    };
    memoryDbFallback = hydrated;
    return hydrated;
  } catch {
    const fresh = structuredClone(DEFAULT_LOCAL_DB);
    await writeLocalDb(fresh);
    return fresh;
  }
}

async function writeLocalDb(db: LocalDbSchema): Promise<void> {
  memoryDbFallback = db;
  try {
    await fs.mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true });
    await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(db, null, 2), 'utf8');
  } catch {
    // On read-only serverless filesystems, keep state in memoryDbFallback without crashing
  }
}

function mapServiceRow(r: Record<string, unknown>): Service {
  return {
    id: String(r.id),
    name: String(r.name),
    slug: String(r.slug),
    description: String(r.description),
    shortDescription: String(r.short_description ?? ''),
    icon: String(r.icon ?? 'sparkles'),
    image: String(r.image ?? ''),
    gallery: Array.isArray(r.gallery) ? (r.gallery as string[]) : [],
    features: Array.isArray(r.features) ? (r.features as string[]) : [],
    idealGuestMin: typeof r.ideal_guest_min === 'number' ? r.ideal_guest_min : undefined,
    idealGuestMax: typeof r.ideal_guest_max === 'number' ? r.ideal_guest_max : undefined,
    isActive: Boolean(r.is_active),
    sortOrder: Number(r.sort_order ?? 0),
    createdAt: String(r.created_at ?? NOW),
    updatedAt: String(r.updated_at ?? NOW),
  };
}

function mapEventRow(r: Record<string, unknown>): EventItem {
  return {
    id: String(r.id),
    title: String(r.title),
    slug: String(r.slug),
    description: String(r.description),
    category: r.category as EventItem['category'],
    images: Array.isArray(r.images) ? (r.images as string[]) : [],
    videos: Array.isArray(r.videos) ? (r.videos as string[]) : [],
    location: String(r.location ?? ''),
    date: String(r.date ?? ''),
    guestCount: Number(r.guest_count ?? 0),
    services: Array.isArray(r.services) ? (r.services as string[]) : [],
    isFeatured: Boolean(r.is_featured),
    isPublished: Boolean(r.is_published),
    sortOrder: Number(r.sort_order ?? 0),
    createdAt: String(r.created_at ?? NOW),
    updatedAt: String(r.updated_at ?? NOW),
  };
}

function mapEnquiryRow(r: Record<string, unknown>): Enquiry {
  return {
    id: String(r.id),
    referenceNumber: String(r.reference_number),
    customerId: r.customer_id ? String(r.customer_id) : undefined,
    eventType: String(r.event_type),
    eventDate: String(r.event_date),
    preferredTime: String(r.preferred_time),
    eventCity: String(r.event_city),
    venueLocation: String(r.venue_location),
    guestCount: Number(r.guest_count),
    cateringRequirements: String(r.catering_requirements ?? ''),
    barServiceRequirements: String(r.bar_service_requirements ?? ''),
    beveragePreferences: String(r.beverage_preferences ?? ''),
    eventDuration: String(r.event_duration),
    additionalRequirements: String(r.additional_requirements ?? ''),
    budgetRange: String(r.budget_range),
    fullName: String(r.full_name),
    companyName: r.company_name ? String(r.company_name) : undefined,
    email: String(r.email),
    mobileNumber: String(r.mobile_number),
    whatsappNumber: String(r.whatsapp_number ?? ''),
    preferredContactMethod: (r.preferred_contact_method as Enquiry['preferredContactMethod']) || 'whatsapp',
    additionalMessage: String(r.additional_message ?? ''),
    privacyConsent: Boolean(r.privacy_consent),
    status: (r.status as EnquiryStatus) || 'new',
    assignedTo: r.assigned_to ? String(r.assigned_to) : undefined,
    quotationAmount: r.quotation_amount != null ? Number(r.quotation_amount) : undefined,
    internalNotes: r.internal_notes ? String(r.internal_notes) : '',
    isArchived: Boolean(r.is_archived),
    createdAt: String(r.created_at ?? NOW),
    updatedAt: String(r.updated_at ?? NOW),
  };
}

function mapMediaRow(r: Record<string, unknown>): MediaAsset {
  return {
    id: String(r.id),
    type: (r.type as MediaAsset['type']) || 'image',
    url: String(r.url),
    thumbnail: r.thumbnail ? String(r.thumbnail) : '',
    alt: String(r.alt ?? ''),
    category: (r.category as MediaAsset['category']) || 'all',
    tags: Array.isArray(r.tags) ? (r.tags as string[]) : [],
    isFeatured: Boolean(r.is_featured),
    isInstagramFeatured: Boolean(r.is_instagram_featured),
    isPublished: Boolean(r.is_published),
    sortOrder: Number(r.sort_order ?? 0),
    createdAt: String(r.created_at ?? NOW),
    updatedAt: String(r.updated_at ?? NOW),
  };
}

function mapTestimonialRow(r: Record<string, unknown>): Testimonial {
  return {
    id: String(r.id),
    clientName: String(r.client_name),
    clientRole: r.client_role ? String(r.client_role) : undefined,
    companyName: r.company_name ? String(r.company_name) : undefined,
    content: String(r.content),
    rating: Number(r.rating ?? 5),
    eventType: String(r.event_type),
    image: r.image ? String(r.image) : undefined,
    isVerified: Boolean(r.is_verified),
    isPublished: Boolean(r.is_published),
    sortOrder: Number(r.sort_order ?? 0),
    createdAt: String(r.created_at ?? NOW),
    updatedAt: String(r.updated_at ?? NOW),
  };
}

function mapSettingsRow(r: Record<string, unknown>): SiteSettings {
  return {
    id: String(r.id),
    siteName: String(r.site_name ?? 'The Liquid Department'),
    siteTagline: String(r.site_tagline ?? 'Crafting Experiences. Pouring Perfection.'),
    logoUrl: String(r.logo_url ?? ''),
    faviconUrl: String(r.favicon_url ?? ''),
    heroVideoUrl: String(r.hero_video_url ?? ''),
    heroPosterUrl: String(r.hero_poster_url ?? ''),
    whatsappNumber: String(r.whatsapp_number ?? ''),
    email: String(r.email ?? ''),
    phone: String(r.phone ?? ''),
    address: String(r.address ?? ''),
    serviceCities: Array.isArray(r.service_cities) ? (r.service_cities as string[]) : [],
    instagramUrl: String(r.instagram_url ?? 'https://www.instagram.com/theliquiddepartment/'),
    facebookUrl: String(r.facebook_url ?? ''),
    twitterUrl: String(r.twitter_url ?? ''),
    linkedinUrl: String(r.linkedin_url ?? ''),
    introHeading: String(r.intro_heading ?? DEFAULT_SITE_SETTINGS.introHeading),
    introBody: String(r.intro_body ?? DEFAULT_SITE_SETTINGS.introBody),
    enquiryRecipientEmail: String(r.enquiry_recipient_email ?? ''),
    metaTitle: String(r.meta_title ?? DEFAULT_SITE_SETTINGS.metaTitle),
    metaDescription: String(r.meta_description ?? DEFAULT_SITE_SETTINGS.metaDescription),
    ogImage: String(r.og_image ?? ''),
    maintenanceMode: Boolean(r.maintenance_mode),
    createdAt: String(r.created_at ?? NOW),
    updatedAt: String(r.updated_at ?? NOW),
  };
}

// ============================================================
// PUBLIC & ADMIN DATA OPERATIONS
// ============================================================

export async function getSiteSettings(): Promise<SiteSettings> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { data } = await supabase.from('site_settings').select('*').limit(1).maybeSingle();
    if (data) return mapSettingsRow(data);
  }
  const db = await readLocalDb();
  return db.siteSettings;
}

export async function updateSiteSettings(
  updates: Partial<SiteSettings>
): Promise<SiteSettings> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const existing = await getSiteSettings();
    const payload = {
      site_name: updates.siteName ?? existing.siteName,
      site_tagline: updates.siteTagline ?? existing.siteTagline,
      logo_url: updates.logoUrl ?? existing.logoUrl,
      favicon_url: updates.faviconUrl ?? existing.faviconUrl,
      hero_video_url: updates.heroVideoUrl ?? existing.heroVideoUrl,
      hero_poster_url: updates.heroPosterUrl ?? existing.heroPosterUrl,
      whatsapp_number: updates.whatsappNumber ?? existing.whatsappNumber,
      email: updates.email ?? existing.email,
      phone: updates.phone ?? existing.phone,
      address: updates.address ?? existing.address,
      service_cities: updates.serviceCities ?? existing.serviceCities,
      instagram_url: updates.instagramUrl ?? existing.instagramUrl,
      facebook_url: updates.facebookUrl ?? existing.facebookUrl,
      twitter_url: updates.twitterUrl ?? existing.twitterUrl,
      linkedin_url: updates.linkedinUrl ?? existing.linkedinUrl,
      intro_heading: updates.introHeading ?? existing.introHeading,
      intro_body: updates.introBody ?? existing.introBody,
      enquiry_recipient_email: updates.enquiryRecipientEmail ?? existing.enquiryRecipientEmail,
      meta_title: updates.metaTitle ?? existing.metaTitle,
      meta_description: updates.metaDescription ?? existing.metaDescription,
      og_image: updates.ogImage ?? existing.ogImage,
      maintenance_mode: updates.maintenanceMode ?? existing.maintenanceMode,
    };

    const { data, error } = await supabase
      .from('site_settings')
      .update(payload)
      .eq('id', existing.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapSettingsRow(data);
  }

  const db = await readLocalDb();
  db.siteSettings = {
    ...db.siteSettings,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  await writeLocalDb(db);
  return db.siteSettings;
}

export async function getServices(includeInactive = false): Promise<Service[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    let q = supabase.from('services').select('*').order('sort_order', { ascending: true });
    if (!includeInactive) q = q.eq('is_active', true);
    const { data } = await q;
    if (data && data.length > 0) return data.map(mapServiceRow);
    // Fallback to defaults if services table hasn't been seeded yet
    return includeInactive ? DEFAULT_SERVICES : DEFAULT_SERVICES.filter((s) => s.isActive);
  }
  const db = await readLocalDb();
  const list = includeInactive ? db.services : db.services.filter((s) => s.isActive);
  return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  const services = await getServices(false);
  return services.find((s) => s.slug === slug) ?? null;
}

export async function upsertService(
  input: Omit<Service, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<Service> {
  const now = new Date().toISOString();
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const payload = {
      ...(input.id ? { id: input.id } : {}),
      name: input.name,
      slug: input.slug,
      description: input.description,
      short_description: input.shortDescription,
      icon: input.icon,
      image: input.image,
      gallery: input.gallery,
      features: input.features,
      ideal_guest_min: input.idealGuestMin ?? 20,
      ideal_guest_max: input.idealGuestMax ?? 1000,
      is_active: input.isActive,
      sort_order: input.sortOrder,
    };
    const { data, error } = await supabase
      .from('services')
      .upsert(payload)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapServiceRow(data);
  }

  const db = await readLocalDb();
  const idx = input.id ? db.services.findIndex((s) => s.id === input.id) : -1;
  if (idx >= 0) {
    db.services[idx] = { ...db.services[idx], ...input, updatedAt: now };
    await writeLocalDb(db);
    return db.services[idx];
  }
  const created: Service = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
  db.services.push(created);
  await writeLocalDb(db);
  return created;
}

export async function getPublishedEvents(): Promise<EventItem[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from('events')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true });
    return (data ?? []).map(mapEventRow);
  }
  const db = await readLocalDb();
  return db.events.filter((e) => e.isPublished).sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getAllEvents(): Promise<EventItem[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { data } = await supabase.from('events').select('*').order('sort_order', { ascending: true });
    return (data ?? []).map(mapEventRow);
  }
  const db = await readLocalDb();
  return [...db.events].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function upsertEvent(
  input: Omit<EventItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<EventItem> {
  const now = new Date().toISOString();
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('events')
      .upsert({
        ...(input.id ? { id: input.id } : {}),
        title: input.title,
        slug: input.slug,
        description: input.description,
        category: input.category,
        images: input.images,
        videos: input.videos,
        location: input.location,
        date: input.date || null,
        guest_count: input.guestCount,
        services: input.services,
        is_featured: input.isFeatured,
        is_published: input.isPublished,
        sort_order: input.sortOrder,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapEventRow(data);
  }

  const db = await readLocalDb();
  const idx = input.id ? db.events.findIndex((e) => e.id === input.id) : -1;
  if (idx >= 0) {
    db.events[idx] = { ...db.events[idx], ...input, updatedAt: now };
    await writeLocalDb(db);
    return db.events[idx];
  }
  const created: EventItem = { ...input, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
  db.events.push(created);
  await writeLocalDb(db);
  return created;
}

export async function getPublishedMedia(includeAll = false): Promise<MediaAsset[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    let q = supabase.from('media_assets').select('*').order('sort_order', { ascending: true });
    if (!includeAll) q = q.eq('is_published', true);
    const { data } = await q;
    return (data ?? []).map(mapMediaRow);
  }
  const db = await readLocalDb();
  const list = includeAll ? db.mediaAssets : db.mediaAssets.filter((m) => m.isPublished);
  return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function createMediaAsset(
  input: Omit<MediaAsset, 'id' | 'createdAt' | 'updatedAt'>
): Promise<MediaAsset> {
  const now = new Date().toISOString();
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('media_assets')
      .insert({
        type: input.type,
        url: input.url,
        thumbnail: input.thumbnail ?? '',
        alt: input.alt,
        category: input.category,
        tags: input.tags,
        is_featured: input.isFeatured,
        is_instagram_featured: input.isInstagramFeatured ?? false,
        is_published: input.isPublished,
        sort_order: input.sortOrder,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapMediaRow(data);
  }
  const db = await readLocalDb();
  const created: MediaAsset = { ...input, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
  db.mediaAssets.unshift(created);
  await writeLocalDb(db);
  return created;
}

export async function updateMediaAsset(
  id: string,
  updates: Partial<MediaAsset>
): Promise<MediaAsset | null> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const payload: Record<string, unknown> = {};
    if (updates.alt !== undefined) payload.alt = updates.alt;
    if (updates.category !== undefined) payload.category = updates.category;
    if (updates.isPublished !== undefined) payload.is_published = updates.isPublished;
    if (updates.isFeatured !== undefined) payload.is_featured = updates.isFeatured;
    if (updates.isInstagramFeatured !== undefined)
      payload.is_instagram_featured = updates.isInstagramFeatured;
    const { data } = await supabase
      .from('media_assets')
      .update(payload)
      .eq('id', id)
      .select()
      .maybeSingle();
    return data ? mapMediaRow(data) : null;
  }
  const db = await readLocalDb();
  const idx = db.mediaAssets.findIndex((m) => m.id === id);
  if (idx < 0) return null;
  db.mediaAssets[idx] = { ...db.mediaAssets[idx], ...updates, updatedAt: new Date().toISOString() };
  await writeLocalDb(db);
  return db.mediaAssets[idx];
}

export async function deleteMediaAsset(id: string): Promise<boolean> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { error } = await supabase.from('media_assets').delete().eq('id', id);
    return !error;
  }
  const db = await readLocalDb();
  const before = db.mediaAssets.length;
  db.mediaAssets = db.mediaAssets.filter((m) => m.id !== id);
  if (db.mediaAssets.length !== before) {
    await writeLocalDb(db);
    return true;
  }
  return false;
}

export async function getTestimonials(onlyVerifiedPublished = true): Promise<Testimonial[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    let q = supabase.from('testimonials').select('*').order('sort_order', { ascending: true });
    if (onlyVerifiedPublished) {
      q = q.eq('is_verified', true).eq('is_published', true);
    }
    const { data } = await q;
    return (data ?? []).map(mapTestimonialRow);
  }
  const db = await readLocalDb();
  const list = onlyVerifiedPublished
    ? db.testimonials.filter((t) => t.isVerified && t.isPublished)
    : db.testimonials;
  return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function upsertTestimonial(
  input: Omit<Testimonial, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<Testimonial> {
  const now = new Date().toISOString();
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('testimonials')
      .upsert({
        ...(input.id ? { id: input.id } : {}),
        client_name: input.clientName,
        client_role: input.clientRole ?? '',
        company_name: input.companyName ?? '',
        content: input.content,
        rating: input.rating,
        event_type: input.eventType,
        image: input.image ?? '',
        is_verified: input.isVerified,
        is_published: input.isPublished,
        sort_order: input.sortOrder,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapTestimonialRow(data);
  }
  const db = await readLocalDb();
  const idx = input.id ? db.testimonials.findIndex((t) => t.id === input.id) : -1;
  if (idx >= 0) {
    db.testimonials[idx] = { ...db.testimonials[idx], ...input, updatedAt: now };
    await writeLocalDb(db);
    return db.testimonials[idx];
  }
  const created: Testimonial = { ...input, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
  db.testimonials.push(created);
  await writeLocalDb(db);
  return created;
}

export async function deleteTestimonial(id: string): Promise<boolean> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { error } = await supabase.from('testimonials').delete().eq('id', id);
    return !error;
  }
  const db = await readLocalDb();
  const len = db.testimonials.length;
  db.testimonials = db.testimonials.filter((t) => t.id !== id);
  if (db.testimonials.length !== len) {
    await writeLocalDb(db);
    return true;
  }
  return false;
}

export async function createEnquiry(
  input: Omit<
    Enquiry,
    'id' | 'status' | 'createdAt' | 'updatedAt' | 'isArchived'
  >
): Promise<Enquiry> {
  const now = new Date().toISOString();
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    // Upsert customer record
    const { data: customer } = await supabase
      .from('customers')
      .upsert(
        {
          full_name: input.fullName,
          company_name: input.companyName || null,
          email: input.email.toLowerCase(),
          mobile_number: input.mobileNumber,
          whatsapp_number: input.whatsappNumber || input.mobileNumber,
          preferred_contact_method: input.preferredContactMethod,
        },
        { onConflict: 'email' }
      )
      .select('id')
      .single();

    const { data, error } = await supabase
      .from('enquiries')
      .insert({
        reference_number: input.referenceNumber,
        customer_id: customer?.id ?? null,
        event_type: input.eventType,
        event_date: input.eventDate,
        preferred_time: input.preferredTime,
        event_city: input.eventCity,
        venue_location: input.venueLocation,
        guest_count: input.guestCount,
        catering_requirements: input.cateringRequirements,
        bar_service_requirements: input.barServiceRequirements,
        beverage_preferences: input.beveragePreferences,
        event_duration: input.eventDuration,
        additional_requirements: input.additionalRequirements,
        budget_range: input.budgetRange,
        full_name: input.fullName,
        company_name: input.companyName || null,
        email: input.email.toLowerCase(),
        mobile_number: input.mobileNumber,
        whatsapp_number: input.whatsappNumber || input.mobileNumber,
        preferred_contact_method: input.preferredContactMethod,
        additional_message: input.additionalMessage,
        privacy_consent: input.privacyConsent,
        status: 'new',
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapEnquiryRow(data);
  }

  const db = await readLocalDb();
  const created: Enquiry = {
    ...input,
    id: crypto.randomUUID(),
    status: 'new',
    isArchived: false,
    internalNotes: '',
    createdAt: now,
    updatedAt: now,
  };
  db.enquiries.unshift(created);
  await writeLocalDb(db);
  return created;
}

export async function getEnquiries(includeArchived = false): Promise<Enquiry[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    let q = supabase.from('enquiries').select('*').order('created_at', { ascending: false });
    if (!includeArchived) q = q.eq('is_archived', false);
    const { data } = await q;
    return (data ?? []).map(mapEnquiryRow);
  }
  const db = await readLocalDb();
  return db.enquiries
    .filter((e) => (includeArchived ? true : !e.isArchived))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getEnquiryById(id: string): Promise<Enquiry | null> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { data } = await supabase.from('enquiries').select('*').eq('id', id).maybeSingle();
    return data ? mapEnquiryRow(data) : null;
  }
  const db = await readLocalDb();
  return db.enquiries.find((e) => e.id === id) ?? null;
}

export async function updateEnquiry(
  id: string,
  updates: {
    status?: EnquiryStatus;
    quotationAmount?: number | null;
    internalNotes?: string;
    isArchived?: boolean;
  }
): Promise<Enquiry | null> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const payload: Record<string, unknown> = {};
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.quotationAmount !== undefined) payload.quotation_amount = updates.quotationAmount;
    if (updates.internalNotes !== undefined) payload.internal_notes = updates.internalNotes;
    if (updates.isArchived !== undefined) payload.is_archived = updates.isArchived;

    const { data, error } = await supabase
      .from('enquiries')
      .update(payload)
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;

    const mapped = mapEnquiryRow(data);
    // Sync calendar bookings table when status transitions
    if (updates.status && ['confirmed', 'completed', 'cancelled', 'negotiation', 'quotation-sent'].includes(updates.status)) {
      const bookingStatus =
        updates.status === 'confirmed'
          ? 'confirmed'
          : updates.status === 'completed'
            ? 'completed'
            : updates.status === 'cancelled'
              ? 'cancelled'
              : 'tentative';
      await supabase.from('bookings').upsert(
        {
          enquiry_id: mapped.id,
          event_title: `${mapped.eventType} — ${mapped.fullName}`,
          event_date: mapped.eventDate,
          start_time: mapped.preferredTime,
          location: `${mapped.venueLocation}, ${mapped.eventCity}`,
          guest_count: mapped.guestCount,
          confirmed_amount: mapped.quotationAmount ?? 0,
          booking_status: bookingStatus,
        },
        { onConflict: 'enquiry_id' }
      );
    }
    return mapped;
  }

  const db = await readLocalDb();
  const idx = db.enquiries.findIndex((e) => e.id === id);
  if (idx < 0) return null;
  const current = db.enquiries[idx];
  db.enquiries[idx] = {
    ...current,
    ...(updates.status !== undefined ? { status: updates.status } : {}),
    ...(updates.quotationAmount !== undefined
      ? { quotationAmount: updates.quotationAmount ?? undefined }
      : {}),
    ...(updates.internalNotes !== undefined ? { internalNotes: updates.internalNotes } : {}),
    ...(updates.isArchived !== undefined ? { isArchived: updates.isArchived } : {}),
    updatedAt: new Date().toISOString(),
  };
  await writeLocalDb(db);
  return db.enquiries[idx];
}

export async function deleteEnquiry(id: string): Promise<boolean> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { error } = await supabase.from('enquiries').delete().eq('id', id);
    return !error;
  }
  const db = await readLocalDb();
  const before = db.enquiries.length;
  db.enquiries = db.enquiries.filter((e) => e.id !== id);
  if (db.enquiries.length !== before) {
    await writeLocalDb(db);
    return true;
  }
  return false;
}

export async function getBlockedDates(): Promise<BlockedDate[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { data } = await supabase.from('blocked_dates').select('*').order('date', { ascending: true });
    return (data ?? []).map((r) => ({
      id: String(r.id),
      date: String(r.date),
      reason: String(r.reason),
      isRecurring: Boolean(r.is_recurring),
      createdAt: String(r.created_at ?? NOW),
      updatedAt: String(r.updated_at ?? NOW),
    }));
  }
  const db = await readLocalDb();
  return [...db.blockedDates].sort((a, b) => a.date.localeCompare(b.date));
}

export async function addBlockedDate(input: {
  date: string;
  reason: string;
  isRecurring?: boolean;
}): Promise<BlockedDate> {
  const now = new Date().toISOString();
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('blocked_dates')
      .upsert(
        {
          date: input.date,
          reason: input.reason,
          is_recurring: Boolean(input.isRecurring),
        },
        { onConflict: 'date' }
      )
      .select()
      .single();
    if (error) throw new Error(error.message);
    return {
      id: String(data.id),
      date: String(data.date),
      reason: String(data.reason),
      isRecurring: Boolean(data.is_recurring),
      createdAt: String(data.created_at ?? now),
      updatedAt: String(data.updated_at ?? now),
    };
  }
  const db = await readLocalDb();
  const existingIdx = db.blockedDates.findIndex((b) => b.date === input.date);
  if (existingIdx >= 0) {
    db.blockedDates[existingIdx] = {
      ...db.blockedDates[existingIdx],
      reason: input.reason,
      isRecurring: Boolean(input.isRecurring),
      updatedAt: now,
    };
    await writeLocalDb(db);
    return db.blockedDates[existingIdx];
  }
  const created: BlockedDate = {
    id: crypto.randomUUID(),
    date: input.date,
    reason: input.reason,
    isRecurring: Boolean(input.isRecurring),
    createdAt: now,
    updatedAt: now,
  };
  db.blockedDates.push(created);
  await writeLocalDb(db);
  return created;
}

export async function removeBlockedDate(id: string): Promise<boolean> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { error } = await supabase.from('blocked_dates').delete().eq('id', id);
    return !error;
  }
  const db = await readLocalDb();
  const len = db.blockedDates.length;
  db.blockedDates = db.blockedDates.filter((b) => b.id !== id);
  if (db.blockedDates.length !== len) {
    await writeLocalDb(db);
    return true;
  }
  return false;
}

export async function checkDateAvailabilityPublic(dateStr: string): Promise<{
  available: boolean;
  status: 'available' | 'limited' | 'unavailable';
  message: string;
}> {
  // Never expose private booking details, client names, or counts publicly
  const blocked = await getBlockedDates();
  const isBlocked = blocked.some((b) => b.date === dateStr);
  if (isBlocked) {
    return {
      available: false,
      status: 'unavailable',
      message:
        'This date is currently reserved on our master calendar. Please contact our team for waitlist options or select an adjacent date.',
    };
  }

  const enquiries = await getEnquiries(false);
  const confirmedOnDate = enquiries.filter(
    (e) => e.eventDate === dateStr && e.status === 'confirmed'
  ).length;

  if (confirmedOnDate >= 2) {
    return {
      available: true,
      status: 'limited',
      message:
        'Our hospitality calendar has high demand on this date. Submit an enquiry so our team can verify crew capacity for your event.',
    };
  }

  return {
    available: true,
    status: 'available',
    message:
      'Tentatively open for enquiries. Submit your event details to receive a personalized availability review and proposal.',
  };
}

export async function createEmailLog(input: Omit<EmailLog, 'id' | 'createdAt'>): Promise<EmailLog> {
  const now = new Date().toISOString();
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('email_logs')
      .insert({
        to_email: input.toEmail,
        reply_to: input.replyTo ?? null,
        subject: input.subject,
        template: input.template,
        reference_number: input.referenceNumber ?? null,
        payload: input.payload ?? {},
        status: input.status,
        error: input.error ?? null,
        sent_at: input.sentAt ?? null,
      })
      .select()
      .single();
    if (!error && data) {
      return {
        id: String(data.id),
        toEmail: String(data.to_email),
        replyTo: data.reply_to ? String(data.reply_to) : undefined,
        subject: String(data.subject),
        template: String(data.template),
        referenceNumber: data.reference_number ? String(data.reference_number) : undefined,
        payload: (data.payload as Record<string, unknown>) ?? {},
        status: data.status as EmailLog['status'],
        error: data.error ? String(data.error) : undefined,
        sentAt: data.sent_at ? String(data.sent_at) : undefined,
        createdAt: String(data.created_at),
      };
    }
  }
  const db = await readLocalDb();
  const created: EmailLog = { ...input, id: crypto.randomUUID(), createdAt: now };
  db.emailLogs.unshift(created);
  await writeLocalDb(db);
  return created;
}

export async function getEmailLogs(): Promise<EmailLog[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from('email_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);
    return (data ?? []).map((r) => ({
      id: String(r.id),
      toEmail: String(r.to_email),
      replyTo: r.reply_to ? String(r.reply_to) : undefined,
      subject: String(r.subject),
      template: String(r.template),
      referenceNumber: r.reference_number ? String(r.reference_number) : undefined,
      payload: (r.payload as Record<string, unknown>) ?? {},
      status: r.status as EmailLog['status'],
      error: r.error ? String(r.error) : undefined,
      sentAt: r.sent_at ? String(r.sent_at) : undefined,
      createdAt: String(r.created_at),
    }));
  }
  const db = await readLocalDb();
  return db.emailLogs.slice(0, 100);
}

export async function updateEmailLog(
  id: string,
  updates: Partial<EmailLog>
): Promise<EmailLog | null> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from('email_logs')
      .update({
        status: updates.status,
        error: updates.error ?? null,
        sent_at: updates.sentAt ?? null,
      })
      .eq('id', id)
      .select()
      .maybeSingle();
    if (!data) return null;
    return {
      id: String(data.id),
      toEmail: String(data.to_email),
      replyTo: data.reply_to ? String(data.reply_to) : undefined,
      subject: String(data.subject),
      template: String(data.template),
      referenceNumber: data.reference_number ? String(data.reference_number) : undefined,
      payload: (data.payload as Record<string, unknown>) ?? {},
      status: data.status as EmailLog['status'],
      error: data.error ? String(data.error) : undefined,
      sentAt: data.sent_at ? String(data.sent_at) : undefined,
      createdAt: String(data.created_at),
    };
  }
  const db = await readLocalDb();
  const idx = db.emailLogs.findIndex((l) => l.id === id);
  if (idx < 0) return null;
  db.emailLogs[idx] = { ...db.emailLogs[idx], ...updates };
  await writeLocalDb(db);
  return db.emailLogs[idx];
}

export async function logAdminActivity(input: Omit<ActivityLog, 'id' | 'createdAt'>): Promise<void> {
  const now = new Date().toISOString();
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    await supabase.from('activity_logs').insert({
      admin_id: input.adminId && input.adminId !== 'local-admin' ? input.adminId : null,
      admin_email: input.adminEmail ?? null,
      action: input.action,
      entity_type: input.entityType,
      entity_id: input.entityId,
      details: input.details,
      ip_address: input.ipAddress ?? null,
      user_agent: input.userAgent ?? null,
    });
    return;
  }
  const db = await readLocalDb();
  db.activityLogs.unshift({ ...input, id: crypto.randomUUID(), createdAt: now });
  db.activityLogs = db.activityLogs.slice(0, 200);
  await writeLocalDb(db);
}

export async function getActivityLogs(): Promise<ActivityLog[]> {
  if (isSupabaseAdminConfigured()) {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    return (data ?? []).map((r) => ({
      id: String(r.id),
      adminId: r.admin_id ? String(r.admin_id) : undefined,
      adminEmail: r.admin_email ? String(r.admin_email) : undefined,
      action: String(r.action),
      entityType: String(r.entity_type),
      entityId: String(r.entity_id),
      details: (r.details as Record<string, unknown>) ?? {},
      ipAddress: r.ip_address ? String(r.ip_address) : undefined,
      userAgent: r.user_agent ? String(r.user_agent) : undefined,
      createdAt: String(r.created_at),
    }));
  }
  const db = await readLocalDb();
  return db.activityLogs.slice(0, 50);
}

export async function computeBookingMetrics(): Promise<BookingMetrics> {
  const enquiries = await getEnquiries(false);
  const today = new Date().toISOString().slice(0, 10);

  const totalEnquiries = enquiries.length;
  const newEnquiries = enquiries.filter((e) => e.status === 'new').length;
  const pendingEnquiries = enquiries.filter((e) =>
    ['new', 'contacted', 'quotation-sent', 'negotiation'].includes(e.status)
  ).length;
  const confirmedBookings = enquiries.filter((e) => e.status === 'confirmed').length;
  const completedEvents = enquiries.filter((e) => e.status === 'completed').length;
  const cancelledBookings = enquiries.filter((e) => e.status === 'cancelled').length;
  const upcomingEvents = enquiries.filter(
    (e) =>
      ['confirmed', 'negotiation', 'quotation-sent'].includes(e.status) &&
      e.eventDate >= today
  ).length;

  const estimatedBookingValue = enquiries
    .filter((e) => e.status !== 'cancelled')
    .reduce((sum, e) => sum + (e.quotationAmount || 0), 0);

  const confirmedBookingRevenue = enquiries
    .filter((e) => e.status === 'confirmed' || e.status === 'completed')
    .reduce((sum, e) => sum + (e.quotationAmount || 0), 0);

  const convertedCount = confirmedBookings + completedEvents;
  const enquiryConversionRate =
    totalEnquiries > 0 ? Math.round((convertedCount / totalEnquiries) * 1000) / 10 : 0;

  // Monthly trends across last 6 months (strictly derived from real DB rows)
  const monthMap = new Map<string, { enquiries: number; confirmed: number; revenue: number }>();
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthMap.set(key, { enquiries: 0, confirmed: 0, revenue: 0 });
  }

  for (const e of enquiries) {
    const key = e.createdAt.slice(0, 7);
    const bucket = monthMap.get(key);
    if (bucket) {
      bucket.enquiries += 1;
      if (e.status === 'confirmed' || e.status === 'completed') {
        bucket.confirmed += 1;
        bucket.revenue += e.quotationAmount || 0;
      }
    }
  }

  const monthlyTrends = Array.from(monthMap.entries()).map(([month, v]) => ({
    month,
    ...v,
  }));

  // Most requested services (strictly derived from real DB rows)
  const serviceCounts = new Map<string, number>();
  for (const e of enquiries) {
    const label = e.eventType || 'Other';
    serviceCounts.set(label, (serviceCounts.get(label) || 0) + 1);
  }
  const mostRequestedServices = Array.from(serviceCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([serviceName, count]) => ({
      serviceId: serviceName.toLowerCase().replace(/\s+/g, '-'),
      serviceName,
      count,
      percentage: totalEnquiries > 0 ? Math.round((count / totalEnquiries) * 100) : 0,
    }));

  return {
    totalEnquiries,
    newEnquiries,
    pendingEnquiries,
    confirmedBookings,
    completedEvents,
    cancelledBookings,
    upcomingEvents,
    monthlyTrends,
    mostRequestedServices,
    estimatedBookingValue,
    confirmedBookingRevenue,
    enquiryConversionRate,
  };
}
