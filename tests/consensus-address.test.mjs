import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { consensusPubkeyToHexAddress } from '../src/libs/address.ts';

test('ML-DSA-65 and Ed25519 consensus keys give the address used in block signatures', () => {
  for (const [type, size] of [['mldsa65', 1952], ['ed25519', 32]]) {
    const key = Buffer.alloc(size, 7);
    const expected = createHash('sha256').update(key).digest('hex').slice(0, 40).toUpperCase();
    assert.equal(consensusPubkeyToHexAddress({ '@type': `/cosmos.crypto.${type}.PubKey`, key: key.toString('base64') }), expected);
  }
});
