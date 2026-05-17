# Midnight Deployment Notes

Kaelix ships with an explicit local mode and a Compact contract source file. It does not display a fake connected wallet or fake network transaction.

## Contract

Source: `src/contracts/KaelixGuard.compact`

Public state:

- `attestations: Map<Bytes<32>, Attestation>`
- `blockRound: Counter`

Circuits:

- `submitAttestation`
- `verifyAttestation`
- `revokeAttestation`

## Local Demo Mode

When `NEXT_PUBLIC_MIDNIGHT_CONTRACT_ADDRESS` is empty, the frontend uses `LocalAttestationStore`. This mirrors contract rules for:

- duplicate commitment prevention
- original-attester-only revoke
- verifier status

## Hackathon Local Deployment

Kaelix was deployed to the official Midnight local `undeployed` network.

```txt
Contract: 374ab07d51e691553ad0102a63cefd5ac2a94f64bb3bff100f45f78fa1576cf1
Node: http://127.0.0.1:9944
Indexer: http://127.0.0.1:8088/api/v3/graphql
Proof server: http://127.0.0.1:6300
```

Run the app with Node 22:

```bash
npm run dev:node22 -- --hostname 127.0.0.1 --port 3002
```

The API attempts the real Midnight transaction path when a contract address is configured. If the Next.js runtime cannot load the Midnight SDK native LevelDB dependency, it falls back to the local Midnight-compatible store so judges can complete the demo without a 500 error.

## Production / Preprod Steps

1. Install the current Compact compiler for the Midnight network release.
2. Compile the contract:

```bash
npm run compile:midnight
```

3. Use the generated Midnight.js bindings in `contracts/managed/kaelix-guard`.
4. Deploy with a funded Midnight preprod/testnet wallet using Node 20-22.
5. Set:

```bash
NEXT_PUBLIC_MIDNIGHT_NETWORK=preprod
NEXT_PUBLIC_MIDNIGHT_CONTRACT_ADDRESS=<deployed-contract-address>
MIDNIGHT_NODE_URL=<node-url>
MIDNIGHT_INDEXER_URL=<indexer-url>
```

6. Submit and query through the API routes:

```ts
POST /api/attestations/submit
GET /api/attestations/verify?commitment=<hex>
POST /api/attestations/revoke
```

7. Keep local fallback mode for judges without a wallet.

## Why This Is Split

Midnight network tooling requires the correct Node runtime, proof server, wallet seed, preprod funds, and DUST. Kaelix keeps the product path working locally while switching to real Preprod mode when those values are configured. During final testing, Preprod faucet submissions returned backend transaction errors, so the reliable submission target is the official local Midnight network.
