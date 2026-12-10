const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { setTimeout: delay } = require('node:timers/promises');
const mongoose = require('mongoose');

test('legacy and new contributors require an administrator decision', async () => {
  const port = Number(process.env.TEST_MONGO_PORT || 27017);
  assert.ok(Number.isInteger(port) && port > 0 && port <= 65535);
  const database = 'admission_test_' + randomBytes(12).toString('hex');
  const uri = 'mongodb://127.0.0.1:' + port + '/' + database;
  const connection = await mongoose.createConnection(uri, { serverSelectionTimeoutMS: 5000 }).asPromise();
  const members = connection.collection('workspacemembers');
  const secret = randomBytes(32).toString('hex');
  const adminEmail = 'admin@example.invalid';
  const base = 'http://127.0.0.1:3202';
  const server = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'start', '-p', '3202', '-H', '127.0.0.1'], {
    stdio: 'inherit', env: { ...process.env, MONGODB_URI: uri, SESSION_SECRET: secret, REXILLAR_ADMIN_EMAILS: adminEmail }
  });
  async function session(id, login, email, verified) {
    const { SignJWT } = await import('jose');
    return new SignJWT({ githubLogin: login, email, githubEmailVerified: verified }).setSubject(id.toString())
      .setIssuer('ops').setAudience('ops-web').setExpirationTime('5m').setProtectedHeader({ alg: 'HS256' }).sign(Buffer.from(secret));
  }
  function request(path, token, body) {
    return fetch(base + path, { method: body ? 'POST' : 'GET',
      headers: { cookie: 'ops_session=' + token, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  }
  try {
    for (let i = 0; i < 80; i++) {
      try { if ((await fetch(base)).ok) break; } catch {}
      await delay(250);
    }
    const legacyId = new mongoose.Types.ObjectId();
    await members.insertOne({ userId: legacyId, role: 'CONTRIBUTOR', githubLogin: 'legacy' });
    const legacy = await session(legacyId, 'legacy', 'legacy@example.invalid', true);
    const newcomer = await session(new mongoose.Types.ObjectId(), 'newcomer', 'new@example.invalid', true);
    const adminId = new mongoose.Types.ObjectId();
    const admin = await session(adminId, 'admin', adminEmail, true);
    const projects = '/api/hq/projects';
    const admissions = '/api/hq/admissions';
    assert.equal((await request(projects, legacy)).status, 403);
    assert.equal((await request(projects, newcomer)).status, 403);
    const list = await request(admissions, admin);
    assert.equal(list.status, 200);
    const { pending } = await list.json();
    assert.equal(pending.length, 2);
    const id = pending.find(row => row.githubLogin === 'legacy')._id;
    assert.equal((await request(admissions, admin, { id })).status, 200);
    assert.equal((await request(projects, legacy)).status, 200);
    assert.equal((await request(admissions, legacy)).status, 403);
    assert.equal((await request('/api/rexillar/messages?channel=maintainers', legacy)).status, 403);
    assert.equal((await request('/api/rexillar/messages', legacy, { channel: 'maintainers', body: 'Test note' })).status, 403);
    const maintainerId = new mongoose.Types.ObjectId();
    await members.insertOne({ userId: maintainerId, role: 'MAINTAINER', githubLogin: 'maintainer' });
    const maintainer = await session(maintainerId, 'maintainer', 'maintainer@example.invalid', true);
    assert.equal((await request('/api/rexillar/messages?channel=maintainers', maintainer)).status, 200);
    assert.equal((await request(admissions, maintainer)).status, 403);
    assert.equal((await request(projects, newcomer)).status, 403);
    assert.equal((await members.findOne({ userId: legacyId })).approvedBy.toString(), adminId.toString());
  } finally {
    if (server.exitCode === null) { const stopped = once(server, 'exit'); server.kill(); await stopped; }
    await connection.dropDatabase();
    await connection.close();
  }
});
