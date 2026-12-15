import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url));

test('pages only run programs served with the explorer', () => {
  const html = read('index.html').toString();
  const scripts = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(scripts.length, 2);
  for (const src of scripts) assert.match(src, /^\/(?!\/)/);
  // The widget compiles its signature library from WebAssembly.
  assert.match(html, /script-src 'self' 'wasm-unsafe-eval';/);
  assert.match(html, /style-src 'self' 'unsafe-inline';/);
  assert.doesNotMatch(read('src/style.css').toString(), /https?:\/\//);
});

test('the wallet widget is the reviewed copy and shows our own pictures', () => {
  const folder = 'public/vendor/ping-widget-0.3.12/';
  const lines = read(`${folder}SHA256SUMS`).toString().trim().split('\n');
  assert.equal(lines.length, 5);
  for (const line of lines) {
    const [sum, file] = line.split('  ');
    const code = read(folder + file);
    assert.equal(createHash('sha256').update(code).digest('hex'), sum, file);
    assert.doesNotMatch(code.toString(), /ping\.pub\/logos|assets\.leapwallet\.io\/logos/);
  }
  for (const name of ['keplr.webp', 'ledger.webp', 'metamask.webp', 'fallback.svg'])
    assert.ok(read(`public/assets/wallets/${name}`).length > 0, name);
});
