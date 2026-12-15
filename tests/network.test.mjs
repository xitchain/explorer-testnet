import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { NETWORK, NETWORKS, evmWalletParameters, pageDescription, selectNetwork } from '../src/libs/xitcoinNetwork.ts';

const chain = (path) => JSON.parse(fs.readFileSync(new URL(`../chains/${path}`, import.meta.url)));
const files = { testnet: 'testnet/xitcoin-testnet.json', mainnet: 'mainnet/xitchain.json' };

test('a build serves the testnet unless the mainnet is asked for', () => {
  assert.equal(NETWORK, NETWORKS.testnet);
  assert.equal(selectNetwork(), NETWORKS.testnet);
  assert.equal(selectNetwork('mainnet'), NETWORKS.mainnet);
  for (const name of ['Mainnet', 'main', 'devnet', 'toString']) assert.throws(() => selectNetwork(name), /testnet or mainnet/);
});

test('each chain file matches the pinned network, and the two never overlap', () => {
  for (const [mode, file] of Object.entries(files)) {
    const network = NETWORKS[mode];
    const c = chain(file);
    assert.equal(c.chain_name, network.route);
    assert.equal(c.registry_name, network.name);
    assert.equal(c.network_type, mode);
    assert.deepEqual(c.api.map((x) => x.address), [network.rest]);
    assert.deepEqual(c.rpc.map((x) => x.address), [network.rpc]);
    assert.deepEqual(fs.readdirSync(new URL(`../chains/${mode}`, import.meta.url)), [file.split('/')[1]]);
  }
  const mainnet = JSON.stringify([NETWORKS.mainnet, chain(files.mainnet)]);
  assert.doesNotMatch(mainnet.replace('"mode":"mainnet"', ''), /testnet|101090|faucet/i);
  for (const field of ['route', 'chainId', 'evmChainId', 'rest', 'rpc', 'evmRpc', 'evmExplorer']) {
    assert.notEqual(NETWORKS.mainnet[field], NETWORKS.testnet[field]);
  }
  const { api, rpc, grpc, logo, chain_name, registry_name, network_type, faucet, assets, ...shared } = chain(files.testnet);
  for (const [key, value] of Object.entries(shared)) assert.deepEqual(chain(files.mainnet)[key], value, key);
});

test('wallet parameters and page text name the right network', () => {
  assert.equal(evmWalletParameters().chainId, '0x18ae2');
  assert.deepEqual(evmWalletParameters(NETWORKS.mainnet), {
    chainId: '0x18ae0',
    chainName: 'Xitchain',
    nativeCurrency: { name: 'Xitcoin', symbol: 'XTC', decimals: 18 },
    rpcUrls: ['https://evm-rpc.xitchain.com'],
    blockExplorerUrls: ['https://evm-explorer.xitchain.com'],
  });
  assert.match(pageDescription(NETWORKS.mainnet), /Xitchain, Cosmos chain ID xitcoin and EVM chain ID 101088/);
});

test('no page names a network by itself', () => {
  const pinned = /xitcoin-testnet-pq|xitcoin-testnet'|101090|101088|101089|0x18ae|testnet\.xitchain\.com/;
  const walk = (directory) => fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(`${directory}/${entry.name}`) : [`${directory}/${entry.name}`]);
  for (const file of [...walk('src'), 'index.html'].filter((path) => /\.(vue|ts|html)$/.test(path) && !path.endsWith('xitcoinNetwork.ts'))) {
    assert.doesNotMatch(fs.readFileSync(file, 'utf8'), pinned, file);
  }
});
