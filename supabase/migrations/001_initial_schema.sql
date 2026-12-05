-- The Liquid Department — Supabase PostgreSQL Schema & Row Level Security
-- Run via `supabase db push` or Supabase SQL Editor

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Admin Profiles
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super-admin', 'admin', 'manager')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Customers
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  company_name TEXT,
  email TEXT NOT NULL UNIQUE,
  mobile_number TEXT NOT NULL,
  whatsapp_number TEXT,
  preferred_contact_method TEXT NOT NULL DEFAULT 'whatsapp' CHECK (preferred_contact_method IN ('email', 'whatsapp', 'phone')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Services
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  short_description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'sparkles',
  image TEXT DEFAULT '',
  gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  ideal_guest_min INT DEFAULT 20,
  ideal_guest_max INT DEFAULT 1000,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Events / Portfolio
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('weddings', 'corporate', 'house-parties', 'outdoor-catering', 'bar-experiences', 'behind-scenes')),
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  videos JSONB NOT NULL DEFAULT '[]'::jsonb,
  location TEXT NOT NULL,
  date DATE,
  guest_count INT DEFAULT 0,
  services JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT false,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Enquiries
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_number TEXT NOT NULL UNIQUE,
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  event_date DATE NOT NULL,
  preferred_time TEXT NOT NULL,
  event_city TEXT NOT NULL,
  venue_location TEXT NOT NULL,
  guest_count INT NOT NULL CHECK (guest_count > 0),
  catering_requirements TEXT DEFAULT '',
  bar_service_requirements TEXT DEFAULT '',
  beverage_preferences TEXT DEFAULT '',
  event_duration TEXT NOT NULL,
  additional_requirements TEXT DEFAULT '',
  budget_range TEXT NOT NULL,
  full_name TEXT NOT NULL,
  company_name TEXT,
  email TEXT NOT NULL,
  mobile_number TEXT NOT NULL,
  whatsapp_number TEXT DEFAULT '',
  preferred_contact_method TEXT NOT NULL DEFAULT 'whatsapp' CHECK (preferred_contact_method IN ('email', 'whatsapp', 'phone')),
  additional_message TEXT DEFAULT '',
  privacy_consent BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'quotation-sent', 'negotiation', 'confirmed', 'completed', 'cancelled')),
  assigned_to UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  quotation_amount NUMERIC(12, 2),
  internal_notes TEXT DEFAULT '',
  is_archived BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Bookings (Confirmed / Scheduled Calendar Records linked to Enquiries)
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id UUID NOT NULL UNIQUE REFERENCES public.enquiries(id) ON DELETE CASCADE,
  event_title TEXT NOT NULL,
  event_date DATE NOT NULL,
  start_time TEXT,
  end_time TEXT,
  location TEXT NOT NULL,
  guest_count INT NOT NULL,
  confirmed_amount NUMERIC(12, 2) DEFAULT 0,
  booking_status TEXT NOT NULL DEFAULT 'tentative' CHECK (booking_status IN ('tentative', 'confirmed', 'completed', 'cancelled')),
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Media Assets
CREATE TABLE IF NOT EXISTS public.media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL CHECK (type IN ('image', 'video')),
  url TEXT NOT NULL,
  thumbnail TEXT DEFAULT '',
  alt TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('all', 'weddings', 'corporate', 'house-parties', 'outdoor-catering', 'bar-experiences', 'behind-scenes')),
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_instagram_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Testimonials (Only verified + published are rendered publicly)
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name TEXT NOT NULL,
  client_role TEXT,
  company_name TEXT,
  content TEXT NOT NULL,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  event_type TEXT NOT NULL,
  image TEXT DEFAULT '',
  is_verified BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT false,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Blocked Dates
CREATE TABLE IF NOT EXISTS public.blocked_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL UNIQUE,
  reason TEXT NOT NULL,
  is_recurring BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Site Settings (Single row configuration editable by admins)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_name TEXT NOT NULL DEFAULT 'The Liquid Department',
  site_tagline TEXT NOT NULL DEFAULT 'Crafting Experiences. Pouring Perfection.',
  logo_url TEXT DEFAULT '',
  favicon_url TEXT DEFAULT '',
  hero_video_url TEXT DEFAULT '',
  hero_poster_url TEXT DEFAULT '',
  whatsapp_number TEXT DEFAULT '',
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  address TEXT DEFAULT '',
  service_cities JSONB NOT NULL DEFAULT '[]'::jsonb,
  instagram_url TEXT NOT NULL DEFAULT 'https://www.instagram.com/theliquiddepartment/',
  facebook_url TEXT DEFAULT '',
  twitter_url TEXT DEFAULT '',
  linkedin_url TEXT DEFAULT '',
  intro_heading TEXT NOT NULL DEFAULT 'More Than Events. We Create Experiences.',
  intro_body TEXT NOT NULL DEFAULT 'The Liquid Department is a luxury hospitality, bespoke bar catering, and curated event experience house dedicated to transforming celebrations into timeless memories.',
  enquiry_recipient_email TEXT DEFAULT '',
  meta_title TEXT NOT NULL DEFAULT 'The Liquid Department | Luxury Event Booking & Premium Bar Catering',
  meta_description TEXT NOT NULL DEFAULT 'Crafting Experiences. Pouring Perfection. Bespoke corporate events, destination weddings, house parties, outdoor catering, and luxury bar experiences.',
  og_image TEXT DEFAULT '',
  maintenance_mode BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Email Logs
