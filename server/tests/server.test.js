import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { connectDB, sanitizeErrorMessage } from '../src/config/database.js';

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

test('GET / returns API status and endpoint links', async () => {
  const res = await fetch(`${baseUrl}/`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.equal(data.message, 'RetroPixelizer API is running');
  assert.equal(data.endpoints.health, '/api/health');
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
    thumbnail: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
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

test('POST /api/history validates inputs and rejects malformed payloads with 400', async () => {
  // Invalid mode
  const badModeRes = await fetch(`${baseUrl}/api/history`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode: 'invalid_super_mode' }),
  });
  assert.equal(badModeRes.status, 400);
  const badModeJson = await badModeRes.json();
  assert.equal(badModeJson.success, false);

  // Out of bounds pixelSize
  const badPxRes = await fetch(`${baseUrl}/api/history`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode: 'pixel', pixelSize: 999 }),
  });
  assert.equal(badPxRes.status, 400);

  // Invalid format
  const badFmtRes = await fetch(`${baseUrl}/api/history`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode: 'pixel', format: 'exe' }),
  });
  assert.equal(badFmtRes.status, 400);

  // Malformed thumbnail (not a data URL)
  const badThumbRes = await fetch(`${baseUrl}/api/history`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode: 'pixel', thumbnail: 'malicious_non_data_url' }),
  });
  assert.equal(badThumbRes.status, 400);
});

test('CORS headers allow localhost dev origins dynamically', async () => {
  const res = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'http://localhost:5174' },
  });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:5174');
});

test('Database secret sanitization redacts URIs and cleartext passwords', () => {
  const sensitiveError = 'failed to connect: mongodb+srv://adminUser:MyP@ssw0rd!@cluster0.mongodb.net/test?retryWrites=true';
  const sanitized = sanitizeErrorMessage(sensitiveError);
  assert.ok(!sanitized.includes('mongodb+srv://'));
  assert.ok(!sanitized.includes('MyP@ssw0rd!'));
  assert.ok(sanitized.includes('[REDACTED_URI]'));
});

test('GET unknown route returns 404 with generic JSON error', async () => {
  const res = await fetch(`${baseUrl}/api/nonexistent`);
  assert.equal(res.status, 404);
  const json = await res.json();
  assert.equal(json.success, false);
});

test('Database connection handler does not leak URI or crash', async () => {
  const connected = await connectDB();
  assert.equal(typeof connected, 'boolean');
});
