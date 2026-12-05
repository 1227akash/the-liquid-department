import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { getEnquiries } from '@/lib/data-store';

export const dynamic = 'force-dynamic';

function csvEscape(val: string | number | boolean | undefined | null): string {
  const str = val == null ? '' : String(val);
  // Neutralize CSV formula injection (=, +, -, @)
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const format = searchParams.get('format');
  const status = searchParams.get('status');
  const eventType = searchParams.get('eventType');
  const search = searchParams.get('search')?.toLowerCase();
  const includeArchived = searchParams.get('archived') === 'true';

  let list = await getEnquiries(includeArchived);

  if (status && status !== 'all') {
    list = list.filter((e) => e.status === status);
  }
  if (eventType && eventType !== 'all') {
    list = list.filter((e) => e.eventType.toLowerCase() === eventType.toLowerCase());
  }
  if (search) {
    list = list.filter(
      (e) =>
        e.fullName.toLowerCase().includes(search) ||
        e.email.toLowerCase().includes(search) ||
        e.referenceNumber.toLowerCase().includes(search) ||
        e.eventCity.toLowerCase().includes(search) ||
        (e.companyName && e.companyName.toLowerCase().includes(search))
    );
  }

  if (format === 'csv') {
    const headers = [
      'Reference',
      'Status',
      'Full Name',
      'Company',
      'Email',
      'Mobile',
      'WhatsApp',
      'Event Type',
      'Event Date',
      'Preferred Time',
      'City',
      'Venue',
      'Guest Count',
      'Duration',
      'Budget Range',
      'Quotation Amount',
      'Created At',
    ];
    const rows = list.map((e) =>
      [
        csvEscape(e.referenceNumber),
        csvEscape(e.status),
        csvEscape(e.fullName),
        csvEscape(e.companyName),
        csvEscape(e.email),
        csvEscape(e.mobileNumber),
        csvEscape(e.whatsappNumber),
        csvEscape(e.eventType),
        csvEscape(e.eventDate),
        csvEscape(e.preferredTime),
        csvEscape(e.eventCity),
        csvEscape(e.venueLocation),
        csvEscape(e.guestCount),
        csvEscape(e.eventDuration),
        csvEscape(e.budgetRange),
        csvEscape(e.quotationAmount ?? ''),
        csvEscape(e.createdAt),
      ].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="the-liquid-department-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }

  return NextResponse.json({ success: true, data: list });
}
