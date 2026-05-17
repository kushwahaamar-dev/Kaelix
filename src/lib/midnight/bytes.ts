import { createHash } from "node:crypto";

export function hexToBytes32(value: string, label = "value"): Uint8Array {
  const hex = value.startsWith("0x") ? value.slice(2) : value;

  if (!/^[0-9a-fA-F]+$/.test(hex)) {
    throw new Error(`${label} must be hex encoded.`);
  }

  if (hex.length > 64) {
    throw new Error(`${label} must fit in 32 bytes.`);
  }

  return Uint8Array.from(Buffer.from(hex.padEnd(64, "0"), "hex"));
}

export function bytesToHex(value: Uint8Array): string {
  return `0x${Buffer.from(value).toString("hex")}`;
}

export function policyIdToBytes32(policyId: string): Uint8Array {
  return Uint8Array.from(createHash("sha256").update(policyId).digest());
}

export function decisionToContractValue(decision: "BLOCKED" | "APPROVED"): number {
  return decision === "BLOCKED" ? 1 : 2;
}

export function contractValueToDecision(decision: number): "UNKNOWN" | "BLOCKED" | "APPROVED" {
  if (decision === 1) {
    return "BLOCKED";
  }

  if (decision === 2) {
    return "APPROVED";
  }

  return "UNKNOWN";
}
