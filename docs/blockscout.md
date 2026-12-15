# Xitcoin EVM explorer operations

The public EVM explorer is <https://evm-explorer-testnet.xitchain.com> on EVM chain
`101090` (`0x18ae2`), using XTC with 18 decimals.

It is operated apart from this site, from
[explorer-evm-testnet](https://github.com/xitchain/explorer-evm-testnet): the
Compose file, the images and the deployment notes are there. Nothing in this
repository starts or changes it.

- The index starts at EVM block 1.
- The RPC does not expose trace methods, so internal transactions are not
  indexed. The completion flag the backend reports for them is not proof that
  every internal call is recorded.
- The home page chart counts transactions, not XTC.

`scripts/verify-blockscout-production.sh` is a read-only check of the chain ID,
the indexing state and one reference transaction.
