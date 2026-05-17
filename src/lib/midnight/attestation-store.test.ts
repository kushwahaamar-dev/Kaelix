import { describe, expect, it } from "vitest";
import { LocalAttestationStore } from "./local-store";

const attestation = {
  commitment: "0x0f7d1b0e7a6d284bbba1cfaad8ad78ca63f176e5d0c9df2f179a3e2f98b7f1aa",
  policyId: "conservative-agent-guard-v1",
  decision: "APPROVED" as const,
  proofStatus: "VALID" as const,
  privateFieldsRevealed: 0,
  txHash: "local:0f7d1b0e7a6d284b",
  timestamp: "2026-05-16T20:00:00.000Z",
  revoked: false,
  attester: "midnight_demo_attester",
};

describe("local Midnight-compatible attestation store", () => {
  it("prevents duplicate commitments from being overwritten", () => {
    const store = new LocalAttestationStore();

    expect(store.submit(attestation).ok).toBe(true);
    expect(store.submit({ ...attestation, decision: "BLOCKED" }).ok).toBe(false);
    expect(store.verify(attestation.commitment).attestation?.decision).toBe("APPROVED");
  });

  it("only allows the original attester to revoke", () => {
    const store = new LocalAttestationStore();

    store.submit(attestation);

    expect(store.revoke(attestation.commitment, "other_attester").ok).toBe(false);
    expect(store.verify(attestation.commitment).attestation?.revoked).toBe(false);

    expect(store.revoke(attestation.commitment, attestation.attester).ok).toBe(true);
    expect(store.verify(attestation.commitment)).toMatchObject({
      exists: true,
      active: false,
    });
  });

  it("returns a safe verifier response for unknown commitments", () => {
    const store = new LocalAttestationStore();

    expect(store.verify(attestation.commitment)).toEqual({
      exists: false,
      active: false,
      attestation: null,
      message: "No public attestation exists for this commitment.",
    });
  });
});
