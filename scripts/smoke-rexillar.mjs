import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { SignJWT } from 'jose';

const port = process.env.REXILLAR_SMOKE_PORT || '3197';
const origin = 'http://127.0.0.1:' + port;
const secret = randomBytes(32).toString('hex');
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', port], {
  env: { ...process.env, SESSION_SECRET: secret },
  stdio: 'inherit',
});

async function request(path, cookie) {
  return fetch(origin + path, {
    redirect: 'manual',
    headers: cookie ? { Cookie: cookie } : {},
    signal: AbortSignal.timeout(3000),
  });
}

try {
  let ready;
  let startupError;
  for (let i = 0; i < 40; i++) {
    if (server.exitCode !== null) throw new Error('Next.js exited during startup.');
    try { ready = await request('/'); } catch (error) { startupError = error.cause?.code || error.message; }
    if (ready?.ok) break;
    await delay(250);
  }
  assert.ok(ready?.ok, 'Production server did not respond: ' + (ready?.status ?? startupError));

  const token = await new SignJWT({ githubLogin: 'rexillar-smoke-user' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer('ops')
    .setAudience('ops-web')
    .setSubject('000000000000000000000001')
    .setExpirationTime('10m')
    .sign(new TextEncoder().encode(secret));
  const cookie = 'ops_session=' + token;

  for (const [path, destination] of [['/calendar', '/hq'], ['/today', '/hq'], ['/gate', '/hq'], ['/tasks?inbox=1', '/personal'], ['/hq', '/login']]) {
    const response = await request(path);
    assert.equal(response.status, 307, path);
    assert.equal(new URL(response.headers.get('location'), origin).pathname, destination, path);
    console.log(path + ' → ' + destination);
  }

  assert.equal((await request('/api/calendar-plans', cookie)).status, 404);
  assert.equal((await request('/api/search?q=project', cookie)).status, 404);
  assert.equal((await request('/api/tasks')).status, 401);
  assert.equal((await request('/api/personal/notes')).status, 401);
  console.log('Legacy APIs retired; private APIs require a session.');

  const oldCalendar = await request('/calendar', cookie);
  assert.equal(oldCalendar.status, 307);
  assert.equal(new URL(oldCalendar.headers.get('location'), origin).pathname, '/hq');
  const overview = await request('/hq', cookie);
  assert.equal(overview.status, 200);
  assert.match(await overview.text(), /operational queues/i);

  const personal = await request('/personal', cookie);
  assert.equal(personal.status, 200);
  const html = await personal.text();
  assert.match(html, /Your private tasks and notes/);
  assert.doesNotMatch(html, /Weekly targeted allocation|Work &amp; Study Distribution/);
  console.log('Personal renders through the authenticated shell.');

  const demo = await request('/demo');
  assert.equal(demo.status, 200);
  assert.match(await demo.text(), /ISOLATED PRODUCT DEMO/);
  console.log('Public simulation remains available.');
} finally {
  if (server.exitCode === null) {
    const exited = once(server, 'exit');
    server.kill();
    await exited;
  }
}
