export type Decision = "UNKNOWN" | "BLOCKED" | "APPROVED";

export type ProofStatus = "PENDING" | "VALID" | "FAILED";

export type RiskPolicy = {
  id: string;
  name: string;
  maxHighRiskExposure: number;
  maxLeverage: number;
  minStablecoinReserve: number;
  maxSingleTradeSize: number;
  maxDrawdown: number;
  visibility: "private";
};

export type AgentProposal = {
  id: string;
  action: string;
  assetIn: string;
  assetOut: string;
  amount: number;
  reason: string;
  estimatedHighRiskExposure: number;
  estimatedStablecoinReserve: number;
  leverageUsed: number;
  singleTradeSize: number;
  estimatedDrawdown: number;
  expectedImpact: string;
  privateReasoning: string;
};

export type GuardCheck = {
  label: string;
  passed: boolean;
  privateValue: number;
  threshold: number;
  publicDescription: string;
};

export type GuardDecision = {
  decision: Exclude<Decision, "UNKNOWN">;
  checks: GuardCheck[];
  privateExplanation: string;
  publicExplanation: string;
};

export type Attestation = {
  commitment: string;
  policyId: string;
  decision: Exclude<Decision, "UNKNOWN">;
  proofStatus: ProofStatus;
  privateFieldsRevealed: number;
  txHash: string;
  timestamp: string;
  revoked: boolean;
  attester: string;
};

export type VerificationResult = {
  exists: boolean;
  active: boolean;
  attestation: Attestation | null;
  message: string;
};

export type WalletConnection = {
  mode: "demo" | "connected";
  address: string | null;
  network: string;
  status: "missing" | "ready" | "wrong-network" | "connected";
  walletName?: string;
  apiVersion?: string;
  indexerUri?: string;
  nodeUri?: string;
  proofServerUri?: string;
  error?: string;
};
