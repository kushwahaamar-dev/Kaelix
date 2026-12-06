import * as path from "node:path";
import { Buffer } from "node:buffer";
import { fileURLToPath, pathToFileURL } from "node:url";
import { WebSocket } from "ws";
import { firstValueFrom, filter } from "rxjs";
import { CompiledContract } from "@midnight-ntwrk/compact-js";
import { httpClientProofProvider } from "@midnight-ntwrk/midnight-js-http-client-proof-provider";
import { indexerPublicDataProvider } from "@midnight-ntwrk/midnight-js-indexer-public-data-provider";
import { levelPrivateStateProvider } from "@midnight-ntwrk/midnight-js-level-private-state-provider";
import { setNetworkId, getNetworkId } from "@midnight-ntwrk/midnight-js-network-id";
import { NodeZkConfigProvider } from "@midnight-ntwrk/midnight-js-node-zk-config-provider";
import * as ledger from "@midnight-ntwrk/ledger-v8";
import { DustWallet } from "@midnight-ntwrk/wallet-sdk-dust-wallet";
import { WalletFacade } from "@midnight-ntwrk/wallet-sdk-facade";
import { HDWallet, Roles } from "@midnight-ntwrk/wallet-sdk-hd";
import { ShieldedWallet } from "@midnight-ntwrk/wallet-sdk-shielded";
import { InMemoryTransactionHistoryStorage } from "@midnight-ntwrk/wallet-sdk-abstractions";
import { TransactionHistory as DustTransactionHistory } from "@midnight-ntwrk/wallet-sdk-dust-wallet/v1";
import { TransactionHistory as ShieldedTransactionHistory } from "@midnight-ntwrk/wallet-sdk-shielded/v1";
import { TransactionHistory as UnshieldedTransactionHistory } from "@midnight-ntwrk/wallet-sdk-unshielded-wallet/v1";
import {
  createKeystore,
  PublicKey,
  UnshieldedWallet,
} from "@midnight-ntwrk/wallet-sdk-unshielded-wallet";
import { hexToBytes32 } from "../../src/lib/midnight/bytes";
import { readMidnightConfig, type MidnightScriptConfig } from "./config";

globalThis.WebSocket = WebSocket as unknown as typeof globalThis.WebSocket;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const projectRoot = path.resolve(__dirname, "..", "..");
export const zkConfigPath = path.resolve(projectRoot, "contracts", "managed", "kaelix-guard");

export type KaelixPrivateState = Record<string, never>;

export async function loadCompiledContract(config: MidnightScriptConfig = readMidnightConfig()) {
  setNetworkId(config.network);

  const contractPath = path.join(zkConfigPath, "contract", "index.js");
  const kaelix = (await import(pathToFileURL(contractPath).href)) as {
    Contract: new (witnesses: unknown) => unknown;
  };
  const attesterKey = hexToBytes32(config.attesterKey, "MIDNIGHT_ATTESTER_KEY_HEX");
  const witnesses = {
    attesterKey: (context: { privateState: KaelixPrivateState }) =>
      [context.privateState, attesterKey] as const,
  };

  const contract = CompiledContract.withWitnesses(
    CompiledContract.make("kaelix-guard", kaelix.Contract as never),
    witnesses as never,
  );

  return CompiledContract.withCompiledFileAssets(contract, zkConfigPath);
}

export function deriveKeys(seed: string) {
  const hdWallet = HDWallet.fromSeed(Buffer.from(seed, "hex"));

  if (hdWallet.type !== "seedOk") {
    throw new Error("Invalid Midnight wallet seed.");
  }

  const result = hdWallet.hdWallet
    .selectAccount(0)
    .selectRoles([Roles.Zswap, Roles.NightExternal, Roles.Dust])
    .deriveKeysAt(0);

  if (result.type !== "keysDerived") {
    throw new Error("Midnight key derivation failed.");
  }

  hdWallet.hdWallet.clear();
  return result.keys;
}

export async function createWallet(seed: string, config: MidnightScriptConfig = readMidnightConfig()) {
  setNetworkId(config.network);
  const keys = deriveKeys(seed);
  const networkId = getNetworkId();
  const shieldedSecretKeys = ledger.ZswapSecretKeys.fromSeed(keys[Roles.Zswap]);
  const dustSecretKey = ledger.DustSecretKey.fromSeed(keys[Roles.Dust]);
  const unshieldedKeystore = createKeystore(keys[Roles.NightExternal], networkId);
  const indexerClientConnection = {
    indexerHttpUrl: config.indexer,
    indexerWsUrl: config.indexerWS,
  };
  const walletConfig = {
    networkId,
    indexerClientConnection,
    provingServerUrl: new URL(config.proofServer),
    relayURL: new URL(config.node.replace(/^http/, "ws")),
    txHistoryStorage: new InMemoryTransactionHistoryStorage(
      ShieldedTransactionHistory.ShieldedTransactionHistoryEntrySchema,
    ),
    costParameters: {
      additionalFeeOverhead: 300_000_000_000_000n,
      feeBlocksMargin: 5,
    },
  };
  const shieldedWallet = ShieldedWallet(walletConfig).startWithSecretKeys(shieldedSecretKeys);
  const unshieldedWallet = UnshieldedWallet({
    networkId,
    indexerClientConnection,
    txHistoryStorage: new InMemoryTransactionHistoryStorage(
      UnshieldedTransactionHistory.UnshieldedTransactionHistoryEntrySchema,
    ),
  }).startWithPublicKey(PublicKey.fromKeyStore(unshieldedKeystore));
  const dustWallet = DustWallet({
    ...walletConfig,
    txHistoryStorage: new InMemoryTransactionHistoryStorage(
      DustTransactionHistory.DustTransactionHistoryEntrySchema,
    ),
  }).startWithSecretKey(dustSecretKey, ledger.LedgerParameters.initialParameters().dust);
  const wallet = await WalletFacade.init({
    configuration: walletConfig,
    shielded: () => shieldedWallet,
    unshielded: () => unshieldedWallet,
    dust: () => dustWallet,
  });
  await wallet.start(shieldedSecretKeys, dustSecretKey);

  return { wallet, shieldedSecretKeys, dustSecretKey, unshieldedKeystore };
}

