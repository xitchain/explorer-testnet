// Writes src/plugins/icons.json with the icons the pages use, so that no page
// asks another site for them. Usage: node scripts/vendor-icons.mjs
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { usedIcons } from './used-icons.mjs';

const SETS = {
  mdi: ['1.2.3', 'O3cLwbDOK7NNDf2ihaQOH5F9JglnulNDFV7WprU2dSoZu3h3cWH//h74uQAB87brHmvFVxIOkuBX2sZSzYhScg=='],
  zondicons: ['1.2.2', 'P7Q5civk4vxha2OWUqL0lzJhHnkEL902WhJFPiqAb94rRBQIO4U88e3ag3UH5gstulYHGKVPocIPTk4c+yDacw=='],
};

const used = usedIcons();
const collections = [];
for (const [prefix, [version, sha512]] of Object.entries(SETS)) {
  const work = mkdtempSync(join(tmpdir(), 'icons-'));
  try {
    const url = `https://registry.npmjs.org/@iconify-json/${prefix}/-/${prefix}-${version}.tgz`;
    const archive = Buffer.from(await (await fetch(url)).arrayBuffer());
    if (createHash('sha512').update(archive).digest('base64') !== sha512)
      throw new Error(`The downloaded ${prefix} package is not the expected one`);
    writeFileSync(join(work, 'icons.tgz'), archive);
    execFileSync('tar', ['-xzf', join(work, 'icons.tgz'), '-C', work]);
    const set = JSON.parse(readFileSync(join(work, 'package/icons.json'), 'utf8'));
    const icons = {};
    for (const name of used[prefix] ?? []) {
      const { parent, ...changes } = set.aliases?.[name] ?? {};
      const icon = set.icons[name] ?? (parent && { ...set.icons[parent], ...changes });
      if (!icon?.body) throw new Error(`Unknown icon ${prefix}:${name}`);
      icons[name] = icon;
    }
    collections.push({ prefix, icons, width: set.width ?? 16, height: set.height ?? 16 });
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
const target = fileURLToPath(new URL('../src/plugins/icons.json', import.meta.url));
writeFileSync(target, `${JSON.stringify(collections, null, 1)}\n`);
console.log(collections.map(({ prefix, icons }) => `${prefix}: ${Object.keys(icons).length}`).join(', '));
