import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { getEmailLogs, updateEmailLog } from '@/lib/data-store';
import { sendTransactionalEmail } from '@/lib/email';

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json()) as { id?: string };
  if (!body.id) {
    return NextResponse.json({ success: false, error: 'Email log id required' }, { status: 400 });
  }

  const logs = await getEmailLogs();
  const target = logs.find((l) => l.id === body.id);
  if (!target) {
    return NextResponse.json({ success: false, error: 'Email log not found' }, { status: 404 });
  }

  const html = typeof target.payload?.html === 'string' ? target.payload.html : `<p>${target.subject}</p>`;
  const res = await sendTransactionalEmail({
    to: target.toEmail,
    subject: target.subject,
    html,
    replyTo: target.replyTo,
  });

  const updated = await updateEmailLog(target.id, {
    status: res.ok ? 'sent' : 'failed',
    error: res.error,
    sentAt: res.ok ? new Date().toISOString() : undefined,
  });

  return NextResponse.json({ success: res.ok, data: updated, error: res.error });
}