export function waitForSyncedWalletState(walletContext: Awaited<ReturnType<typeof createWallet>>) {
  return firstValueFrom(walletContext.wallet.state().pipe(filter((state) => state.isSynced)));
}

type SignableOffer = {
  inputs: readonly unknown[];
  signatures: { at(index: number): ledger.Signature | undefined };
  addSignatures(signatures: readonly ledger.Signature[]): SignableOffer;
};

type SignableIntent = {
  serialize(): Uint8Array;
  signatureData(segment: number): Uint8Array;
  fallibleUnshieldedOffer?: SignableOffer;
  guaranteedUnshieldedOffer?: SignableOffer;
};

type IntentTransaction = {
  intents?: Map<number, SignableIntent>;
};

export function signTransactionIntents(
  tx: IntentTransaction,
  signFn: (payload: Uint8Array) => ledger.Signature,
  proofMarker: "proof" | "pre-proof",
) {
  if (!tx.intents || tx.intents.size === 0) {
    return;
  }

  for (const segment of tx.intents.keys()) {
    const intent = tx.intents.get(segment);

    if (!intent) {
      continue;
    }

    const cloned = ledger.Intent.deserialize(
      "signature",
      proofMarker,
      "pre-binding",
      intent.serialize(),
    ) as SignableIntent;
    const signature = signFn(cloned.signatureData(segment));

    if (cloned.fallibleUnshieldedOffer) {
      cloned.fallibleUnshieldedOffer = cloned.fallibleUnshieldedOffer.addSignatures(
        cloned.fallibleUnshieldedOffer.inputs.map(
          (_, index) => cloned.fallibleUnshieldedOffer!.signatures.at(index) ?? signature,
        ),
      );
    }

    if (cloned.guaranteedUnshieldedOffer) {
      cloned.guaranteedUnshieldedOffer = cloned.guaranteedUnshieldedOffer.addSignatures(
        cloned.guaranteedUnshieldedOffer.inputs.map(
          (_, index) => cloned.guaranteedUnshieldedOffer!.signatures.at(index) ?? signature,
        ),
      );
    }

    tx.intents.set(segment, cloned);
  }
}

export async function createProviders(
  walletContext: Awaited<ReturnType<typeof createWallet>>,
  config: MidnightScriptConfig = readMidnightConfig(),
) {
  const state = await waitForSyncedWalletState(walletContext);
  const walletProvider = {
    getCoinPublicKey: () => state.shielded.coinPublicKey.toHexString(),
    getEncryptionPublicKey: () => state.shielded.encryptionPublicKey.toHexString(),
    async balanceTx(tx: IntentTransaction, ttl?: Date) {
      const recipe = await walletContext.wallet.balanceUnboundTransaction(
        tx as never,
        {
          shieldedSecretKeys: walletContext.shieldedSecretKeys,
          dustSecretKey: walletContext.dustSecretKey,
        },
        { ttl: ttl ?? new Date(Date.now() + 30 * 60 * 1000) },
      );
      const signFn = (payload: Uint8Array) => walletContext.unshieldedKeystore.signData(payload);

      signTransactionIntents(recipe.baseTransaction as IntentTransaction, signFn, "proof");

      if (recipe.balancingTransaction) {
        signTransactionIntents(recipe.balancingTransaction as IntentTransaction, signFn, "pre-proof");
      }

      return walletContext.wallet.finalizeRecipe(recipe);
    },
    submitTx: (tx: unknown) => walletContext.wallet.submitTransaction(tx as ledger.FinalizedTransaction),
  };
  const zkConfigProvider = new NodeZkConfigProvider(zkConfigPath);

  return {
    privateStateProvider: levelPrivateStateProvider({
      accountId: walletContext.unshieldedKeystore.getBech32Address().toString(),
      privateStoragePasswordProvider: () => config.privateStatePassword,
      privateStateStoreName: "kaelix-guard-state",
    }),
    publicDataProvider: indexerPublicDataProvider(config.indexer, config.indexerWS),
    zkConfigProvider,
    proofProvider: httpClientProofProvider(config.proofServer, zkConfigProvider),
    walletProvider,
    midnightProvider: walletProvider,
  };
}
