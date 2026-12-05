import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { createAdminClient, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { createMediaAsset, logAdminActivity } from '@/lib/data-store';
import type { EventCategory } from '@/types';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);
const ALLOWED_VIDEO_TYPES = new Set(['video/mp4', 'video/webm']);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50MB

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
};

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
    }

    const isImage = ALLOWED_IMAGE_TYPES.has(file.type);
    const isVideo = ALLOWED_VIDEO_TYPES.has(file.type);
    if (!isImage && !isVideo) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unsupported file type. Allowed: JPEG, PNG, WebP, AVIF, MP4, WebM.',
        },
        { status: 400 }
      );
    }

    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxBytes) {
      return NextResponse.json(
        {
          success: false,
          error: `File exceeds limit (${isVideo ? '50MB' : '10MB'}).`,
        },
        { status: 400 }
      );
    }

    const ext = MIME_TO_EXT[file.type] || 'bin';
    const fileName = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    let publicUrl = '';

    if (isSupabaseAdminConfigured()) {
      const supabase = createAdminClient();
      const storagePath = `brand/${fileName}`;
      const { error } = await supabase.storage
        .from('media')
        .upload(storagePath, buffer, {
          contentType: file.type,
          upsert: false,
        });
      if (error) {
        throw new Error(`Storage upload failed: ${error.message}`);
      }
      const { data: urlData } = supabase.storage.from('media').getPublicUrl(storagePath);
      publicUrl = urlData.publicUrl;
    } else {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      await fs.mkdir(uploadDir, { recursive: true });
      await fs.writeFile(path.join(uploadDir, fileName), buffer);
      publicUrl = `/uploads/${fileName}`;
    }

    const alt = String(formData.get('alt') || file.name.replace(/\.[^.]+$/, '')).slice(0, 200);
    const category = (String(formData.get('category') || 'bar-experiences') as EventCategory);
    const isInstagramFeatured = formData.get('isInstagramFeatured') === 'true';
    const isFeatured = formData.get('isFeatured') === 'true';

    const asset = await createMediaAsset({
      type: isVideo ? 'video' : 'image',
      url: publicUrl,
      alt,
      category,
      tags: [],
      isFeatured,
      isInstagramFeatured,
      isPublished: true,
      sortOrder: 0,
    });

    await logAdminActivity({
      adminId: admin.id,
      adminEmail: admin.email,
      action: 'upload_media',
      entityType: 'media_asset',
      entityId: asset.id,
      details: { url: publicUrl, type: asset.type, category },
    });

    return NextResponse.json({ success: true, data: asset }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Upload failed' },
      { status: 500 }
    );
  }
}
