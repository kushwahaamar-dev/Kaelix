import type { AgentProposal, GuardCheck, GuardDecision, RiskPolicy } from "@/lib/types";

const isValidNonNegative = (value: number): boolean => Number.isFinite(value) && value >= 0;

const checkMax = (value: number, limit: number): boolean =>
  isValidNonNegative(value) && isValidNonNegative(limit) && value <= limit;

const checkMin = (value: number, floor: number): boolean =>
  isValidNonNegative(value) && isValidNonNegative(floor) && value >= floor;

export function evaluatePolicy(policy: RiskPolicy, proposal: AgentProposal): GuardDecision {
  const exposureOk = checkMax(proposal.estimatedHighRiskExposure, policy.maxHighRiskExposure);
  const leverageOk = checkMax(proposal.leverageUsed, policy.maxLeverage);
  const reserveOk = checkMin(proposal.estimatedStablecoinReserve, policy.minStablecoinReserve);
  const tradeSizeOk = checkMax(proposal.singleTradeSize, policy.maxSingleTradeSize);
  const drawdownOk = checkMax(proposal.estimatedDrawdown, policy.maxDrawdown);

  const checks: GuardCheck[] = [
    {
      label: "High-risk exposure",
      passed: exposureOk,
      privateValue: proposal.estimatedHighRiskExposure,
      threshold: policy.maxHighRiskExposure,
      publicDescription: "Exposure bound checked privately.",
    },
    {
      label: "Leverage used",
      passed: leverageOk,
      privateValue: proposal.leverageUsed,
      threshold: policy.maxLeverage,
      publicDescription: "Leverage stayed within the committed guardrail.",
    },
    {
      label: "Stablecoin reserve",
      passed: reserveOk,
      privateValue: proposal.estimatedStablecoinReserve,
      threshold: policy.minStablecoinReserve,
      publicDescription: "Reserve floor was satisfied privately.",
    },
    {
      label: "Single trade size",
      passed: tradeSizeOk,
      privateValue: proposal.singleTradeSize,
      threshold: policy.maxSingleTradeSize,
      publicDescription: "Trade size stayed inside the private limit.",
    },
    {
      label: "Estimated drawdown",
      passed: drawdownOk,
      privateValue: proposal.estimatedDrawdown,
      threshold: policy.maxDrawdown,
      publicDescription: "Drawdown guardrail was checked without disclosure.",
    },
  ];

  const passed = exposureOk && leverageOk && reserveOk && tradeSizeOk && drawdownOk;

  return {
    decision: passed ? "APPROVED" : "BLOCKED",
    checks,
    privateExplanation: passed
      ? "All private risk limits passed. The commitment can be published without revealing policy thresholds, balances, or reasoning."
      : "The proposal breached one or more private policy guardrails. The action is blocked before anything is published.",
    publicExplanation: passed
      ? "The action satisfied the committed private policy. No thresholds or balances were revealed."
      : "The action was blocked privately. No public attestation was submitted.",
  };
}
