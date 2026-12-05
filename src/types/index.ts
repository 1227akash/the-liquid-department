export type EventCategory =
  | 'all'
  | 'weddings'
  | 'corporate'
  | 'house-parties'
  | 'outdoor-catering'
  | 'bar-experiences'
  | 'behind-scenes';

export type EnquiryStatus =
  | 'new'
  | 'contacted'
  | 'quotation-sent'
  | 'negotiation'
  | 'confirmed'
  | 'completed'
  | 'cancelled';

export interface Service {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  icon: string;
  image: string;
  gallery: string[];
  features: string[];
  idealGuestMin?: number;
  idealGuestMax?: number;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: Exclude<EventCategory, 'all'>;
  images: string[];
  videos: string[];
  location: string;
  date: string;
  guestCount: number;
  services: string[];
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Enquiry {
  id: string;
  referenceNumber: string;
  customerId?: string;
  eventType: string;
  eventDate: string;
  preferredTime: string;
  eventCity: string;
  venueLocation: string;
  guestCount: number;
  cateringRequirements: string;
  barServiceRequirements: string;
  beveragePreferences: string;
  eventDuration: string;
  additionalRequirements: string;
  budgetRange: string;
  fullName: string;
  companyName?: string;
  email: string;
  mobileNumber: string;
  whatsappNumber: string;
  preferredContactMethod: 'email' | 'whatsapp' | 'phone';
  additionalMessage: string;
  privacyConsent: boolean;
  status: EnquiryStatus;
  assignedTo?: string;
  quotationAmount?: number;
  internalNotes?: string;
  isArchived?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Testimonial {
  id: string;
  clientName: string;
  clientRole?: string;
  companyName?: string;
  content: string;
  rating: number;
  eventType: string;
  image?: string;
  isVerified: boolean;
  isPublished: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  type: 'image' | 'video';
  url: string;
  thumbnail?: string;
  alt: string;
  category: EventCategory;
  tags: string[];
  isFeatured: boolean;
  isInstagramFeatured?: boolean;
  isPublished: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  id: string;
  siteName: string;
  siteTagline: string;
  logoUrl: string;
  faviconUrl: string;
  heroVideoUrl: string;
  heroPosterUrl: string;
  whatsappNumber: string;
  email: string;
  phone: string;
  address: string;
  serviceCities: string[];
  instagramUrl: string;
  facebookUrl?: string;
  twitterUrl?: string;
  linkedinUrl?: string;
  introHeading: string;
  introBody: string;
  enquiryRecipientEmail: string;
  metaTitle: string;
  metaDescription: string;
  ogImage: string;
  maintenanceMode: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'super-admin' | 'admin' | 'manager';
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlockedDate {
  id: string;
  date: string;
  reason: string;
  isRecurring: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmailLog {
  id: string;
  toEmail: string;
  replyTo?: string;
  subject: string;
  template: string;
  referenceNumber?: string;
  payload?: Record<string, unknown>;
  status: 'sent' | 'failed' | 'pending';
  error?: string;
  sentAt?: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  adminId?: string;
  adminEmail?: string;
  action: string;
  entityType: string;
  entityId: string;
  details: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

export interface BookingMetrics {
  totalEnquiries: number;
  newEnquiries: number;
  pendingEnquiries: number;
  confirmedBookings: number;
  completedEvents: number;
  cancelledBookings: number;
  upcomingEvents: number;
  monthlyTrends: MonthlyTrend[];
  mostRequestedServices: ServiceMetric[];
  estimatedBookingValue: number;
  confirmedBookingRevenue: number;
  enquiryConversionRate: number;
}

export interface MonthlyTrend {
  month: string;
  enquiries: number;
  confirmed: number;
  revenue: number;
}

export interface ServiceMetric {
  serviceId: string;
  serviceName: string;
  count: number;
  percentage: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
