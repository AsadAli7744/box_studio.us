import { randomBytes } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { adminAllowed, adminAuthMessage } from '../../../../src/server/adminAuth';
import { putCmsImage, s3Configured } from '../../../../src/server/s3';

export const runtime = 'nodejs';

const types = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

function denied() {
  return Response.json({ error: adminAuthMessage() }, { status: 401 });
}

async function saveLocalCmsImage({ bytes, extension }) {
  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  const filename = `${stamp}-${rand}.${extension}`;
  const dir = path.join(process.cwd(), 'public', 'images', 'cms');
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), bytes);
  return {
    src: `/images/cms/${filename}`,
    key: `local:images/cms/${filename}`,
  };
}

export async function POST(request) {
  if (!adminAllowed(request)) return denied();

  try {
    const form = await request.formData();
    const file = form.get('file');
    if (!file || typeof file === 'string') {
      return Response.json({ error: 'Choose an image.' }, { status: 400 });
    }
    const extension = types[file.type];
    if (!extension) {
      return Response.json({ error: 'Use a JPG, PNG, WEBP, or GIF image.' }, { status: 400 });
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    if (!bytes.length || bytes.length > 8 * 1024 * 1024) {
      return Response.json({ error: 'Images need to be under 8 MB.' }, { status: 400 });
    }

    const uploaded = s3Configured()
      ? await putCmsImage({
          body: bytes,
          contentType: file.type,
          extension,
        })
      : await saveLocalCmsImage({ bytes, extension });

    return Response.json({
      src: uploaded.src,
      key: uploaded.key,
      storage: s3Configured() ? 's3' : 'local',
      id: randomBytes(4).toString('hex'),
    });
  } catch (error) {
    return Response.json({ error: error.message || 'The image could not be uploaded.' }, { status: 400 });
  }
}
