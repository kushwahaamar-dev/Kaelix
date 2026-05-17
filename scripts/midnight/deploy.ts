import * as fs from "node:fs";
import * as path from "node:path";
import { Buffer } from "node:buffer";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { readMidnightConfig } from "./config";

const projectRoot = process.cwd();
const zkConfigPath = path.resolve(projectRoot, "contracts", "managed", "kaelix-guard");

function assertSupportedNodeRuntime() {
  const major = Number(process.versions.node.split(".")[0]);

  if (major > 22) {
    throw new Error(
      `Midnight SDK deployment currently requires Node 20-22. Current runtime is ${process.version}.`,
    );
  }
}

async function readWalletSeed() {
  const config = readMidnightConfig();

  if (config.walletSeed) {
    return config.walletSeed;
  }

  const rl = createInterface({ input: stdin, output: stdout });

  try {
    const choice = await rl.question("No MIDNIGHT_WALLET_SEED found. Create a new dev seed? [y/N] ");

    if (choice.trim().toLowerCase() !== "y") {
      throw new Error("Set MIDNIGHT_WALLET_SEED in .env.local to deploy.");
    }

    const { generateRandomSeed } = await import("@midnight-ntwrk/wallet-sdk-hd");
    const seed = Buffer.from(generateRandomSeed()).toString("hex");
    console.log(`Generated development seed:\n${seed}\n`);
    console.log("Save it in .env.local as MIDNIGHT_WALLET_SEED before reusing this deployment.");
    return seed;
  } finally {
    rl.close();
  }
}

async function main() {
  const config = readMidnightConfig();
  const contractPath = path.join(zkConfigPath, "contract", "index.js");

  if (!fs.existsSync(contractPath)) {
    throw new Error("Contract not compiled. Run: npm run compile:midnight");
  }

  console.log(`Deploying KaelixGuard to Midnight ${config.network}.`);
  console.log(`Indexer: ${config.indexer}`);
  console.log(`Node: ${config.node}`);
  console.log(`Proof server: ${config.proofServer}`);

  const seed = await readWalletSeed();
  assertSupportedNodeRuntime();

  const [{ deployContract }, { unshieldedToken }, midnightUtils] = await Promise.all([
    import("@midnight-ntwrk/midnight-js-contracts"),
    import("@midnight-ntwrk/ledger-v8"),
    import("./utils"),
  ]);
  const { createProviders, createWallet, loadCompiledContract, waitForSyncedWalletState } = midnightUtils;
  console.log("Creating Midnight wallet from .env.local seed...");
  const walletContext = await createWallet(seed, config);
  const address = walletContext.unshieldedKeystore.getBech32Address();
  console.log(`Wallet address: ${address}`);
  console.log(`Wallet created. Waiting for ${config.network} sync...`);

  try {
    const syncTimeoutMs = Number(process.env.MIDNIGHT_WALLET_SYNC_TIMEOUT_MS ?? "600000");
    const keepAlive = setInterval(() => undefined, 1000);
    const state = await Promise.race([
      waitForSyncedWalletState(walletContext),
      new Promise<never>((_, reject) =>
        setTimeout(
          () => reject(new Error(`Wallet sync timed out after ${Math.round(syncTimeoutMs / 1000)} seconds.`)),
          syncTimeoutMs,
        ),
      ),
    ]).finally(() => clearInterval(keepAlive));
    const balance = state.unshielded.balances[unshieldedToken().raw] ?? 0n;

    console.log(`Wallet balance: ${balance.toLocaleString()} tNight`);

    if (balance === 0n) {
      console.log("Wallet has no tNight. Fund it before deployment:");
      console.log("https://faucet.preprod.midnight.network/");
      throw new Error("Deployment blocked until the wallet has Preprod funds.");
    }

    if (state.dust.balance(new Date()) === 0n) {
      console.log("Wallet has no DUST yet. Register funded UTXOs for DUST in Lace or wallet tooling.");
      throw new Error("Deployment blocked until DUST is available.");
    }

    console.log("Creating Midnight providers...");
    const providers = await createProviders(walletContext, config);
    console.log("Loading compiled KaelixGuard contract...");
    const compiledContract = await loadCompiledContract(config);
    console.log("Deploying contract transaction...");
    const deployed = await deployContract(providers as never, {
      compiledContract,
      privateStateId: "kaelixGuardState",
      initialPrivateState: {},
    } as never);
    const contractAddress = deployed.deployTxData.public.contractAddress;
    const deployment = {
      contractAddress,
      network: config.network,
      deployedAt: new Date().toISOString(),
    };

    fs.writeFileSync(
      path.join(projectRoot, "deployment.local.json"),
      `${JSON.stringify(deployment, null, 2)}\n`,
    );
    console.log(`Contract deployed: ${contractAddress}`);
    console.log("Saved deployment.local.json");
  } finally {
    await walletContext.wallet.stop();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
