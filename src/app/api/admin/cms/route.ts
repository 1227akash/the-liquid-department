import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import {
  blockedDateSchema,
  eventSchema,
  mediaAssetSchema,
  serviceSchema,
  siteSettingsSchema,
  testimonialSchema,
} from '@/lib/validations';
import {
  addBlockedDate,
  createMediaAsset,
  deleteMediaAsset,
  deleteTestimonial,
  logAdminActivity,
  removeBlockedDate,
  updateMediaAsset,
  updateSiteSettings,
  upsertEvent,
  upsertService,
  upsertTestimonial,
} from '@/lib/data-store';

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      resource: 'settings' | 'service' | 'event' | 'testimonial' | 'blocked_date' | 'media';
      action?: 'upsert' | 'delete' | 'toggle';
      id?: string;
      payload?: Record<string, unknown>;
    };

    const { resource, action = 'upsert', id, payload = {} } = body;

    if (resource === 'settings') {
      const parsed = siteSettingsSchema.safeParse(payload);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, error: parsed.error.issues[0]?.message || 'Invalid settings' },
          { status: 400 }
        );
      }
      const updated = await updateSiteSettings(parsed.data);
      await logAdminActivity({
        adminId: admin.id,
        adminEmail: admin.email,
        action: 'update_site_settings',
        entityType: 'site_settings',
        entityId: updated.id,
        details: { siteName: updated.siteName },
      });
      return NextResponse.json({ success: true, data: updated });
    }

    if (resource === 'service') {
      const parsed = serviceSchema.safeParse(payload);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, error: parsed.error.issues[0]?.message || 'Invalid service' },
          { status: 400 }
        );
      }
      const saved = await upsertService({ ...parsed.data, id });
      await logAdminActivity({
        adminId: admin.id,
        adminEmail: admin.email,
        action: 'upsert_service',
        entityType: 'service',
        entityId: saved.id,
        details: { name: saved.name },
      });
      return NextResponse.json({ success: true, data: saved });
    }

    if (resource === 'event') {
      const parsed = eventSchema.safeParse(payload);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, error: parsed.error.issues[0]?.message || 'Invalid event' },
          { status: 400 }
        );
      }
      const saved = await upsertEvent({ ...parsed.data, id });
      await logAdminActivity({
        adminId: admin.id,
        adminEmail: admin.email,
        action: 'upsert_event',
        entityType: 'event',
        entityId: saved.id,
        details: { title: saved.title },
      });
      return NextResponse.json({ success: true, data: saved });
    }

    if (resource === 'testimonial') {
      if (action === 'delete' && id) {
        const ok = await deleteTestimonial(id);
        return NextResponse.json({ success: ok });
      }
      const parsed = testimonialSchema.safeParse(payload);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, error: parsed.error.issues[0]?.message || 'Invalid testimonial' },
          { status: 400 }
        );
      }
      const saved = await upsertTestimonial({ ...parsed.data, id });
      await logAdminActivity({
        adminId: admin.id,
        adminEmail: admin.email,
        action: 'upsert_testimonial',
        entityType: 'testimonial',
        entityId: saved.id,
        details: { clientName: saved.clientName },
      });
      return NextResponse.json({ success: true, data: saved });
    }

    if (resource === 'blocked_date') {
      if (action === 'delete' && id) {
        const ok = await removeBlockedDate(id);
        return NextResponse.json({ success: ok });
      }
      const parsed = blockedDateSchema.safeParse(payload);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, error: parsed.error.issues[0]?.message || 'Invalid blocked date' },
          { status: 400 }
        );
      }
      const saved = await addBlockedDate(parsed.data);
      return NextResponse.json({ success: true, data: saved });
    }

    if (resource === 'media') {
      if (action === 'delete' && id) {
        const ok = await deleteMediaAsset(id);
        return NextResponse.json({ success: ok });
      }
      if (action === 'toggle' && id) {
        const updated = await updateMediaAsset(id, payload);
        return NextResponse.json({ success: true, data: updated });
      }
      const parsed = mediaAssetSchema.safeParse(payload);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, error: parsed.error.issues[0]?.message || 'Invalid media asset' },
          { status: 400 }
        );
      }
      const created = await createMediaAsset(parsed.data);
      return NextResponse.json({ success: true, data: created });
    }

    return NextResponse.json({ success: false, error: 'Unsupported CMS resource' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'CMS operation failed' },
      { status: 500 }
    );
  }
}
