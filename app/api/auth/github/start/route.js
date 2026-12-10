import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { authorizationUrl, createState } from '@/lib/github-oauth';
import OAuthState from '@/models/OAuthState';

export const runtime = 'nodejs';
export async function GET() {
  try {
    const state = createState();
    await dbConnect();
    await OAuthState.create({ state, connectionType: 'github_sso', codeVerifier: 'github-sso', expiresAt: new Date(Date.now() + 10 * 60 * 1000) });
    return NextResponse.redirect(authorizationUrl(state));
  } catch (error) { return NextResponse.json({ success: false, error: error.message }, { status: 500 }); }
}
