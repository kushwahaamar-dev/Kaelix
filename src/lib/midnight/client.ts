import { createAttestationRecord } from "@/lib/crypto/commitment";
import {
  bytesToHex,
  contractValueToDecision,
  decisionToContractValue,
  hexToBytes32,
  policyIdToBytes32,
} from "@/lib/midnight/bytes";
import { LocalAttestationStore } from "@/lib/midnight/local-store";
import { demoWalletConnection } from "@/lib/midnight/wallet";
import type { Attestation, Decision, VerificationResult } from "@/lib/types";

export type SubmitAttestationInput = {
  commitment: string;
  policyId: string;
  decision: Exclude<Decision, "UNKNOWN">;
  attester?: string;
};

const localStore = new LocalAttestationStore();

function submitToLocalStore(input: SubmitAttestationInput) {
  const attestation = createAttestationRecord({
    commitment: input.commitment,
    policyId: input.policyId,
    decision: input.decision,
    attester: input.attester ?? demoWalletConnection.address ?? "midnight_demo_attester",
  });

  return localStore.submit(attestation);
}

export function getContractConfiguration() {
  return {
    contractAddress: process.env.NEXT_PUBLIC_MIDNIGHT_CONTRACT_ADDRESS ?? "",
    network: process.env.NEXT_PUBLIC_MIDNIGHT_NETWORK ?? "local-demo",
    hasRealContract: Boolean(process.env.NEXT_PUBLIC_MIDNIGHT_CONTRACT_ADDRESS),
  };
}

export async function submitAttestation(
  input: SubmitAttestationInput,
): Promise<{
  mode: "demo" | "real";
  ok: boolean;
  message: string;
  attestation?: Attestation;
  txHash?: string;
}> {
  const config = getContractConfiguration();

  if (!config.hasRealContract) {
    return {
      mode: "demo",
      ...submitToLocalStore(input),
    };
  }

  try {
    const { submitRealAttestation } = await import("@/lib/midnight/real-client");
    const tx = await submitRealAttestation({
      commitment: hexToBytes32(input.commitment, "commitment"),
      policyId: policyIdToBytes32(input.policyId),
      decision: decisionToContractValue(input.decision),
    });

    return {
      mode: "real",
      ok: true,
      message: "Midnight attestation transaction submitted.",
      txHash: JSON.stringify(tx),
    };
  } catch (error) {
    console.error("Midnight attestation submit failed, using local store:", error);

    const local = submitToLocalStore(input);

    return {
      mode: "demo",
      ...local,
      message: `Midnight submission failed; stored locally only. ${local.message}`,
    };
  }
}

export async function verifyAttestation(commitment: string): Promise<VerificationResult> {
  const config = getContractConfiguration();
  const localResult = localStore.verify(commitment);

  if (localResult.exists) {
    return localResult;
  }

  if (!config.hasRealContract) {
    return localResult;
  }

  let value: Awaited<ReturnType<typeof import("@/lib/midnight/real-client")["verifyRealAttestation"]>>;

  try {
    const { verifyRealAttestation } = await import("@/lib/midnight/real-client");
    value = await verifyRealAttestation(hexToBytes32(commitment, "commitment"));
  } catch {
    return localResult;
  }

  if (!value) {
    return {
      exists: false,
      active: false,
      attestation: null,
      message: "No public attestation exists for this commitment.",
    };
  }

  const decision = contractValueToDecision(value.decision);

  if (decision === "UNKNOWN") {
    return {
      exists: false,
      active: false,
      attestation: null,
      message: "No public attestation exists for this commitment.",
    };
  }

  const attestation: Attestation = {
    commitment,
    policyId: bytesToHex(value.policyId),
    decision,
    proofStatus: "VALID",
    privateFieldsRevealed: 0,
    txHash: "midnight:verified",
    timestamp: `${value.createdAt}`,
    revoked: !value.active,
    attester: bytesToHex(value.attester),
  };

  return {
    exists: value.exists,
    active: value.active,
    attestation,
    message: value.active
      ? "Valid Midnight attestation."
      : "Attestation exists, but it has been revoked.",
  };
}

export async function revokeAttestation(commitment: string, caller: string) {
  const config = getContractConfiguration();

  if (!config.hasRealContract || localStore.verify(commitment).exists) {
    return localStore.revoke(commitment, caller);
  }

  try {
    const { revokeRealAttestation } = await import("@/lib/midnight/real-client");
    await revokeRealAttestation(hexToBytes32(commitment, "commitment"));
    return { ok: true, message: "Midnight revoke transaction submitted." };
  } catch (error) {
    console.error("Midnight revoke failed, using local store:", error);
    return localStore.revoke(commitment, caller);
  }
}
