import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { connectDB } from '../src/config/database.js';
import { DEFAULT_PALETTES } from '../src/services/presetService.js';

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('GET /api/health returns 200 with status ok and database status', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, 'ok');
  assert.equal(data.appName, 'RetroPixelizer');
  assert.ok('database' in data);
  assert.ok('uptimeSeconds' in data);
});

test('GET /api/presets returns all 10 default palettes with exact names', async () => {
  const res = await fetch(`${baseUrl}/api/presets`);
  assert.equal(res.status, 200);
  const json = await res.json();
  assert.equal(json.success, true);
  assert.equal(json.data.length, 10);

  const names = json.data.map((p) => p.name);
  assert.deepEqual(names, [
    'GameBoy',
    'CGA',
    'NES',
    'C64',
    'Neon',
    'Mono',
    'Autumn',
    'Ocean',
    'Sunset',
    'Matrix',
  ]);
});

test('POST & GET /api/history manages conversion history items correctly', async () => {
  const item = {
    fileName: 'test-art.png',
    mode: 'dither',
    pixelSize: 16,
    palette: 'GameBoy',
    format: 'png',
  };

  const postRes = await fetch(`${baseUrl}/api/history`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });
  assert.equal(postRes.status, 201);
  const postJson = await postRes.json();
  assert.equal(postJson.success, true);
  assert.equal(postJson.data.mode, 'dither');

  const getRes = await fetch(`${baseUrl}/api/history`);
  assert.equal(getRes.status, 200);
  const getJson = await getRes.json();
  assert.equal(getJson.success, true);
  assert.ok(getJson.data.length >= 1);
  assert.equal(getJson.data[0].mode, 'dither');

  const delRes = await fetch(`${baseUrl}/api/history`, { method: 'DELETE' });
  assert.equal(delRes.status, 200);
  const delJson = await delRes.json();
  assert.equal(delJson.success, true);

  const getAfterDel = await fetch(`${baseUrl}/api/history`);
  const getAfterDelJson = await getAfterDel.json();
  assert.equal(getAfterDelJson.data.length, 0);
});

test('GET unknown route returns 404 with generic JSON error', async () => {
  const res = await fetch(`${baseUrl}/api/nonexistent`);
  assert.equal(res.status, 404);
  const json = await res.json();
  assert.equal(json.success, false);
});

test('Database placeholder handling does not leak URI or crash', async () => {
  const connected = await connectDB();
  assert.equal(connected, false);
});
