import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider';
import { LuxuryLoader } from '@/components/ui/LuxuryLoader';
import { AmbientLuxuryBackdrop } from '@/components/ui/AmbientLuxuryBackdrop';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { FloatingWhatsApp } from '@/components/layout/FloatingWhatsApp';
import { getServices, getSiteSettings, getTestimonials } from '@/lib/data-store';

export const dynamic = 'force-dynamic';

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, services, testimonials] = await Promise.all([
    getSiteSettings(),
    getServices(false),
    getTestimonials(true),
  ]);

  return (
    <SmoothScrollProvider>
      <AmbientLuxuryBackdrop />
      <LuxuryLoader />
      <Navbar
        logoUrl={settings.logoUrl}
        siteName={settings.siteName}
        hasTestimonials={testimonials.length > 0}
      />
      <main id="main-content" className="relative z-10 min-h-screen">
        {children}
      </main>
      <div className="relative z-10">
        <Footer settings={settings} services={services} />
      </div>
      <FloatingWhatsApp whatsappNumber={settings.whatsappNumber} />
    </SmoothScrollProvider>
  );
}
