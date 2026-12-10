import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { authorizationUrl, createState, oauthRedirectOrigin, OAUTH_STATE_COOKIE, OAUTH_STATE_MAX_AGE_SECONDS } from '@/lib/github-oauth';
import OAuthState from '@/models/OAuthState';

export const runtime = 'nodejs';
export async function GET(request) {
  try {
    const requestUrl = new URL(request.url);
    const canonicalOrigin = oauthRedirectOrigin();
    if (requestUrl.origin !== canonicalOrigin) {
      return NextResponse.redirect(new URL('/api/auth/github/start', canonicalOrigin));
    }
    const state = createState();
    await dbConnect();
    await OAuthState.create({ state, connectionType: 'github_sso', codeVerifier: 'github-sso', expiresAt: new Date(Date.now() + 10 * 60 * 1000) });
    const response = NextResponse.redirect(authorizationUrl(state));
    response.cookies.set({ name: OAUTH_STATE_COOKIE, value: state, httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: OAUTH_STATE_MAX_AGE_SECONDS });
    return response;
  } catch (error) { return NextResponse.json({ success: false, error: error.message }, { status: 500 }); }
}
