import { revalidatePath } from 'next/cache';
import { adminAllowed, adminAuthMessage } from '../../../../src/server/adminAuth';
import { dbConfigured } from '../../../../src/server/db';
import {
  getProductsContent,
  productsPathsToRevalidate,
  saveProductsContent,
} from '../../../../src/server/productsCms';
import { refreshPublicContent } from '../../../../src/server/refreshPublicContent';
import { structureChoices } from '../../../../src/data/catalogContent';
import { finishes, inserts, materials } from '../../../../src/data/catalog';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function denied() {
  return Response.json({ error: adminAuthMessage() }, { status: 401 });
}

export async function GET(request) {
  if (!adminAllowed(request)) return denied();
  try {
    const data = await getProductsContent();
    return Response.json({
      ...data,
      dbConfigured: dbConfigured(),
      structures: structureChoices(),
      materials,
      finishes,
      inserts,
    });
  } catch (error) {
    return Response.json({ error: error.message || 'Could not load products CMS.' }, { status: 500 });
  }
}

export async function PUT(request) {
  if (!adminAllowed(request)) return denied();
  try {
    const body = await request.json();
    const previous = await getProductsContent();
    const data = await saveProductsContent(body?.content ?? body);
    const paths = productsPathsToRevalidate(data.content, previous.content, data.industries);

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
      industries: data.industries,
      updatedAt: data.updatedAt,
      dbConfigured: dbConfigured(),
      structures: structureChoices(),
      materials,
      finishes,
      inserts,
    });
  } catch (error) {
    return Response.json({ error: error.message || 'Could not save products CMS.' }, { status: 400 });
  }
}
