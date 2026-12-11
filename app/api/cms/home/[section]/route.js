import { revalidatePath } from 'next/cache';
import { adminAllowed, adminAuthMessage } from '../../../../../src/server/adminAuth';
import { saveHomeSection } from '../../../../../src/server/homeCms';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function denied() {
  return Response.json({ error: adminAuthMessage() }, { status: 401 });
}

export async function PATCH(request, { params }) {
  if (!adminAllowed(request)) return denied();
  try {
    const { section } = await params;
    const body = await request.json();
    const data = await saveHomeSection(section, body?.value ?? body);
    revalidatePath('/');
    revalidatePath('/admin/home');
    return Response.json(data);
  } catch (error) {
    return Response.json({ error: error.message || 'Could not save section.' }, { status: 400 });
  }
}
