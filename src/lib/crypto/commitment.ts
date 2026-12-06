import type { AgentProposal, Attestation, Decision } from "@/lib/types";

const textEncoder = new TextEncoder();
const HEX_TABLE: readonly string[] = Array.from({ length: 256 }, (_, i) =>
  i.toString(16).padStart(2, "0"),
);

function bytesToLowerHex(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += HEX_TABLE[bytes[i]];
  }
  return out;
}

export function normalizePrivateAction(proposal: AgentProposal): string {
  return `swap:${proposal.amount}:${proposal.assetIn}:${proposal.assetOut}:${proposal.leverageUsed}:${proposal.estimatedHighRiskExposure}:${proposal.estimatedStablecoinReserve}:${proposal.singleTradeSize}`;
}

async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", textEncoder.encode(input));
  return `0x${bytesToLowerHex(new Uint8Array(digest))}`;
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
    `${policyId}|${proposal.id}|${normalizePrivateAction(proposal)}|${decision}|${salt}`,
  );
}

export function createDemoSalt(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return bytesToLowerHex(bytes);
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
