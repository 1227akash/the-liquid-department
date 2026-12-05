'use client';

import Link from 'next/link';

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-obsidian text-pearl flex items-center justify-center px-6">
      <div className="max-w-xl text-center border border-crimson/40 bg-carbon/80 p-10 sm:p-14">
        <p className="caption text-crimson mb-4">Unexpected Interruption</p>
        <h1 className="heading-md text-pearl mb-4">Something Went Wrong</h1>
        <p className="body-md mb-8">
          We encountered a temporary issue while preparing this view. Please try again or return to the homepage.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button type="button" onClick={reset} className="btn-primary">
            <span>Try Again</span>
          </button>
          <Link href="/" className="btn-secondary">
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
