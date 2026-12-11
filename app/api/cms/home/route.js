import { revalidatePath } from 'next/cache';
import { adminAllowed, adminAuthMessage } from '../../../../src/server/adminAuth';
import { getHomeContent, saveHomeContent } from '../../../../src/server/homeCms';
import { dbConfigured } from '../../../../src/server/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function denied() {
  return Response.json({ error: adminAuthMessage() }, { status: 401 });
}

export async function GET(request) {
  if (!adminAllowed(request)) return denied();
  try {
    const data = await getHomeContent();
    return Response.json({
      ...data,
      dbConfigured: dbConfigured(),
    });
  } catch (error) {
    return Response.json({ error: error.message || 'Could not load home CMS.' }, { status: 500 });
  }
}

export async function PUT(request) {
  if (!adminAllowed(request)) return denied();
  try {
    const body = await request.json();
    const data = await saveHomeContent(body?.content ?? body);
    revalidatePath('/');
    revalidatePath('/admin/home');
    return Response.json(data);
  } catch (error) {
    return Response.json({ error: error.message || 'Could not save home CMS.' }, { status: 400 });
  }
}
