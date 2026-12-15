<script setup lang="ts">
import { NETWORK, evmWalletParameters, isTestnet, isXitcoinChain } from '@/libs/xitcoinNetwork';
import { walletPublicName } from '@/libs/explorerPresentation';
import { onMounted, ref } from 'vue';
import {
  useDashboard,
  useBlockchain,
} from '@/stores';
import type { ChainConfig } from '@/types/chaindata';
import { NetworkType } from '@/types/chaindata';
import { CosmosRestClient } from '@/libs/client';

const error = ref('');
const conf = ref('');
const pageRevision = 'xitcoin-wallet-helper-v4';
const dashboard = useDashboard();
const selected = ref({} as ChainConfig);
const wallet = ref('keplr');
const chains = ref([] as ChainConfig[]);

// A build serves one network: only that network is offered to wallets.
onMounted(async () => {
  const config = await dashboard.loadLocalConfig(isTestnet ? NetworkType.Testnet : NetworkType.Mainnet);
  chains.value = Object.values<ChainConfig>(config);
  const current = useBlockchain().current;
  selected.value = chains.value.find((chain) => chain.chainName === current?.chainName) || chains.value[0] || ({} as ChainConfig);
  await onchange();
});

async function onchange() {
  error.value = '';
  if (!selected.value?.chainName) {
    conf.value = '';
    return;
  }

  try {
    wallet.value === 'keplr' ? await initParamsForKeplr() : initParamsForMetamask();
  } catch (cause) {
    conf.value = '';
    error.value = cause instanceof Error ? cause.message : 'Unable to load wallet parameters';
  }
}

async function initParamsForKeplr() {
  const chain = selected.value;
  if (!chain.endpoints?.rest?.at(0)) throw new Error('REST endpoint is not configured');
  const client = CosmosRestClient.newDefault(chain.endpoints.rest?.at(0)?.address || '');
  const b = await client.getBaseBlockLatest();
  const chainid = b.block.header.chain_id;

  const gasPriceStep = chain.keplrPriceStep || {
    low: 0.01,
    average: 0.025,
    high: 0.03,
  };
  const coinDecimals =
    chain.assets[0].denom_units.find((x) => x.denom === chain.assets[0].symbol.toLowerCase())?.exponent || 6;
  conf.value = JSON.stringify(
    {
      chainId: chainid,
      chainName: walletPublicName(chain),
      rpc: chain.endpoints?.rpc?.at(0)?.address,
      rest: chain.endpoints?.rest?.at(0)?.address,
      bip44: {
        coinType: Number(chain.coinType),
      },
      coinType: Number(chain.coinType),
      bech32Config: {
        bech32PrefixAccAddr: chain.bech32Prefix,
        bech32PrefixAccPub: `${chain.bech32Prefix}pub`,
        bech32PrefixValAddr: `${chain.bech32Prefix}valoper`,
        bech32PrefixValPub: `${chain.bech32Prefix}valoperpub`,
        bech32PrefixConsAddr: `${chain.bech32Prefix}valcons`,
        bech32PrefixConsPub: `${chain.bech32Prefix}valconspub`,
      },
      currencies: [
        {
          coinDenom: chain.assets[0].symbol,
          coinMinimalDenom: chain.assets[0].base,
          coinDecimals,
          coinGeckoId: chain.assets[0].coingecko_id || undefined,
        },
      ],
      feeCurrencies: [
        {
          coinDenom: chain.assets[0].symbol,
          coinMinimalDenom: chain.assets[0].base,
          coinDecimals,
          coinGeckoId: chain.assets[0].coingecko_id || undefined,
          gasPriceStep,
        },
      ],
      gasPriceStep,
      stakeCurrency: {
        coinDenom: chain.assets[0].symbol,
        coinMinimalDenom: chain.assets[0].base,
        coinDecimals,
        coinGeckoId: chain.assets[0].coingecko_id || undefined,
      },
      features: chain.keplrFeatures || [],
    },
    null,
    '\t'
  );
}

function initParamsForMetamask() {
  conf.value = JSON.stringify(evmWalletParameters(), null, '\t');
}

async function suggest() {
  error.value = '';
  if (!conf.value) return;

  if (wallet.value === 'keplr') {
    // @ts-ignore
    if (window.keplr) {
      // @ts-ignore
      window.keplr.experimentalSuggestChain(JSON.parse(conf.value)).catch((cause: unknown) => {
        error.value = cause instanceof Error ? cause.message : String(cause);
      });
    } else {
      error.value = 'Keplr is not available in this browser';
    }
    return;
  }

  const ethereum = (
    window as typeof window & {
      ethereum?: {
        request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      };
    }
  ).ethereum;

  if (!ethereum) {
    error.value = 'Metamask is not available in this browser';
    return;
  }

  try {
    await ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [JSON.parse(conf.value)],
    });
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : String(cause);
  }
}

</script>

<template>
  <div :data-revision="pageRevision" class="rounded bg-base-100 p-4 text-center">
    <div class="grid grid-cols-1 gap-4 text-left">
      <label class="form-control w-full">
        <span class="label-text mb-2">Chain</span>
        <select v-model="selected" class="select select-bordered w-full" @change="onchange">
          <option v-for="c in chains" :key="c.chainName" :value="c">
            {{ c.prettyName || c.chainName }}
          </option>
        </select>
      </label>
    </div>

    <div class="mt-4 flex items-center justify-center gap-6">
      <label class="flex cursor-pointer items-center gap-2">
        <input v-model="wallet" type="radio" value="keplr" class="radio radio-bordered" @change="onchange" />
        Keplr
      </label>
      <label class="flex cursor-pointer items-center gap-2">
        <input v-model="wallet" type="radio" value="metamask" class="radio radio-bordered" @change="onchange" />
        Metamask
      </label>
    </div>

    <p class="mt-4 text-left" v-if="isXitcoinChain(selected.chainName)">Cosmos chain ID: <strong>{{ NETWORK.chainId }}</strong>. EVM chain ID: <strong>{{ NETWORK.evmChainId }}</strong>. Explorer route: <code>{{ NETWORK.route }}</code>.</p>
    <div class="text-main mt-5">
      <textarea aria-label="Wallet network parameters" v-model="conf" class="textarea textarea-bordered w-full font-mono text-sm" rows="15" readonly></textarea>
    </div>

    <div v-if="error" class="alert alert-error mt-4 text-left" role="alert">
      {{ error }}
    </div>

    <div class="mb-4 mt-4">
      <button
        class="btn btn-primary mr-2 text-white"
        :disabled="!selected.chainName || !conf"
        @click="suggest"
      >
        <span v-if="wallet === 'keplr'">Suggest {{ selected.prettyName || selected.chainName }} to Keplr</span>
        <span v-else>Add {{ NETWORK.name }} to Metamask</span>
      </button>

      <div class="mt-4 text-sm text-base-content/70">
        <span v-if="wallet === 'keplr'">
          If the chain is not officially supported by Keplr, submit these parameters to enable it.
        </span>
        <span v-else>
          Add the Xitcoin EVM network (chain ID {{ NETWORK.evmChainId }}) to Metamask.
        </span>
      </div>
    </div>

  </div>
</template>
