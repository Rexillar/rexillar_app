const root = 'https://api.github.com';

export const sections = {
  architecture: 'Architecture', git: 'Git history', docs: 'Documentation', issues: 'Issues',
  pulls: 'Pull requests', releases: 'Releases', contributors: 'Contributors', branches: 'Branches',
};

export async function publicJSON(path, signal) {
  const url = new URL(root + path);
  if (url.origin !== root || !/^\/(orgs\/Rexillar\/repos|repos\/Rexillar\/)/.test(url.pathname)) throw new Error('Invalid public GitHub resource.');
  const response = await fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', signal });
  if (!response.ok) throw new Error(response.status === 403 || response.status === 429
    ? 'GitHub temporarily limited public requests. Try again later.' : 'This public GitHub resource is unavailable.');
  return response.json();
}

export async function loadPublicSection(repo, section, path, signal) {
  if (!/^[\w.-]+$/.test(repo) || repo === '.' || repo === '..') throw new Error('Invalid repository.');
  const base = '/repos/Rexillar/' + encodeURIComponent(repo);
  if (section === 'architecture' || section === 'docs') {
    const segments = path ? path.split('/') : [];
    if (segments.some(s => !s || s === '.' || s === '..')) throw new Error('Invalid file path.');
    const suffix = section === 'docs' && !path ? '/readme' : '/contents/' + segments.map(encodeURIComponent).join('/');
    const item = await publicJSON(base + suffix, signal);
    if (Array.isArray(item)) return { files: item.filter(f => ['dir','file'].includes(f.type)).sort((a,b) => Number(b.type === 'dir') - Number(a.type === 'dir') || a.name.localeCompare(b.name)) };
    if (item.encoding !== 'base64' || item.size > 200000) return { message: 'This file is too large to preview or is unavailable as text.' };
    const bytes = Uint8Array.from(atob(item.content), c => c.charCodeAt(0));
    if (bytes.includes(0)) return { message: 'Binary file. Text preview unavailable.' };
    return { text: new TextDecoder().decode(bytes), filename: item.path };
  }
  const paths = { git: 'commits', issues: 'issues', pulls: 'pulls', releases: 'releases', contributors: 'contributors', branches: 'branches' };
  if (!Object.hasOwn(paths, section)) throw new Error('Unknown public view.');
  const data = await publicJSON(base + '/' + paths[section] + '?per_page=50', signal);
  return { rows: data.filter(row => section !== 'issues' || !row.pull_request).map(row => ({
    id: row.id || row.sha || row.name, title: row.title || row.commit?.message?.split('\n')[0] || row.name || row.tag_name || row.login,
    detail: row.body || row.commit?.message || row.commit?.sha || (row.contributions ? row.contributions + ' contributions' : ''),
    meta: row.number ? '#' + row.number : row.sha?.slice(0, 7),
  })) };
}
