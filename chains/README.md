# Directory layout

- `testnet/xitcoin-testnet.json`: the public testnet.
- `mainnet/xitchain.json`: the mainnet, served once it is open.

A build serves one network, chosen by `VITE_XITCOIN_NETWORK` (`testnet` by
default, or `mainnet`), whatever the host name. The same endpoints and chain
IDs are pinned in `src/libs/xitcoinNetwork.ts`; a test checks that both agree.
