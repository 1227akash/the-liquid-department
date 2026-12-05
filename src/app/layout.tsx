import type { Metadata, Viewport } from 'next';
import { Alex_Brush, Cormorant_Garamond, Manrope } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import { AnalyticsScripts } from '@/components/providers/AnalyticsScripts';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { getSiteSettings } from '@/lib/data-store';
import '@/styles/globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

const alexBrush = Alex_Brush({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-script',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#080808' },
    { media: '(prefers-color-scheme: light)', color: '#F9F5EE' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.metaTitle || 'The Liquid Department | Luxury Event Booking & Catering',
      template: '%s | The Liquid Department',
    },
    description:
      settings.metaDescription ||
      'Crafting Experiences. Pouring Perfection. Premium corporate events, destination weddings, house parties, outdoor catering, and luxury bar experiences.',
    keywords: [
      'Premium Event Catering',
      'Corporate Event Catering',
      'Destination Wedding Catering',
      'House Party Catering',
      'Outdoor Catering Services',
      'Luxury Bar Catering',
      'Cocktail Party Services',
      'Private Event Catering',
      'The Liquid Department',
    ],
    alternates: {
      canonical: '/',
    },
    openGraph: {
      type: 'website',
      siteName: settings.siteName,
      title: settings.metaTitle,
      description: settings.metaDescription,
      url: siteUrl,
      ...(settings.ogImage ? { images: [{ url: settings.ogImage }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: settings.metaTitle,
      description: settings.metaDescription,
    },
    verification: process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : undefined,
  };
}

const THEME_INIT_SCRIPT = `
(function(){
  try {
    var t = localStorage.getItem('tld_theme');
    if (t === 'light') {
      document.documentElement.classList.remove('dark');
      document.documentElement.dataset.theme = 'light';
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.dataset.theme = 'dark';
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${cormorant.variable} ${manrope.variable} ${alexBrush.variable} dark`}>
      <body className="min-h-screen bg-obsidian text-pearl font-body selection:bg-gold/30 selection:text-pearl overflow-x-hidden">
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <ThemeProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#D4AF37] focus:text-[#080808] focus:font-semibold"
          >
            Skip to main content
          </a>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: 'var(--card)',
                color: 'var(--foreground)',
                border: '1px solid rgba(212, 175, 55, 0.35)',
                borderRadius: '0px',
              },
            }}
          />
          <AnalyticsScripts />
        </ThemeProvider>
      </body>
    </html>
  );
}
