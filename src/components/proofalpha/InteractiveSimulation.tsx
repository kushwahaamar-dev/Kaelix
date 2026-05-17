"use client";

import { useMemo, useState } from "react";
import { AgentProposalCard } from "@/components/proofalpha/AgentProposalCard";
import { AttestationCard } from "@/components/proofalpha/AttestationCard";
import { GuardCheckTable } from "@/components/proofalpha/GuardCheckTable";
import { RiskPolicyCard } from "@/components/proofalpha/RiskPolicyCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createActionCommitment, createAttestationRecord, createDemoSalt } from "@/lib/crypto/commitment";
import { evaluatePolicy } from "@/lib/policy/engine";
import { conservativePolicy, revisedSafeProposal } from "@/lib/mock/demo-data";
import type { AgentProposal, Attestation, RiskPolicy } from "@/lib/types";

type SubmitState = {
  status: "idle" | "submitting" | "submitted" | "error";
  message: string;
};

export function InteractiveSimulation() {
  const [policy, setPolicy] = useState<RiskPolicy>(conservativePolicy);
  const [proposal, setProposal] = useState<AgentProposal>(revisedSafeProposal);
  const [attestation, setAttestation] = useState<Attestation | null>(null);
  const [submitState, setSubmitState] = useState<SubmitState>({
    status: "idle",
    message: "Adjust the policy or proposal, then submit an approved action.",
  });
  const decision = useMemo(() => evaluatePolicy(policy, proposal), [policy, proposal]);

  async function submitCurrentAction() {
    if (decision.decision !== "APPROVED") {
      setSubmitState({
        status: "error",
        message: "Blocked actions are not submitted to public Midnight state.",
      });
      return;
    }

    setSubmitState({ status: "submitting", message: "Generating commitment and submitting." });

    try {
      const commitment = await createActionCommitment({
        policyId: policy.id,
        proposal,
        decision: decision.decision,
        salt: createDemoSalt(),
      });
      const response = await fetch("/api/attestations/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          commitment,
          policyId: policy.id,
          decision: decision.decision,
          attester: "midnight_demo_attester",
        }),
      });
      const result = (await response.json()) as {
        ok: boolean;
        message: string;
        mode?: "demo" | "real";
        txHash?: string;
        attestation?: Attestation;
      };

      if (!result.ok) {
        throw new Error(result.message);
      }

      const record =
        result.attestation ??
        createAttestationRecord({
          commitment,
          policyId: policy.id,
          decision: decision.decision,
          attester: "midnight_demo_attester",
        });

      setAttestation({ ...record, txHash: result.txHash ?? record.txHash });
      setSubmitState({
        status: "submitted",
        message:
          result.mode === "real"
            ? "Submitted to Midnight contract."
            : "Submitted to local fallback store. Configure a contract address for Preprod mode.",
      });
    } catch (error) {
      setSubmitState({
        status: "error",
        message: error instanceof Error ? error.message : "Submission failed.",
      });
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[420px_1fr]">
        <PolicyEditor policy={policy} onChange={setPolicy} />
        <ProposalEditor proposal={proposal} onChange={setProposal} />
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <RiskPolicyCard policy={policy} reveal={false} />
        <AgentProposalCard proposal={proposal} decision={decision.decision} />
        <Card>
          <CardHeader>
            <CardTitle>Live guard result</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <GuardCheckTable result={decision} revealPrivateValues />
            <Button onClick={submitCurrentAction} disabled={submitState.status === "submitting"}>
              {submitState.status === "submitting" ? "Submitting..." : "Submit attestation"}
            </Button>
            <p className="text-sm leading-6 text-neutral-400">{submitState.message}</p>
          </CardContent>
        </Card>
      </div>
      {attestation ? <AttestationCard attestation={attestation} /> : null}
    </div>
  );
}

function PolicyEditor({
  policy,
  onChange,
}: {
  policy: RiskPolicy;
  onChange(policy: RiskPolicy): void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Editable private policy</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <NumberField
          label="Max high-risk exposure"
          value={policy.maxHighRiskExposure}
          onChange={(value) => onChange({ ...policy, maxHighRiskExposure: value })}
        />
        <NumberField
          label="Max leverage"
          value={policy.maxLeverage}
          onChange={(value) => onChange({ ...policy, maxLeverage: value })}
        />
        <NumberField
          label="Min stablecoin reserve"
          value={policy.minStablecoinReserve}
          onChange={(value) => onChange({ ...policy, minStablecoinReserve: value })}
        />
        <NumberField
          label="Max single trade"
          value={policy.maxSingleTradeSize}
          onChange={(value) => onChange({ ...policy, maxSingleTradeSize: value })}
        />
        <NumberField
          label="Max drawdown"
          value={policy.maxDrawdown}
          onChange={(value) => onChange({ ...policy, maxDrawdown: value })}
        />
      </CardContent>
    </Card>
  );
}

function ProposalEditor({
  proposal,
  onChange,
}: {
  proposal: AgentProposal;
  onChange(proposal: AgentProposal): void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Editable agent proposal</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-3">
        <NumberField
          label="Amount"
          value={proposal.amount}
          onChange={(value) =>
            onChange({ ...proposal, amount: value, action: `Swap ${value.toLocaleString()} USDC into TOKEN-X` })
          }
        />
        <NumberField
          label="High-risk exposure"
          value={proposal.estimatedHighRiskExposure}
          onChange={(value) => onChange({ ...proposal, estimatedHighRiskExposure: value })}
        />
        <NumberField
          label="Stablecoin reserve"
          value={proposal.estimatedStablecoinReserve}
          onChange={(value) => onChange({ ...proposal, estimatedStablecoinReserve: value })}
        />
        <NumberField
          label="Leverage"
          value={proposal.leverageUsed}
          onChange={(value) => onChange({ ...proposal, leverageUsed: value })}
        />
        <NumberField
          label="Single trade size"
          value={proposal.singleTradeSize}
          onChange={(value) => onChange({ ...proposal, singleTradeSize: value })}
        />
        <NumberField
          label="Drawdown"
          value={proposal.estimatedDrawdown}
          onChange={(value) => onChange({ ...proposal, estimatedDrawdown: value })}
        />
      </CardContent>
    </Card>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange(value: number): void;
}) {
  return (
    <label className="space-y-2">
      <span className="text-sm text-neutral-400">{label}</span>
      <Input
        type="number"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={label}
      />
    </label>
  );
}
