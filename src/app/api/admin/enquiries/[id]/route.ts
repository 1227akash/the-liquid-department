import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { enquiryUpdateSchema, sanitizeText } from '@/lib/validations';
import { deleteEnquiry, getEnquiryById, logAdminActivity, updateEnquiry } from '@/lib/data-store';

export async function PATCH(
  request: Request,
  context: { params: { id: string } }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json()) as Record<string, unknown>;
  const parsed = enquiryUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message || 'Invalid update payload' },
      { status: 400 }
    );
  }

  const updated = await updateEnquiry(context.params.id, {
    status: parsed.data.status,
    quotationAmount: parsed.data.quotationAmount,
    internalNotes:
      parsed.data.internalNotes !== undefined
        ? sanitizeText(parsed.data.internalNotes)
        : undefined,
    isArchived: parsed.data.isArchived,
  });

  if (!updated) {
    return NextResponse.json({ success: false, error: 'Enquiry not found' }, { status: 404 });
  }

  await logAdminActivity({
    adminId: admin.id,
    adminEmail: admin.email,
    action: 'update_enquiry',
    entityType: 'enquiry',
    entityId: updated.id,
    details: parsed.data,
  });

  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: { id: string } }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const existing = await getEnquiryById(context.params.id);
  if (!existing) {
    return NextResponse.json({ success: false, error: 'Enquiry not found' }, { status: 404 });
  }

  const ok = await deleteEnquiry(context.params.id);
  if (ok) {
    await logAdminActivity({
      adminId: admin.id,
      adminEmail: admin.email,
      action: 'delete_enquiry',
      entityType: 'enquiry',
      entityId: context.params.id,
      details: { referenceNumber: existing.referenceNumber },
    });
  }

  return NextResponse.json({ success: ok });
}
