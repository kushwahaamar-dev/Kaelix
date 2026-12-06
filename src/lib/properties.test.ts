import { describe, expect, it } from "vitest";
import { createActionCommitment, createAttestationRecord, createDemoSalt } from "@/lib/crypto/commitment";
import {
  bytesToHex,
  contractValueToDecision,
  decisionToContractValue,
  hexToBytes32,
  policyIdToBytes32,
} from "@/lib/midnight/bytes";
import { revokeAttestation, submitAttestation, verifyAttestation } from "@/lib/midnight/client";
import { LocalAttestationStore } from "@/lib/midnight/local-store";
import { conservativePolicy, revisedSafeProposal } from "@/lib/mock/demo-data";
import { evaluatePolicy } from "@/lib/policy/engine";
import type { AgentProposal, RiskPolicy } from "@/lib/types";

/** Deterministic Mulberry32 PRNG for reproducible property-based tests. */
function makeRng(seed: number) {
  let state = seed >>> 0;
  return {
    next(): number {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    float(min: number, max: number): number {
      return min + this.next() * (max - min);
    },
    int(min: number, max: number): number {
      return Math.floor(this.float(min, max + 1));
    },
    pick<T>(items: readonly T[]): T {
      return items[this.int(0, items.length - 1)];
    },
    hex(len: number): string {
      const chars = "0123456789abcdef";
      let out = "";
      for (let i = 0; i < len; i++) out += chars[this.int(0, 15)];
      return out;
    },
  };
}

function genValidPolicy(rng: ReturnType<typeof makeRng>): RiskPolicy {
  return {
    id: `policy-${rng.hex(8)}`,
    name: "Generated Policy",
    maxHighRiskExposure: rng.float(0, 100),
    maxLeverage: rng.float(0, 20),
    minStablecoinReserve: rng.float(0, 100),
    maxSingleTradeSize: rng.float(0, 100),
    maxDrawdown: rng.float(0, 100),
    visibility: "private",
  };
}

function genValidProposal(rng: ReturnType<typeof makeRng>): AgentProposal {
  return {
    ...revisedSafeProposal,
    id: `prop-${rng.hex(8)}`,
    amount: rng.float(1, 100_000),
    estimatedHighRiskExposure: rng.float(0, 120),
    estimatedStablecoinReserve: rng.float(0, 100),
    leverageUsed: rng.float(0, 25),
    singleTradeSize: rng.float(0, 120),
    estimatedDrawdown: rng.float(0, 120),
  };
}

describe("property-based firewall policy invariants", () => {
  it("decision equals logical conjunction of all 5 private guard checks (250 trials)", () => {
    const rng = makeRng(0xcae11);
    for (let i = 0; i < 250; i++) {
      const policy = genValidPolicy(rng);
      const proposal = genValidProposal(rng);
      const result = evaluatePolicy(policy, proposal);

      const expectedPass =
        proposal.estimatedHighRiskExposure <= policy.maxHighRiskExposure &&
        proposal.leverageUsed <= policy.maxLeverage &&
        proposal.estimatedStablecoinReserve >= policy.minStablecoinReserve &&
        proposal.singleTradeSize <= policy.maxSingleTradeSize &&
        proposal.estimatedDrawdown <= policy.maxDrawdown;

      expect(result.checks).toHaveLength(5);
      expect(result.checks.every((c) => c.passed)).toBe(expectedPass);
      expect(result.decision).toBe(expectedPass ? "APPROVED" : "BLOCKED");
    }
  });

  it("approves exact boundary equality for all finite non-negative thresholds (100 trials)", () => {
    const rng = makeRng(0xbeef1);
    for (let i = 0; i < 100; i++) {
      const policy = genValidPolicy(rng);
      const proposal: AgentProposal = {
        ...revisedSafeProposal,
        estimatedHighRiskExposure: policy.maxHighRiskExposure,
        leverageUsed: policy.maxLeverage,
        estimatedStablecoinReserve: policy.minStablecoinReserve,
        singleTradeSize: policy.maxSingleTradeSize,
        estimatedDrawdown: policy.maxDrawdown,
      };
      const result = evaluatePolicy(policy, proposal);
      expect(result.decision).toBe("APPROVED");
      expect(result.checks.every((c) => c.passed)).toBe(true);
    }
  });

  it("fails closed on any NaN, Infinity, -Infinity, or negative proposal/policy value (regression)", () => {
    const badValues = [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -0.0001, -50];
    const proposalFields = [
      "estimatedHighRiskExposure",
      "leverageUsed",
      "estimatedStablecoinReserve",
      "singleTradeSize",
      "estimatedDrawdown",
    ] as const;
    const policyFields = [
      "maxHighRiskExposure",
      "maxLeverage",
      "minStablecoinReserve",
      "maxSingleTradeSize",
      "maxDrawdown",
    ] as const;

    for (const bad of badValues) {
      for (const field of proposalFields) {
        const res = evaluatePolicy(conservativePolicy, { ...revisedSafeProposal, [field]: bad });
        expect(res.decision).toBe("BLOCKED");
      }
      for (const field of policyFields) {
        const res = evaluatePolicy({ ...conservativePolicy, [field]: bad }, revisedSafeProposal);
        expect(res.decision).toBe("BLOCKED");
      }
    }
  });

  it("is monotonic: worsening risk metrics or tightening policy never flips BLOCKED -> APPROVED (200 trials)", () => {
    const rng = makeRng(0x1337);
    for (let i = 0; i < 200; i++) {
      const policy = genValidPolicy(rng);
      const proposal = genValidProposal(rng);
      const base = evaluatePolicy(policy, proposal);

      const riskierProposal: AgentProposal = {
        ...proposal,
        estimatedHighRiskExposure: proposal.estimatedHighRiskExposure + rng.float(0, 20),
        leverageUsed: proposal.leverageUsed + rng.float(0, 5),
        estimatedStablecoinReserve: Math.max(0, proposal.estimatedStablecoinReserve - rng.float(0, 20)),
        singleTradeSize: proposal.singleTradeSize + rng.float(0, 20),
        estimatedDrawdown: proposal.estimatedDrawdown + rng.float(0, 20),
      };
      const tighterPolicy: RiskPolicy = {
        ...policy,
        maxHighRiskExposure: Math.max(0, policy.maxHighRiskExposure - rng.float(0, 10)),
        maxLeverage: Math.max(0, policy.maxLeverage - rng.float(0, 3)),
        minStablecoinReserve: policy.minStablecoinReserve + rng.float(0, 10),
        maxSingleTradeSize: Math.max(0, policy.maxSingleTradeSize - rng.float(0, 10)),
        maxDrawdown: Math.max(0, policy.maxDrawdown - rng.float(0, 10)),
      };

      if (base.decision === "BLOCKED") {
        expect(evaluatePolicy(policy, riskierProposal).decision).toBe("BLOCKED");
        expect(evaluatePolicy(tighterPolicy, proposal).decision).toBe("BLOCKED");
      }
    }
  });

  it("never leaks numeric thresholds or private metric values in publicExplanation (100 trials)", () => {
    const rng = makeRng(0x7777);
    for (let i = 0; i < 100; i++) {
      const policy = genValidPolicy(rng);
      const proposal = genValidProposal(rng);
      const res = evaluatePolicy(policy, proposal);
      expect(res.publicExplanation).not.toMatch(/\d/);
    }
  });
});

describe("property-based commitment & Midnight byte encoding", () => {
  it("hexToBytes32 round-trips all 32-byte hex values and matches padEnd semantics (200 trials)", () => {
    const rng = makeRng(0xabcd);
    for (let i = 0; i < 200; i++) {
      const len = rng.int(1, 64);
      const raw = rng.hex(len);
      const input = i % 2 === 0 ? `0x${raw}` : raw.toUpperCase();
      const bytes = hexToBytes32(input, "test");

      expect(bytes).toBeInstanceOf(Uint8Array);
      expect(bytes.length).toBe(32);
      expect(bytesToHex(bytes)).toBe(`0x${raw.toLowerCase().padEnd(64, "0")}`);
    }
  });

  it("hexToBytes32 rejects empty, non-hex, and oversized inputs", () => {
    for (const bad of ["", "0x", "0xzz", "0x123g", "0Xabcd", "a".repeat(65), `0x${"f".repeat(65)}`]) {
      expect(() => hexToBytes32(bad, "commitment")).toThrow();
    }
  });

  it("decisionToContractValue / contractValueToDecision round-trips and fails closed to UNKNOWN", () => {
    expect(contractValueToDecision(decisionToContractValue("BLOCKED"))).toBe("BLOCKED");
    expect(contractValueToDecision(decisionToContractValue("APPROVED"))).toBe("APPROVED");
    for (const unknown of [-1, 0, 3, 99, Number.NaN]) {
      expect(contractValueToDecision(unknown)).toBe("UNKNOWN");
    }
  });

  it("createActionCommitment is deterministic, 32-byte hex, and sensitive to every committed field", async () => {
    const base = {
      policyId: conservativePolicy.id,
      proposal: revisedSafeProposal,
      decision: "APPROVED" as const,
      salt: createDemoSalt(),
    };
    const h0 = await createActionCommitment(base);
    expect(h0).toMatch(/^0x[0-9a-f]{64}$/);
    expect(await createActionCommitment(base)).toBe(h0);

    const mutations = [
      { ...base, policyId: "other-policy" },
      { ...base, decision: "BLOCKED" as const },
      { ...base, salt: `${base.salt}0` },
      { ...base, proposal: { ...revisedSafeProposal, id: "other-id" } },
      { ...base, proposal: { ...revisedSafeProposal, amount: revisedSafeProposal.amount + 1 } },
      { ...base, proposal: { ...revisedSafeProposal, assetIn: "USDT" } },
      { ...base, proposal: { ...revisedSafeProposal, assetOut: "TOKEN-Y" } },
      { ...base, proposal: { ...revisedSafeProposal, leverageUsed: 1 } },
      { ...base, proposal: { ...revisedSafeProposal, estimatedHighRiskExposure: 9.1 } },
      { ...base, proposal: { ...revisedSafeProposal, estimatedStablecoinReserve: 30 } },
      { ...base, proposal: { ...revisedSafeProposal, singleTradeSize: 9.9 } },
    ];

    for (const mutated of mutations) {
      const h = await createActionCommitment(mutated);
      expect(h).toMatch(/^0x[0-9a-f]{64}$/);
      expect(h).not.toBe(h0);
    }

    expect(policyIdToBytes32(conservativePolicy.id)).toHaveLength(32);
  });
});

describe("property-based attestation state machine & bug-history regressions", () => {
  it("preserves KaelixGuard contract invariants across random submit/verify/revoke traces (500 steps)", () => {
    const rng = makeRng(0x5a7e);
    const store = new LocalAttestationStore();
    const attesters = ["attester_a", "attester_b", "attester_c"] as const;
    const pool = Array.from({ length: 25 }, () => `0x${rng.hex(64)}`);

    // Reference model matching contracts/KaelixGuard.compact
    const model = new Map<
      string,
      { attester: string; decision: "APPROVED" | "BLOCKED"; active: boolean }
    >();

    for (let step = 0; step < 500; step++) {
      const commitment = rng.pick(pool);
      const caller = rng.pick(attesters);
      const op = rng.int(0, 2);

      if (op === 0) {
        const decision = rng.pick(["APPROVED", "BLOCKED"] as const);
        const rec = createAttestationRecord({
          commitment,
          policyId: conservativePolicy.id,
          decision,
          attester: caller,
        });
        const res = store.submit(rec);
        const existed = model.has(commitment);

        expect(res.ok).toBe(!existed);
        if (!existed) {
          model.set(commitment, { attester: caller, decision, active: true });
        }
      } else if (op === 1) {
        const res = store.verify(commitment);
        const entry = model.get(commitment);
        if (!entry) {
          expect(res.exists).toBe(false);
          expect(res.active).toBe(false);
          expect(res.attestation).toBeNull();
        } else {
          expect(res.exists).toBe(true);
          expect(res.active).toBe(entry.active);
          expect(res.attestation?.attester).toBe(entry.attester);
          expect(res.attestation?.decision).toBe(entry.decision);
          expect(res.attestation?.revoked).toBe(!entry.active);
        }
      } else {
        const res = store.revoke(commitment, caller);
        const entry = model.get(commitment);
        const shouldSucceed = Boolean(entry && entry.active && entry.attester === caller);

        // Regression: double-revocation must fail, matching KaelixGuard.compact line 66
        expect(res.ok).toBe(shouldSucceed);
        if (shouldSucceed && entry) {
          entry.active = false;
        }
      }
    }
  });

  it("commit 4fd90d6 regression: client falls back cleanly to local store across submit/verify/revoke", async () => {
    const prevAddr = process.env.NEXT_PUBLIC_MIDNIGHT_CONTRACT_ADDRESS;
    const prevSeed = process.env.MIDNIGHT_WALLET_SEED;
    process.env.NEXT_PUBLIC_MIDNIGHT_CONTRACT_ADDRESS = "deadbeef".repeat(8);
    delete process.env.MIDNIGHT_WALLET_SEED;

    try {
      const commitment = `0x${"ab".repeat(32)}`;
      const submitted = await submitAttestation({
        commitment,
        policyId: conservativePolicy.id,
        decision: "APPROVED",
        attester: "fallback_attester",
      });
      expect(submitted.mode).toBe("demo");
      expect(submitted.ok).toBe(true);

      const verified = await verifyAttestation(commitment);
      expect(verified.exists).toBe(true);
      expect(verified.active).toBe(true);

      const unauthorizedRevoke = await revokeAttestation(commitment, "other_attester");
      expect(unauthorizedRevoke.ok).toBe(false);

      const revoked = await revokeAttestation(commitment, "fallback_attester");
      expect(revoked.ok).toBe(true);

      const verifiedAfter = await verifyAttestation(commitment);
      expect(verifiedAfter.exists).toBe(true);
      expect(verifiedAfter.active).toBe(false);
    } finally {
      if (prevAddr === undefined) delete process.env.NEXT_PUBLIC_MIDNIGHT_CONTRACT_ADDRESS;
      else process.env.NEXT_PUBLIC_MIDNIGHT_CONTRACT_ADDRESS = prevAddr;
      if (prevSeed === undefined) delete process.env.MIDNIGHT_WALLET_SEED;
      else process.env.MIDNIGHT_WALLET_SEED = prevSeed;
    }
  });
});
