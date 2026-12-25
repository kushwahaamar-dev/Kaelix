import * as path from "node:path";
import { pathToFileURL } from "node:url";

type RealClientConfig = {
  contractAddress: string;
  network: "preprod" | "undeployed";
  indexer: string;
  indexerWS: string;
  proofServer: string;
  attesterKey: string;
  privateStatePassword: string;
  node: string;
  walletSeed?: string;
};

type CircuitCallTx = {
  submitAttestation(commitment: Uint8Array, policyId: Uint8Array, decision: number): Promise<unknown>;
  revokeAttestation(commitment: Uint8Array): Promise<unknown>;
};

function assertSupportedNodeRuntime() {
  const major = Number(process.versions.node.split(".")[0]);

  if (major < 20 || major > 22) {
    throw new Error(
      `Midnight SDK transactions currently require Node 20-22. Current runtime is ${process.version}.`,
    );
  }
}

async function readRealClientConfig({
  requireWallet,
}: {
  requireWallet: boolean;
}): Promise<RealClientConfig> {
  const { readMidnightConfig } = await import("../../../scripts/midnight/config");
  const contractAddress = process.env.NEXT_PUBLIC_MIDNIGHT_CONTRACT_ADDRESS;

  if (!contractAddress) {
    throw new Error("NEXT_PUBLIC_MIDNIGHT_CONTRACT_ADDRESS is not configured.");
  }

  const config = readMidnightConfig({ requireSecrets: requireWallet });

  if (requireWallet && !config.walletSeed) {
    throw new Error("MIDNIGHT_WALLET_SEED is required for server-side Midnight transactions.");
  }

  return { ...config, contractAddress };
}

async function withCircuitCallTx<T>(fn: (callTx: CircuitCallTx) => Promise<T>): Promise<T> {
  const config = await readRealClientConfig({ requireWallet: true });
  const walletSeed = config.walletSeed!;

  assertSupportedNodeRuntime();
  const [{ createCircuitCallTxInterface }, { createProviders, createWallet, loadCompiledContract }] =
    await Promise.all([
      import("@midnight-ntwrk/midnight-js-contracts"),
      import("../../../scripts/midnight/utils"),
    ]);
  const walletContext = await createWallet(walletSeed, config);

  try {
    const providers = await createProviders(walletContext, config);
    const compiledContract = await loadCompiledContract(config);
    const callTx = createCircuitCallTxInterface(
      providers as never,
      compiledContract as never,
      config.contractAddress,
      "kaelixGuardState",
    ) as unknown as CircuitCallTx;

    return await fn(callTx);
  } finally {
    await walletContext.wallet.stop();
  }
}

export async function submitRealAttestation({
  commitment,
  policyId,
  decision,
}: {
  commitment: Uint8Array;
  policyId: Uint8Array;
  decision: number;
}) {
  return withCircuitCallTx((callTx) => callTx.submitAttestation(commitment, policyId, decision));
}

export async function verifyRealAttestation(commitment: Uint8Array) {
  const config = await readRealClientConfig({ requireWallet: false });
  assertSupportedNodeRuntime();
  const [{ getPublicStates }, { indexerPublicDataProvider }] = await Promise.all([
    import("@midnight-ntwrk/midnight-js-contracts"),
    import("@midnight-ntwrk/midnight-js-indexer-public-data-provider"),
  ]);
  const publicDataProvider = indexerPublicDataProvider(config.indexer, config.indexerWS);
  const states = await getPublicStates(publicDataProvider, config.contractAddress);
  const contractFile = path.resolve(
    process.cwd(),
    "contracts",
    "managed",
    "kaelix-guard",
    "contract",
    "index.js",
  );
  const moduleUrl = pathToFileURL(contractFile).href;
  const kaelix = (await import(/* webpackIgnore: true */ moduleUrl)) as {
    ledger(state: unknown): {
      attestations: {
        member(key: Uint8Array): boolean;
        lookup(key: Uint8Array): {
          exists: boolean;
          active: boolean;
          attester: Uint8Array;
          policyId: Uint8Array;
          decision: number;
          createdAt: bigint;
        };
      };
    };
  };
  const ledger = kaelix.ledger(states.contractState.data);

  if (!ledger.attestations.member(commitment)) {
    return null;
  }

  return ledger.attestations.lookup(commitment);
}

export async function revokeRealAttestation(commitment: Uint8Array) {
  return withCircuitCallTx((callTx) => callTx.revokeAttestation(commitment));
}