CREATE TABLE IF NOT EXISTS public.email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  to_email TEXT NOT NULL,
  reply_to TEXT,
  subject TEXT NOT NULL,
  template TEXT NOT NULL,
  reference_number TEXT,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('sent', 'failed', 'pending')),
  error TEXT,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Activity Logs
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  admin_email TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON public.enquiries(status);
CREATE INDEX IF NOT EXISTS idx_enquiries_event_date ON public.enquiries(event_date);
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON public.enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_event_date ON public.bookings(event_date);
CREATE INDEX IF NOT EXISTS idx_media_category_published ON public.media_assets(category, is_published);
CREATE INDEX IF NOT EXISTS idx_events_category_published ON public.events(category, is_published);
CREATE INDEX IF NOT EXISTS idx_services_slug ON public.services(slug);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'admin_profiles', 'customers', 'services', 'events', 'enquiries',
    'bookings', 'media_assets', 'testimonials', 'blocked_dates', 'site_settings'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS set_updated_at_%I ON public.%I', t, t);
    EXECUTE format('CREATE TRIGGER set_updated_at_%I BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at()', t, t);
  END LOOP;
END $$;

-- Helper: Check if authenticated user is an active admin
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_profiles
    WHERE id = auth.uid()
      AND is_active = true
      AND role IN ('super-admin', 'admin', 'manager')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Enable RLS on all tables
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Public Read Policies (Published/Active content only, NO private records)
CREATE POLICY "Public can view active services"
  ON public.services FOR SELECT
  USING (is_active = true);

CREATE POLICY "Public can view published events"
  ON public.events FOR SELECT
  USING (is_published = true);

CREATE POLICY "Public can view published media"
  ON public.media_assets FOR SELECT
  USING (is_published = true);

CREATE POLICY "Public can view verified published testimonials"
  ON public.testimonials FOR SELECT
  USING (is_verified = true AND is_published = true);

CREATE POLICY "Public can view site settings"
  ON public.site_settings FOR SELECT
  USING (true);

-- Note: Public enquiry/contact submission & availability check happen via validated Next.js API routes using service-role client after Zod + rate limit + Turnstile checks.
-- Public users have ZERO direct SELECT/UPDATE/DELETE access to customers, enquiries, bookings, blocked_dates, email_logs, activity_logs, or admin_profiles.

-- Admin Full Access Policies
CREATE POLICY "Admins manage admin_profiles"
  ON public.admin_profiles FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage customers"
  ON public.customers FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage services"
  ON public.services FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage events"
  ON public.events FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage enquiries"
  ON public.enquiries FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage bookings"
  ON public.bookings FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage media_assets"
  ON public.media_assets FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage testimonials"
  ON public.testimonials FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage blocked_dates"
  ON public.blocked_dates FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage site_settings"
  ON public.site_settings FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage email_logs"
  ON public.email_logs FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins view activity_logs"
  ON public.activity_logs FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- Storage bucket for uploaded brand media (images & videos)
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view media bucket"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'media');

CREATE POLICY "Admins can upload to media bucket"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'media' AND public.is_active_admin());

CREATE POLICY "Admins can delete from media bucket"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'media' AND public.is_active_admin());

-- Default initial site_settings with verified @theliquiddepartment Instagram & contact number
INSERT INTO public.site_settings (site_name, site_tagline, whatsapp_number, phone, email, enquiry_recipient_email, instagram_url)
SELECT
  'The Liquid Department',
  'Feel Premium Experience With Our Service.',
  '+91 7610183632',
  '+91 7610183632',
  'tanmayroy668@gmail.com',
  'tanmayroy668@gmail.com',
  'https://www.instagram.com/theliquiddepartment/'
WHERE NOT EXISTS (SELECT 1 FROM public.site_settings);
