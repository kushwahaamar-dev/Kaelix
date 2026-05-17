import type { WalletConnection } from "@/lib/types";
import "@midnight-ntwrk/dapp-connector-api";
import type { ConnectedAPI, InitialAPI } from "@midnight-ntwrk/dapp-connector-api";

export function desiredMidnightNetwork() {
  const configured = process.env.NEXT_PUBLIC_MIDNIGHT_NETWORK;

  if (configured === "undeployed" || configured === "preprod") {
    return configured;
  }

  return "preprod";
}

export function detectMidnightConnector(): InitialAPI | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.midnight?.mnLace ?? Object.values(window.midnight ?? {})[0] ?? null;
}

async function connectionToWalletState(
  wallet: InitialAPI,
  connected: ConnectedAPI,
): Promise<WalletConnection> {
  const [addresses, connectionStatus, configuration] = await Promise.all([
    connected.getShieldedAddresses(),
    connected.getConnectionStatus(),
    connected.getConfiguration(),
  ]);
  const expectedNetwork = desiredMidnightNetwork();
  const statusNetwork =
    connectionStatus.status === "connected" ? connectionStatus.networkId : undefined;
  const actualNetwork = configuration.networkId ?? statusNetwork ?? "unknown";

  return {
    mode: "connected",
    address: addresses.shieldedAddress,
    network: actualNetwork,
    status: actualNetwork === expectedNetwork ? "connected" : "wrong-network",
    walletName: wallet.name,
    apiVersion: wallet.apiVersion,
    indexerUri: configuration.indexerUri,
    nodeUri: configuration.substrateNodeUri,
    proofServerUri: configuration.proverServerUri,
  };
}

export async function connectMidnightWallet(): Promise<WalletConnection> {
  const wallet = detectMidnightConnector();

  if (!wallet) {
    return {
      mode: "demo",
      address: null,
      network: desiredMidnightNetwork(),
      status: "missing",
      error: "Midnight Lace wallet connector was not detected.",
    };
  }

  const connected = await wallet.connect(desiredMidnightNetwork());

  return connectionToWalletState(wallet, connected);
}

export const demoWalletConnection: WalletConnection = {
  mode: "demo",
  address: "midnight_demo_attester",
  network: desiredMidnightNetwork(),
  status: "ready",
  walletName: "Demo Mode",
};
