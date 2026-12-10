export function validateDocPath(rawPath: unknown): string | null {
  const cleaned = String(rawPath || '').trim().replace(/^\/+/, '');
  if (!cleaned || cleaned.includes('..') || cleaned.includes('\\')) return null;
  if (cleaned === 'README.md') return cleaned;
  if (/^docs\/[a-zA-Z0-9_.\-\/]+\.md$/.test(cleaned)) return cleaned;
  return null;
}
