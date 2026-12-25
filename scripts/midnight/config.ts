import { config as loadEnv } from "dotenv";

loadEnv({ path: ".env.local", override: false });
loadEnv({ path: ".env", override: false });

export type MidnightNetwork = "preprod" | "undeployed";

export type MidnightScriptConfig = {
  network: MidnightNetwork;
  indexer: string;
  indexerWS: string;
  node: string;
  proofServer: string;
  walletSeed?: string;
  attesterKey: string;
  privateStatePassword: string;
};

const defaults: Record<
  MidnightNetwork,
  Omit<MidnightScriptConfig, "network" | "walletSeed" | "attesterKey" | "privateStatePassword">
> = {
  preprod: {
    indexer: "https://indexer.preprod.midnight.network/api/v4/graphql",
    indexerWS: "wss://indexer.preprod.midnight.network/api/v4/graphql/ws",
    node: "https://rpc.preprod.midnight.network",
    proofServer: "http://127.0.0.1:6300",
  },
  undeployed: {
    indexer: "http://localhost:8088/api/v4/graphql",
    indexerWS: "ws://localhost:8088/api/v4/graphql/ws",
    node: "ws://localhost:9944",
    proofServer: "http://127.0.0.1:6300",
  },
};

function readNetwork(): MidnightNetwork {
  const value = process.env.MIDNIGHT_NETWORK ?? process.env.NEXT_PUBLIC_MIDNIGHT_NETWORK ?? "preprod";

  if (value === "preprod" || value === "undeployed") {
    return value;
  }

  throw new Error(`Unsupported MIDNIGHT_NETWORK "${value}". Use "preprod" or "undeployed".`);
}

function requireEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is required. Set it in .env.local; there is no default.`);
  }

  return value;
}

export function readMidnightConfig({ requireSecrets = true } = {}): MidnightScriptConfig {
  const network = readNetwork();
  const preset = defaults[network];

  return {
    network,
    indexer: process.env.MIDNIGHT_INDEXER_URL ?? preset.indexer,
    indexerWS: process.env.MIDNIGHT_INDEXER_WS_URL ?? preset.indexerWS,
    node: process.env.MIDNIGHT_NODE_URL ?? preset.node,
    proofServer: process.env.MIDNIGHT_PROOF_SERVER_URL ?? preset.proofServer,
    walletSeed: process.env.MIDNIGHT_WALLET_SEED,
    attesterKey: requireSecrets
      ? requireEnv("MIDNIGHT_ATTESTER_KEY_HEX")
      : (process.env.MIDNIGHT_ATTESTER_KEY_HEX ?? ""),
    privateStatePassword: requireSecrets
      ? requireEnv("MIDNIGHT_PRIVATE_STATE_PASSWORD")
      : (process.env.MIDNIGHT_PRIVATE_STATE_PASSWORD ?? ""),
  };
}
