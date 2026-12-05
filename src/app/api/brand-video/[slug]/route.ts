import { NextResponse } from 'next/server';
import fs from 'fs';
import { stat } from 'fs/promises';

const VIDEO_MAP: Record<string, string> = {
  'bar-reel-1':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/4859514f6092464b/IMG_4203.MOV',
  'bar-reel-2':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/d57a68cccc044ecf/IMG_4324.MOV',
  'reel-4188':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/0b48abd14a6f4411/IMG_4188.MOV',
  'reel-4194':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/ff6a1c2ee3264df0/IMG_4194.MOV',
  'reel-4195':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/d60571c97a504ab0/IMG_4195.MOV',
  'reel-4205':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/877fb5d820904fe1/IMG_4205.MOV',
  'reel-4206':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/4b5a6e3343d246f3/IMG_4206.MOV',
  'reel-4369':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/b47808164757407e/IMG_4369.MOV',
  'reel-4207':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/5c246f133d7c4321/IMG_4207.MOV',
  'reel-4210':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/5edcc35be3294c37/IMG_4210.MOV',
  'reel-4208':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/2b2e566658924ec8/IMG_4208.MOV',
  'reel-4372':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/e2e3cbf229b94ff0/IMG_4372.MOV',
  'reel-4211':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/4bf3f6fbd640447e/IMG_4211.MOV',
  'reel-4213':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/c9c44a4d85914710/IMG_4213.MOV',
  'reel-4212':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/97ad12a6759741b9/IMG_4212.MOV',
  'reel-4214':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/a1ff65a379d14f39/IMG_4214.MOV',
  'reel-4368':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/cc15549b85514f1f/IMG_4368.MOV',
  'reel-4371':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/56e2f27b39dd44a6/IMG_4371.MOV',
  'reel-4324':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/29c891787aac423e/IMG_4324.MOV',
  'reel-4323':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/f1df493b96ce4d7f/IMG_4323.MOV',
  'reel-4370':
    '/data/user/0/ai.antigem/files/home/.antigem/uploads/1405d134ef6b4454/IMG_4370.MOV',
};

export async function GET(
  request: Request,
  context: { params: { slug: string } }
) {
  const filePath = VIDEO_MAP[context.params.slug];
  if (!filePath) {
    return NextResponse.json({ error: 'Video not found' }, { status: 404 });
  }

  try {
    const fileStat = await stat(filePath);
    const fileSize = fileStat.size;
    const range = request.headers.get('range');

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0] || '0', 10);
      const end = parts[1]
        ? Math.min(parseInt(parts[1], 10), fileSize - 1)
        : Math.min(start + 2 * 1024 * 1024 - 1, fileSize - 1);

      if (Number.isNaN(start) || start < 0 || start >= fileSize || end < start) {
        return new NextResponse(null, {
          status: 416,
          headers: { 'Content-Range': `bytes */${fileSize}` },
        });
      }

      const chunkSize = end - start + 1;
      const stream = fs.createReadStream(filePath, { start, end });
      const webStream = new ReadableStream({
        start(controller) {
          stream.on('data', (chunk) => controller.enqueue(chunk));
          stream.on('end', () => controller.close());
          stream.on('error', (err) => controller.error(err));
        },
        cancel() {
          stream.destroy();
        },
      });

      return new NextResponse(webStream, {
        status: 206,
        headers: {
          'Content-Range': `bytes ${start}-${end}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': String(chunkSize),
          'Content-Type': 'video/mp4',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    const stream = fs.createReadStream(filePath);
    const webStream = new ReadableStream({
      start(controller) {
        stream.on('data', (chunk) => controller.enqueue(chunk));
        stream.on('end', () => controller.close());
        stream.on('error', (err) => controller.error(err));
      },
      cancel() {
        stream.destroy();
      },
    });

    return new NextResponse(webStream, {
      status: 200,
      headers: {
        'Content-Length': String(fileSize),
        'Accept-Ranges': 'bytes',
        'Content-Type': 'video/mp4',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Unable to read video stream' }, { status: 404 });
  }
}
