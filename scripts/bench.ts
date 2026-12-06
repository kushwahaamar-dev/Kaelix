import { performance } from "node:perf_hooks";
import { createActionCommitment, createDemoSalt } from "../src/lib/crypto/commitment";
import { hexToBytes32 } from "../src/lib/midnight/bytes";
import { LocalAttestationStore } from "../src/lib/midnight/local-store";
import {
  conservativePolicy,
  initialRiskyProposal,
  revisedSafeProposal,
} from "../src/lib/mock/demo-data";
import { evaluatePolicy } from "../src/lib/policy/engine";

type BenchResult = {
  name: string;
  opsPerRun: number;
  runs: number;
  medianMs: number;
  minMs: number;
  maxMs: number;
  opsPerSec: number;
};

function summarize(name: string, opsPerRun: number, samples: number[]): BenchResult {
  const sorted = [...samples].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const medianMs =
    sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  return {
    name,
    opsPerRun,
    runs: samples.length,
    medianMs,
    minMs: sorted[0],
    maxMs: sorted[sorted.length - 1],
    opsPerSec: Math.round((opsPerRun / medianMs) * 1000),
  };
}

function benchSync(name: string, opsPerRun: number, runs: number, fn: () => void): BenchResult {
  // Warmup
  for (let i = 0; i < 3; i++) fn();
  const samples: number[] = [];
  for (let r = 0; r < runs; r++) {
    const start = performance.now();
    fn();
    samples.push(performance.now() - start);
  }
  return summarize(name, opsPerRun, samples);
}

async function benchAsync(
  name: string,
  opsPerRun: number,
  runs: number,
  fn: () => Promise<void>,
): Promise<BenchResult> {
  // Warmup
  for (let i = 0; i < 2; i++) await fn();
  const samples: number[] = [];
  for (let r = 0; r < runs; r++) {
    const start = performance.now();
    await fn();
    samples.push(performance.now() - start);
  }
  return summarize(name, opsPerRun, samples);
}

async function main() {
  const RUNS = 15;
  const results: BenchResult[] = [];

  // 1. Policy evaluation hot path (alternating safe + risky proposals)
  const POLICY_OPS = 100_000;
  let sink = 0;
  results.push(
    benchSync("evaluatePolicy (100k)", POLICY_OPS, RUNS, () => {
      for (let i = 0; i < POLICY_OPS; i++) {
        const res = evaluatePolicy(
          conservativePolicy,
          (i & 1) === 0 ? revisedSafeProposal : initialRiskyProposal,
        );
        if (res.decision === "APPROVED") sink++;
      }
    }),
  );

  // 2. Action commitment generation (SHA-256 + hex formatting)
  const COMMIT_OPS = 10_000;
  results.push(
    await benchAsync("createActionCommitment (10k)", COMMIT_OPS, RUNS, async () => {
      for (let i = 0; i < COMMIT_OPS; i++) {
        const c = await createActionCommitment({
          policyId: conservativePolicy.id,
          proposal: revisedSafeProposal,
          decision: "APPROVED",
          salt: "bench-salt-0123456789abcdef",
        });
        sink += c.charCodeAt(2);
      }
    }),
  );

  // 3. hexToBytes32 parsing (Midnight contract serialization)
  const HEX_OPS = 100_000;
  const sampleHex = "0x8d3a36f8c602abf348ce6dd897f645c1e4208f23a6e3a771ec1cf6d35cb2f4bf";
  results.push(
    benchSync("hexToBytes32 (100k)", HEX_OPS, RUNS, () => {
      for (let i = 0; i < HEX_OPS; i++) {
        const bytes = hexToBytes32(sampleHex, "commitment");
        sink += bytes[0];
      }
    }),
  );

  // 4. Salt generation (CSPRNG + hex)
  const SALT_OPS = 20_000;
  results.push(
    benchSync("createDemoSalt (20k)", SALT_OPS, RUNS, () => {
      for (let i = 0; i < SALT_OPS; i++) {
        sink += createDemoSalt().charCodeAt(0);
      }
    }),
  );

  // 5. LocalAttestationStore submit + verify + revoke cycle
  const STORE_OPS = 20_000;
  const commitments = Array.from(
    { length: STORE_OPS },
    (_, i) => `0x${i.toString(16).padStart(64, "0")}`,
  );
  results.push(
    benchSync("LocalAttestationStore cycle (20k)", STORE_OPS, RUNS, () => {
      const store = new LocalAttestationStore();
      for (let i = 0; i < STORE_OPS; i++) {
        const commitment = commitments[i];
        store.submit({
          commitment,
          policyId: conservativePolicy.id,
          decision: "APPROVED",
          proofStatus: "VALID",
          privateFieldsRevealed: 0,
          txHash: "local:0000000000000000",
          timestamp: "2026-05-16T20:00:00.000Z",
          revoked: false,
          attester: "midnight_demo_attester",
        });
        if (store.verify(commitment).active) sink++;
        if (store.revoke(commitment, "midnight_demo_attester").ok) sink++;
      }
    }),
  );

  console.log(`Sink: ${sink}`);
  console.log(
    JSON.stringify(
      results.map((r) => ({
        name: r.name,
        runs: r.runs,
        medianMs: Number(r.medianMs.toFixed(2)),
        minMs: Number(r.minMs.toFixed(2)),
        maxMs: Number(r.maxMs.toFixed(2)),
        opsPerSec: r.opsPerSec,
      })),
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
