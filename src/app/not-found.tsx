import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-obsidian text-pearl flex items-center justify-center px-6">
      <div className="max-w-xl text-center border border-gold/25 bg-carbon/60 backdrop-blur-md p-10 sm:p-14">
        <p className="caption mb-4">404 &bull; Page Not Found</p>
        <h1 className="heading-lg text-gradient-gold mb-4">An Elusive Pour</h1>
        <p className="body-md mb-8">
          The page you are looking for has moved or does not exist. Let us guide you back to our curated hospitality experiences.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/" className="btn-primary">
            <span>Return Home</span>
          </Link>
          <Link href="/book" className="btn-secondary">
            <span>Book Your Event</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
