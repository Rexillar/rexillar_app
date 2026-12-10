import { randomBytes } from 'crypto';

const GITHUB_AUTHORIZE_URL = 'https://github.com/login/oauth/authorize';
const GITHUB_TOKEN_URL = 'https://github.com/login/oauth/access_token';
export const OAUTH_STATE_COOKIE = 'rexillar_oauth_state';
export const OAUTH_STATE_MAX_AGE_SECONDS = 10 * 60;

function config() {
  const clientId = process.env.GITHUB_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GITHUB_OAUTH_CLIENT_SECRET;
  const redirectUri = process.env.GITHUB_OAUTH_REDIRECT_URI;
  if (!clientId || !clientSecret || !redirectUri) throw new Error('GitHub SSO is not configured. Set GITHUB_OAUTH_CLIENT_ID, GITHUB_OAUTH_CLIENT_SECRET, and GITHUB_OAUTH_REDIRECT_URI.');
  return { clientId, clientSecret, redirectUri };
}

export function oauthRedirectOrigin() {
  return new URL(config().redirectUri).origin;
}

export function createState() { return randomBytes(32).toString('base64url'); }

export function authorizationUrl(state) {
  const { clientId, redirectUri } = config();
  const params = new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, state, scope: 'user:email' });
  return `${GITHUB_AUTHORIZE_URL}?${params}`;
}

export async function exchangeCode(code) {
  const { clientId, clientSecret, redirectUri } = config();
  const tokenResponse = await fetch(GITHUB_TOKEN_URL, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code, redirect_uri: redirectUri }) });
  const token = await tokenResponse.json();
  if (!tokenResponse.ok || !token.access_token) throw new Error(token.error_description || 'GitHub did not return an access token.');
  const headers = { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token.access_token}`, 'X-GitHub-Api-Version': '2022-11-28' };
  const [profileResponse, emailsResponse] = await Promise.all([fetch('https://api.github.com/user', { headers }), fetch('https://api.github.com/user/emails', { headers })]);
  const profile = await profileResponse.json();
  const emails = await emailsResponse.json();
  if (!profileResponse.ok || !profile?.id || !profile?.login) throw new Error(profile.message || 'GitHub identity response is incomplete.');
  const primary = Array.isArray(emails) && (emails.find(email => email.primary && email.verified) || emails.find(email => email.verified));
  const email = primary?.email;
  if (!email) throw new Error('GitHub did not provide a verified email. Verify an email address and grant the user:email permission.');
  return { avatarUrl: profile.avatar_url || '', id: String(profile.id), login: profile.login.toLowerCase(), email: email.toLowerCase(), name: profile.name || profile.login };
}
