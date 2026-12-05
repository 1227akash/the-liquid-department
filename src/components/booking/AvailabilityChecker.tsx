'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CalendarSearch, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

export function AvailabilityChecker() {
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    available: boolean;
    status: 'available' | 'limited' | 'unavailable';
    message: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: string;
        data?: { available: boolean; status: 'available' | 'limited' | 'unavailable'; message: string };
      };
      if (!res.ok || !json.success || !json.data) {
        setError(json.error || 'Could not check availability right now.');
        return;
      }
      setResult(json.data);
    } catch {
      setError('Unable to connect to availability service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border border-gold/25 bg-obsidian/80 p-6 sm:p-10">
      <div className="flex items-center gap-2.5 mb-3">
        <CalendarSearch className="w-5 h-5 text-gold" />
        <p className="caption">Calendar Inquiry</p>
      </div>
      <h2 className="heading-md text-pearl mb-3">Check Tentative Date Availability</h2>
      <p className="body-md mb-6 max-w-2xl">
        Check whether your preferred celebration date is tentatively open on our hospitality calendar. Final date confirmation requires an approved booking proposal.
      </p>

      <form onSubmit={handleCheck} className="flex flex-col sm:flex-row gap-4 max-w-xl">
        <input
          type="date"
          required
          aria-label="Preferred event date"
          min={new Date().toISOString().slice(0, 10)}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="input-luxury flex-1"
        />
        <button type="submit" disabled={loading} className="btn-primary shrink-0">
          <span>{loading ? 'Checking...' : 'Check Availability'}</span>
        </button>
      </form>

      {error && <p className="mt-4 text-sm text-crimson">{error}</p>}

      {result && (
        <div className="mt-6 p-5 border border-gold/25 bg-carbon/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            {result.status === 'available' && (
              <CheckCircle2 className="w-5 h-5 text-gold shrink-0 mt-0.5" />
            )}
            {result.status === 'limited' && (
              <AlertTriangle className="w-5 h-5 text-champagne shrink-0 mt-0.5" />
            )}
            {result.status === 'unavailable' && (
              <XCircle className="w-5 h-5 text-crimson shrink-0 mt-0.5" />
            )}
            <p className="text-sm text-pearl/85 leading-relaxed">{result.message}</p>
          </div>
          <Link
            href={`/book?date=${encodeURIComponent(date)}`}
            className="btn-secondary shrink-0 text-xs py-2.5 px-5"
          >
            <span>Submit Enquiry</span>
          </Link>
        </div>
      )}
    </div>
  );
}
