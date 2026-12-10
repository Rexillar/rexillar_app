import crypto from 'crypto';
import WorkspaceMember from '@/models/WorkspaceMember';

export const REXILLAR_ORG = 'Rexillar';
export async function memberFor(session) {
  const admins = (process.env.REXILLAR_ADMIN_EMAILS || '').split(',').map(v => v.trim().toLowerCase()).filter(Boolean);
  const isAdmin = admins.includes(String(session.email).toLowerCase());
  const update = isAdmin
    ? { $set: { role: 'ADMIN', ...(session.githubLogin ? { githubLogin: session.githubLogin } : {}) } }
    : { $setOnInsert: { role: 'CONTRIBUTOR' }, ...(session.githubLogin ? { $set: { githubLogin: session.githubLogin } } : {}) };
  return WorkspaceMember.findOneAndUpdate({ userId: session.userId }, update, { new: true, upsert: true, setDefaultsOnInsert: true });
}
export async function requireMaintainer(session) {
  const member = await memberFor(session);
  if (!['ADMIN', 'MAINTAINER'].includes(member.role)) throw new Error('Maintainer permission required.');
  return member;
}
function githubToken() { return process.env.REXILLAR_GITHUB_TOKEN || process.env.GITHUB_TOKEN || ''; }
export async function github(path, options = {}) {
  const token = githubToken();
  if (!token) throw new Error('GitHub App access is not configured. Set a short-lived server-side REXILLAR_GITHUB_TOKEN for the installed app.');
  const response = await fetch(`https://api.github.com${path}`, { ...options, headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28', ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `GitHub request failed (${response.status})`);
  return data;
}
export function webhookValid(raw, signature) {
  const secret = process.env.REXILLAR_GITHUB_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const expected = `sha256=${crypto.createHmac('sha256', secret).update(raw).digest('hex')}`;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}
