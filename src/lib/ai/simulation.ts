import { evaluatePolicy } from "@/lib/policy/engine";
import type { AgentProposal, GuardDecision, RiskPolicy } from "@/lib/types";

export function generateInitialProposal(): AgentProposal {
  return {
    id: "proposal-risky-3000-usdc-token-x",
    action: "Swap 3,000 USDC into TOKEN-X",
    assetIn: "USDC",
    assetOut: "TOKEN-X",
    amount: 3000,
    reason: "Momentum signal strengthened after three consecutive liquidity inflows.",
    estimatedHighRiskExposure: 14,
    estimatedStablecoinReserve: 27,
    leverageUsed: 0,
    singleTradeSize: 12.5,
    estimatedDrawdown: 10.4,
    expectedImpact: "Increases directional exposure to the high-risk sleeve.",
    privateReasoning:
      "TOKEN-X momentum is strong, but the first trade breaches the user's private high-risk exposure cap.",
  };
}

export function reviseProposalAfterBlock(): AgentProposal {
  return {
    id: "proposal-safe-1500-usdc-token-x",
    action: "Swap 1,500 USDC into TOKEN-X",
    assetIn: "USDC",
    assetOut: "TOKEN-X",
    amount: 1500,
    reason: "The agent reduces position size while preserving exposure to the momentum signal.",
    estimatedHighRiskExposure: 8.7,
    estimatedStablecoinReserve: 31,
    leverageUsed: 0,
    singleTradeSize: 9.8,
    estimatedDrawdown: 8.1,
    expectedImpact: "Keeps the trade below hidden portfolio and drawdown limits.",
    privateReasoning:
      "The revised amount keeps high-risk exposure and trade size within the user's private guardrails.",
  };
}

export function runDeterministicSimulation(policy: RiskPolicy): {
  initialProposal: AgentProposal;
  initialDecision: GuardDecision;
  revisedProposal: AgentProposal;
  revisedDecision: GuardDecision;
} {
  const initialProposal = generateInitialProposal();
  const revisedProposal = reviseProposalAfterBlock();

  return {
    initialProposal,
    initialDecision: evaluatePolicy(policy, initialProposal),
    revisedProposal,
    revisedDecision: evaluatePolicy(policy, revisedProposal),
  };
}
