import { describe, expect, it } from "vitest";
import { revisedSafeProposal } from "@/lib/mock/demo-data";
import { createActionCommitment, normalizePrivateAction } from "./commitment";

describe("commitment generation", () => {
  it("normalizes private action data before hashing", () => {
    expect(normalizePrivateAction(revisedSafeProposal)).toBe(
      "swap:1500:USDC:TOKEN-X:0:8.7:31:9.8",
    );
  });

  it("generates a deterministic sha-256 commitment with a fixed salt", async () => {
    const commitment = await createActionCommitment({
      policyId: "conservative-agent-guard-v1",
      proposal: revisedSafeProposal,
      decision: "APPROVED",
      salt: "demo-salt",
    });

    expect(commitment).toMatch(/^0x[a-f0-9]{64}$/);
    expect(commitment).toBe(
      await createActionCommitment({
        policyId: "conservative-agent-guard-v1",
        proposal: revisedSafeProposal,
        decision: "APPROVED",
        salt: "demo-salt",
      }),
    );
  });
});
