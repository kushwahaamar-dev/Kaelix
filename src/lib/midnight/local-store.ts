import type { Attestation, VerificationResult } from "@/lib/types";

export class LocalAttestationStore {
  private readonly attestations = new Map<string, Attestation>();

  submit(attestation: Attestation): { ok: boolean; message: string; attestation?: Attestation } {
    if (this.attestations.has(attestation.commitment)) {
      return {
        ok: false,
        message: "Duplicate attestation blocked. Commitments cannot be overwritten.",
      };
    }

    this.attestations.set(attestation.commitment, attestation);

    return {
      ok: true,
      message: "Midnight-compatible local attestation recorded.",
      attestation,
    };
  }

  verify(commitment: string): VerificationResult {
    const attestation = this.attestations.get(commitment);

    if (!attestation) {
      return {
        exists: false,
        active: false,
        attestation: null,
        message: "No public attestation exists for this commitment.",
      };
    }

    return {
      exists: true,
      active: !attestation.revoked,
      attestation,
      message: attestation.revoked
        ? "Attestation exists, but it has been revoked."
        : "Valid Midnight attestation.",
    };
  }

  revoke(commitment: string, caller: string): { ok: boolean; message: string } {
    const attestation = this.attestations.get(commitment);

    if (!attestation) {
      return { ok: false, message: "Cannot revoke an unknown commitment." };
    }

    if (attestation.revoked) {
      return { ok: false, message: "Attestation has already been revoked." };
    }

    if (attestation.attester !== caller) {
      return { ok: false, message: "Only the original attester can revoke this commitment." };
    }

    this.attestations.set(commitment, { ...attestation, revoked: true });

    return { ok: true, message: "Attestation revoked by original attester." };
  }
}
