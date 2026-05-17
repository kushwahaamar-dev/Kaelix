"use client";

import { useState } from "react";
import { VerifierCard } from "@/components/proofalpha/VerifierCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { approvedAttestation, conservativePolicy } from "@/lib/mock/demo-data";
import type { VerificationResult } from "@/lib/types";

export function PublicVerifier() {
  const [commitment, setCommitment] = useState(approvedAttestation.commitment);
  const [verification, setVerification] = useState<VerificationResult>({
    exists: true,
    active: true,
    attestation: approvedAttestation,
    message: "Valid Midnight attestation.",
  });
  const [loading, setLoading] = useState(false);

  async function verify() {
    setLoading(true);

    try {
      const response = await fetch(
        `/api/attestations/verify?commitment=${encodeURIComponent(commitment)}`,
      );
      setVerification((await response.json()) as VerificationResult);
    } catch (error) {
      setVerification({
        exists: false,
        active: false,
        attestation: null,
        message: error instanceof Error ? error.message : "Verification failed.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="mb-6 flex flex-col gap-3 rounded-3xl border border-neutral-800 bg-neutral-950/80 p-3 sm:flex-row">
        <Input
          aria-label="Commitment"
          value={commitment}
          onChange={(event) => setCommitment(event.target.value)}
        />
        <Button onClick={verify} disabled={loading}>
          {loading ? "Verifying..." : "Verify"}
        </Button>
      </div>
      <VerifierCard policy={conservativePolicy} verification={verification} />
    </>
  );
}
