import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Icon names written in the sources and in the wallet widget: "mdi:wallet" or
// "mdi-wallet".
export function usedIcons() {
  const used = {};
  for (const folder of ['../src/', '../public/vendor/']) {
    const root = fileURLToPath(new URL(folder, import.meta.url));
    for (const file of readdirSync(root, { recursive: true })) {
      if (!/\.(vue|ts|tsx|js)$/.test(file)) continue;
      for (const [, prefix, name] of readFileSync(root + file, 'utf8').matchAll(/["'`](mdi|zondicons)[:-]([a-z0-9-]+)["'`]/g))
        (used[prefix] ??= new Set()).add(name);
    }
  }
  return Object.fromEntries(Object.entries(used).map(([prefix, names]) => [prefix, [...names].sort()]));
}
