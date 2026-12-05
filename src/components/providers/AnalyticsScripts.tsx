'use client';

import Script from 'next/script';
import { useEffect, useState } from 'react';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function trackAnalyticsEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}

export function AnalyticsScripts() {
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const [consented, setConsented] = useState(false);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    if (!gaId) return;
    const saved = window.localStorage.getItem('tld_analytics_consent');
    if (saved === 'granted') {
      setConsented(true);
    } else if (saved !== 'denied') {
      setShowBanner(true);
    }
  }, [gaId]);

  if (!gaId) return null;

  return (
    <>
      {consented && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="tld-ga4" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaId}', { anonymize_ip: true });
            `}
          </Script>
        </>
      )}

      {showBanner && (
        <div
          role="dialog"
          aria-label="Privacy and analytics preferences"
          className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-50 bg-carbon/95 backdrop-blur-md border border-gold/30 p-4 shadow-glass"
        >
          <p className="text-xs text-pearl/80 leading-relaxed mb-3">
            We use essential storage for your booking experience and optional analytics to improve our hospitality services.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                window.localStorage.setItem('tld_analytics_consent', 'granted');
                setConsented(true);
                setShowBanner(false);
              }}
              className="px-4 py-1.5 text-xs font-medium bg-gold text-obsidian hover:bg-champagne transition-colors"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => {
                window.localStorage.setItem('tld_analytics_consent', 'denied');
                setShowBanner(false);
              }}
              className="px-4 py-1.5 text-xs text-pearl/70 border border-white/15 hover:border-gold/40 transition-colors"
            >
              Essential Only
            </button>
          </div>
        </div>
      )}
    </>
  );
}
