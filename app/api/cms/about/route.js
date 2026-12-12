import { revalidatePath } from 'next/cache';
import { adminAllowed, adminAuthMessage } from '../../../../src/server/adminAuth';
import { getAboutContent, saveAboutContent } from '../../../../src/server/aboutCms';
import { dbConfigured } from '../../../../src/server/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function denied() {
  return Response.json({ error: adminAuthMessage() }, { status: 401 });
}

export async function GET(request) {
  if (!adminAllowed(request)) return denied();
  try {
    const data = await getAboutContent();
    return Response.json({
      ...data,
      dbConfigured: dbConfigured(),
    });
  } catch (error) {
    return Response.json({ error: error.message || 'Could not load about CMS.' }, { status: 500 });
  }
}

export async function PUT(request) {
  if (!adminAllowed(request)) return denied();
  try {
    const body = await request.json();
    const data = await saveAboutContent(body?.content ?? body);
    revalidatePath('/about');
    revalidatePath('/admin/about');
    return Response.json(data);
  } catch (error) {
    return Response.json({ error: error.message || 'Could not save about CMS.' }, { status: 400 });
  }
}
