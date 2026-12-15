// Copies the published wallet widget into public/vendor, so that no page loads
// a program from another site. Usage: node scripts/vendor-wallet-widget.mjs
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transform } from 'esbuild';

const VERSION = '0.3.12';
const TARBALL = `https://registry.npmjs.org/@ping-pub/widget/-/widget-${VERSION}.tgz`;
const SHA512 =
  'PLR5LFfrbwdNgkcDF2CyR/9kh0XpZg1Ox0qaVLtbXYLrl283cg8g/+7ALvdp+EXiuj2u69AhG1PXCbFqy9LJxw==';
const FILES = [
  'widget.js',
  'main-38c9029b.js',
  'query.lcd-de494f2b.js',
  'query.rpc.Query-d4ab31fe.js',
  'tx.rpc.msg-7c605378.js',
];
// The only change made to the published code: the pictures of the wallets.
const PICTURES = {
  'https://ping.pub/logos/keplr-logo.svg': '/assets/wallets/keplr.webp',
  'https://ping.pub/logos/ledger.webp': '/assets/wallets/ledger.webp',
  'https://ping.pub/logos/metamask.png': '/assets/wallets/metamask.webp',
  'https://assets.leapwallet.io/logos/leap-cosmos-logo.svg': '/assets/wallets/fallback.svg',
};

const target = fileURLToPath(new URL(`../public/vendor/ping-widget-${VERSION}/`, import.meta.url));
const work = mkdtempSync(join(tmpdir(), 'ping-widget-'));
try {
  const archive = Buffer.from(await (await fetch(TARBALL)).arrayBuffer());
  if (createHash('sha512').update(archive).digest('base64') !== SHA512)
    throw new Error('The downloaded package is not the expected one');
  writeFileSync(join(work, 'widget.tgz'), archive);
  execFileSync('tar', ['-xzf', join(work, 'widget.tgz'), '-C', work]);

  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  const missing = new Set(Object.keys(PICTURES));
  const sums = [];
  for (const file of FILES) {
    let code = readFileSync(join(work, 'package/dist', file), 'utf8');
    for (const [remote, local] of Object.entries(PICTURES)) {
      if (code.includes(remote)) missing.delete(remote);
      code = code.replaceAll(remote, local);
    }
    const out = (await transform(code, { minifyWhitespace: true, legalComments: 'eof', target: 'es2022' })).code;
    writeFileSync(join(target, file), out);
    sums.push(`${createHash('sha256').update(out).digest('hex')}  ${file}`);
  }
  if (missing.size) throw new Error(`Pictures not found: ${[...missing].join(', ')}`);
  writeFileSync(join(target, 'LICENSE'), readFileSync(join(work, 'package/LICENSE')));
  writeFileSync(join(target, 'SHA256SUMS'), sums.join('\n') + '\n');
} finally {
  rmSync(work, { recursive: true, force: true });
}
