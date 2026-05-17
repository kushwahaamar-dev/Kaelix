import type { AgentProposal, GuardCheck, GuardDecision, RiskPolicy } from "@/lib/types";

const check = (
  label: string,
  passed: boolean,
  privateValue: number,
  threshold: number,
  publicDescription: string,
): GuardCheck => ({
  label,
  passed,
  privateValue,
  threshold,
  publicDescription,
});

export function evaluatePolicy(policy: RiskPolicy, proposal: AgentProposal): GuardDecision {
  const checks = [
    check(
      "High-risk exposure",
      proposal.estimatedHighRiskExposure <= policy.maxHighRiskExposure,
      proposal.estimatedHighRiskExposure,
      policy.maxHighRiskExposure,
      "Exposure bound checked privately.",
    ),
    check(
      "Leverage used",
      proposal.leverageUsed <= policy.maxLeverage,
      proposal.leverageUsed,
      policy.maxLeverage,
      "Leverage stayed within the committed guardrail.",
    ),
    check(
      "Stablecoin reserve",
      proposal.estimatedStablecoinReserve >= policy.minStablecoinReserve,
      proposal.estimatedStablecoinReserve,
      policy.minStablecoinReserve,
      "Reserve floor was satisfied privately.",
    ),
    check(
      "Single trade size",
      proposal.singleTradeSize <= policy.maxSingleTradeSize,
      proposal.singleTradeSize,
      policy.maxSingleTradeSize,
      "Trade size stayed inside the private limit.",
    ),
    check(
      "Estimated drawdown",
      proposal.estimatedDrawdown <= policy.maxDrawdown,
      proposal.estimatedDrawdown,
      policy.maxDrawdown,
      "Drawdown guardrail was checked without disclosure.",
    ),
  ];

  const passed = checks.every((item) => item.passed);

  return {
    decision: passed ? "APPROVED" : "BLOCKED",
    checks,
    privateExplanation: passed
      ? "All private risk limits passed. The commitment can be published without revealing policy thresholds, balances, or reasoning."
      : "The proposal would push high-risk exposure above the private policy. The action is blocked before anything is published.",
    publicExplanation: passed
      ? "The action satisfied the committed private policy. No thresholds or balances were revealed."
      : "The action was blocked privately. No public attestation was submitted.",
  };
}
