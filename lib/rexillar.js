import crypto from 'crypto';
import WorkspaceMember from '@/models/WorkspaceMember';

export const REXILLAR_ORG = 'Rexillar';
export async function memberFor(session) {
  if (session.workspaceMember) return session.workspaceMember;
  const admins = (process.env.REXILLAR_ADMIN_EMAILS || '').split(',').map(email => email.trim().toLowerCase()).filter(Boolean);
  const bootstrap = session.githubEmailVerified && admins.includes(String(session.email).toLowerCase());
  let member = await WorkspaceMember.findOne({ userId: session.userId });
  if (!member || (bootstrap && member.role !== 'ADMIN') || (session.githubLogin && member.githubLogin !== session.githubLogin)) {
    const update = { $setOnInsert: { userId: session.userId }, $set: {} };
    if (session.githubLogin) update.$set.githubLogin = session.githubLogin;
    if (bootstrap) update.$set.role = 'ADMIN';
    member = await WorkspaceMember.findOneAndUpdate({ userId: session.userId }, update, { new: true, upsert: true, setDefaultsOnInsert: true });
  }
  if (member.role === 'MAINTAINER' || (member.role === 'ADMIN' && bootstrap) || (member.role === 'CONTRIBUTOR' && member.approvedAt)) return member;
  const error = new Error('Workspace access requires administrator approval.');
  error.code = 'APPROVAL_REQUIRED';
  throw error;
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
