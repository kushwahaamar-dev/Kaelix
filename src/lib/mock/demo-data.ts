import { runDeterministicSimulation } from "@/lib/ai/simulation";
import type { Attestation, RiskPolicy } from "@/lib/types";

export const conservativePolicy: RiskPolicy = {
  id: "conservative-agent-guard-v1",
  name: "Conservative Agent Guard v1",
  maxHighRiskExposure: 10,
  maxLeverage: 2,
  minStablecoinReserve: 25,
  maxSingleTradeSize: 15,
  maxDrawdown: 12,
  visibility: "private",
};

export const {
  initialProposal,
  initialDecision,
  revisedProposal: revisedSafeProposal,
  revisedDecision,
} = runDeterministicSimulation(conservativePolicy);

export const initialRiskyProposal = initialProposal;

export const approvedAttestation: Attestation = {
  commitment: "0x8d3a36f8c602abf348ce6dd897f645c1e4208f23a6e3a771ec1cf6d35cb2f4bf",
  policyId: conservativePolicy.id,
  decision: "APPROVED",
  proofStatus: "VALID",
  privateFieldsRevealed: 0,
  txHash: "local:8d3a36f8c602abf3",
  timestamp: "2026-05-16T20:00:00.000Z",
  revoked: false,
  attester: "midnight_demo_attester",
};

export const demoSteps = [
  "Load private policy",
  "Agent proposes action",
  "Guard checks policy",
  "Agent revises",
  "Guard approves",
  "Submit attestation",
];
