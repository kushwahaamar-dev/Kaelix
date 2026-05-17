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

function assertSupportedNodeRuntime() {
  const major = Number(process.versions.node.split(".")[0]);

  if (major > 22) {
    throw new Error(
      `Midnight SDK transactions currently require Node 20-22. Current runtime is ${process.version}.`,
    );
  }
}

function readRealClientConfig({ requireWallet }: { requireWallet: boolean }): RealClientConfig {
  const network = process.env.MIDNIGHT_NETWORK ?? process.env.NEXT_PUBLIC_MIDNIGHT_NETWORK ?? "preprod";

  if (network !== "preprod" && network !== "undeployed") {
    throw new Error(`Unsupported Midnight network "${network}".`);
  }

  const contractAddress = process.env.NEXT_PUBLIC_MIDNIGHT_CONTRACT_ADDRESS;

  if (!contractAddress) {
    throw new Error("NEXT_PUBLIC_MIDNIGHT_CONTRACT_ADDRESS is not configured.");
  }

  if (requireWallet && !process.env.MIDNIGHT_WALLET_SEED) {
    throw new Error("MIDNIGHT_WALLET_SEED is required for server-side Midnight transactions.");
  }

  return {
    contractAddress,
    network,
    indexer:
      process.env.MIDNIGHT_INDEXER_URL ?? "https://indexer.preprod.midnight.network/api/v4/graphql",
    indexerWS:
      process.env.MIDNIGHT_INDEXER_WS_URL ??
      "wss://indexer.preprod.midnight.network/api/v4/graphql/ws",
    proofServer: process.env.MIDNIGHT_PROOF_SERVER_URL ?? "http://127.0.0.1:6300",
    node: process.env.MIDNIGHT_NODE_URL ?? "https://rpc.preprod.midnight.network",
    walletSeed: process.env.MIDNIGHT_WALLET_SEED,
    attesterKey:
      process.env.MIDNIGHT_ATTESTER_KEY_HEX ??
      "70726f6f66616c7068612d67756172642d61747465737465722d6b657930303031",
    privateStatePassword:
      process.env.MIDNIGHT_PRIVATE_STATE_PASSWORD ?? "kaelix-local-private-state",
  };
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
  const config = readRealClientConfig({ requireWallet: true });
  const walletSeed = config.walletSeed;

  if (!walletSeed) {
    throw new Error("MIDNIGHT_WALLET_SEED is required for server-side Midnight transactions.");
  }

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
    );

    return callTx.submitAttestation(commitment, policyId, decision);
  } finally {
    await walletContext.wallet.stop();
  }
}

export async function verifyRealAttestation(commitment: Uint8Array) {
  const config = readRealClientConfig({ requireWallet: false });
  assertSupportedNodeRuntime();
  const [{ getPublicStates }, { indexerPublicDataProvider }] = await Promise.all([
    import("@midnight-ntwrk/midnight-js-contracts"),
    import("@midnight-ntwrk/midnight-js-indexer-public-data-provider"),
  ]);
  const publicDataProvider = indexerPublicDataProvider(config.indexer, config.indexerWS);
  const states = await getPublicStates(publicDataProvider, config.contractAddress);
  const contractPath = "../../../contracts/managed/kaelix-guard/contract/index.js";
  const kaelix = (await import(contractPath)) as {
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
  const config = readRealClientConfig({ requireWallet: true });
  const walletSeed = config.walletSeed;

  if (!walletSeed) {
    throw new Error("MIDNIGHT_WALLET_SEED is required for server-side Midnight transactions.");
  }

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
    );

    return callTx.revokeAttestation(commitment);
  } finally {
    await walletContext.wallet.stop();
  }
}
