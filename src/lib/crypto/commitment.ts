import type { AgentProposal, Attestation, Decision } from "@/lib/types";

export function normalizePrivateAction(proposal: AgentProposal): string {
  return [
    "swap",
    proposal.amount,
    proposal.assetIn,
    proposal.assetOut,
    proposal.leverageUsed,
    proposal.estimatedHighRiskExposure,
    proposal.estimatedStablecoinReserve,
    proposal.singleTradeSize,
  ].join(":");
}

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);

  return `0x${Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")}`;
}

export async function createActionCommitment({
  policyId,
  proposal,
  decision,
  salt,
}: {
  policyId: string;
  proposal: AgentProposal;
  decision: Exclude<Decision, "UNKNOWN">;
  salt: string;
}): Promise<string> {
  return sha256Hex(
    [policyId, proposal.id, normalizePrivateAction(proposal), decision, salt].join("|"),
  );
}

export function createDemoSalt(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);

  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function createLocalTxHash(commitment: string): string {
  return `local:${commitment.slice(2, 18)}`;
}

export function createAttestationRecord({
  commitment,
  policyId,
  decision,
  attester,
}: Pick<Attestation, "commitment" | "policyId" | "decision" | "attester">): Attestation {
  return {
    commitment,
    policyId,
    decision,
    proofStatus: "VALID",
    privateFieldsRevealed: 0,
    txHash: createLocalTxHash(commitment),
    timestamp: new Date().toISOString(),
    revoked: false,
    attester,
  };
}
