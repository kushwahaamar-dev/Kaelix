"use client";

import { useMemo, useState } from "react";
import { AgentProposalCard } from "@/components/proofalpha/AgentProposalCard";
import { AttestationCard } from "@/components/proofalpha/AttestationCard";
import { GuardCheckTable } from "@/components/proofalpha/GuardCheckTable";
import { RiskPolicyCard } from "@/components/proofalpha/RiskPolicyCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createActionCommitment, createAttestationRecord, createDemoSalt } from "@/lib/crypto/commitment";
import { evaluatePolicy } from "@/lib/policy/engine";
import { conservativePolicy, initialRiskyProposal, revisedSafeProposal } from "@/lib/mock/demo-data";
import type { AgentProposal, Attestation, RiskPolicy } from "@/lib/types";

type SubmitState = {
  status: "idle" | "submitting" | "submitted" | "error";
  message: string;
};

type DemoStage = "blocked" | "approved";

export function InteractiveSimulation() {
  const [policy, setPolicy] = useState<RiskPolicy>(conservativePolicy);
  const [proposal, setProposal] = useState<AgentProposal>(initialRiskyProposal);
  const [stage, setStage] = useState<DemoStage>("blocked");
  const [attestation, setAttestation] = useState<Attestation | null>(null);
  const [submitState, setSubmitState] = useState<SubmitState>({
    status: "idle",
    message: "Start with the risky AI proposal. Kaelix blocks it privately before anything is published.",
  });
  const decision = useMemo(() => evaluatePolicy(policy, proposal), [policy, proposal]);

  function reviseProposal() {
    setProposal(revisedSafeProposal);
    setStage("approved");
    setAttestation(null);
    setSubmitState({
      status: "idle",
      message: "The agent revised the trade. All private guard checks now pass.",
    });
  }

  function resetStory() {
    setProposal(initialRiskyProposal);
    setStage("blocked");
    setAttestation(null);
    setSubmitState({
      status: "idle",
      message: "Start with the risky AI proposal. Kaelix blocks it privately before anything is published.",
    });
  }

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
            : "Submitted to local Midnight-compatible store.",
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
      <Card className="overflow-hidden border-[#d8b98a]/15 bg-[linear-gradient(135deg,rgba(216,185,138,0.12),rgba(255,255,255,0.035)_34%,rgba(159,183,154,0.08))]">
        <CardContent className="grid gap-6 p-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <Badge variant="muted" className="mb-4 border-white/10 bg-black/30">
              Judge flow
            </Badge>
            <h2 className="text-3xl font-semibold tracking-[-0.04em]">
              Risky proposal in. Public proof out.
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-300">
              The demo starts with a trade that violates the hidden exposure rule, then forces the
              AI agent to revise before a commitment can be submitted.
            </p>
          </div>
          <div className="grid gap-2 text-xs text-neutral-400 sm:grid-cols-3 lg:min-w-[420px]">
            {[
              ["01", "Block privately", stage === "blocked"],
              ["02", "Revise safely", stage === "approved"],
              ["03", "Submit attestation", submitState.status === "submitted"],
            ].map(([number, label, active]) => (
              <div
                key={number as string}
                className={
                  active
                    ? "rounded-2xl border border-[#d8b98a]/30 bg-[#d8b98a]/10 p-3 text-[#f1d9b2]"
                    : "rounded-2xl border border-white/[0.07] bg-black/20 p-3"
                }
              >
                <p className="font-mono text-[10px]">{number as string}</p>
                <p className="mt-1 font-medium">{label as string}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[420px_1fr]">
        <PolicyEditor policy={policy} onChange={setPolicy} />
        <ProposalEditor proposal={proposal} onChange={setProposal} />
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <RiskPolicyCard policy={policy} reveal={false} />
        <AgentProposalCard proposal={proposal} decision={decision.decision} />
        <Card className={decision.decision === "APPROVED" ? "border-[#9fb79a]/20" : "border-[#d8b98a]/25"}>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle>Live guard result</CardTitle>
              <Badge
                variant="muted"
                className={
                  decision.decision === "APPROVED"
                    ? "border-[#9fb79a]/20 bg-[#9fb79a]/10 text-[#cfe1ca]"
                    : "border-[#d8b98a]/20 bg-[#d8b98a]/10 text-[#f1d9b2]"
                }
              >
                {decision.decision === "APPROVED" ? "Ready to attest" : "Blocked privately"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <GuardCheckTable result={decision} revealPrivateValues />
            <div className="flex flex-wrap gap-3">
              {decision.decision !== "APPROVED" ? (
                <Button onClick={reviseProposal}>Revise proposal</Button>
              ) : (
                <Button onClick={submitCurrentAction} disabled={submitState.status === "submitting"}>
                  {submitState.status === "submitting" ? "Submitting..." : "Submit attestation"}
                </Button>
              )}
              <Button variant="outline" onClick={resetStory}>
                Reset story
              </Button>
            </div>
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
