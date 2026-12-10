const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { setTimeout: delay } = require('node:timers/promises');

test('production public pages and demo entry work without provider credentials', async () => {
  const port = '3199';
  const base = 'http://127.0.0.1:' + port;
  const server = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'start', '-p', port, '-H', '127.0.0.1'], { stdio: 'inherit' });
  try {
    let ready = false;
    for (let attempt = 0; attempt < 80; attempt++) {
      assert.equal(server.exitCode, null, 'Server exited before the test');
      try { ready = (await fetch(base)).ok; } catch {}
      if (ready) break;
      await delay(250);
    }
    assert.ok(ready, 'Server failed to become ready');
    for (const [path, marker] of [['/', 'Explore demo'], ['/demo', 'ISOLATED PRODUCT DEMO'], ['/login', 'Continue with GitHub']]) {
      const response = await fetch(base + path, { redirect: 'manual' });
      assert.equal(response.status, 200, path);
      assert.ok((await response.text()).includes(marker), path);
    }
  } finally {
    if (server.exitCode === null) {
      const exit = once(server, 'exit');
      server.kill();
      await exit;
    }
  }
});
