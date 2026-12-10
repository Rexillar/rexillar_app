import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/require-session';
import dbConnect from '@/lib/mongodb';
import { memberFor } from '@/lib/rexillar';

export async function requireWorkspaceSession(request) {
  const result = await requireSession(request);
  if (result.response) return result;
  try {
    await dbConnect();
    result.session.workspaceMember = await memberFor(result.session);
    return result;
  } catch (error) {
    const denied = error.code === 'APPROVAL_REQUIRED';
    return { response: NextResponse.json({ success: false, error: denied ? 'Workspace access requires administrator approval.' : 'Workspace membership could not be checked.' }, { status: denied ? 403 : 503 }) };
  }
}
