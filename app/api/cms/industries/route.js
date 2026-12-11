import { revalidatePath } from 'next/cache';
import { adminAllowed, adminAuthMessage } from '../../../../src/server/adminAuth';
import { dbConfigured } from '../../../../src/server/db';
import {
  getIndustriesContent,
  industriesPathsToRevalidate,
  saveIndustriesContent,
} from '../../../../src/server/industriesCms';
import { refreshPublicContent } from '../../../../src/server/refreshPublicContent';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function denied() {
  return Response.json({ error: adminAuthMessage() }, { status: 401 });
}

export async function GET(request) {
  if (!adminAllowed(request)) return denied();
  try {
    const data = await getIndustriesContent();
    return Response.json({
      ...data,
      dbConfigured: dbConfigured(),
    });
  } catch (error) {
    return Response.json({ error: error.message || 'Could not load industries CMS.' }, { status: 500 });
  }
}

export async function PUT(request) {
  if (!adminAllowed(request)) return denied();
  try {
    const body = await request.json();
    const previous = await getIndustriesContent();
    const data = await saveIndustriesContent(body?.content ?? body);
    const paths = industriesPathsToRevalidate(data.content, previous.content);

    if (data.source === 'catalog' && data.previous && data.next) {
      refreshPublicContent({ previous: data.previous, next: data.next, paths });
    } else {
      for (const path of paths) {
        revalidatePath(path);
      }
    }

    return Response.json({
      source: data.source,
      content: data.content,
      updatedAt: data.updatedAt,
      dbConfigured: dbConfigured(),
    });
  } catch (error) {
    return Response.json({ error: error.message || 'Could not save industries CMS.' }, { status: 400 });
  }
}
