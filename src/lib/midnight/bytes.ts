import { createHash } from "node:crypto";

const HEX_NIBBLE = new Int8Array(128).fill(-1);
for (let c = 48; c <= 57; c++) HEX_NIBBLE[c] = c - 48; // '0'-'9'
for (let c = 65; c <= 70; c++) HEX_NIBBLE[c] = c - 55; // 'A'-'F'
for (let c = 97; c <= 102; c++) HEX_NIBBLE[c] = c - 87; // 'a'-'f'

export function hexToBytes32(value: string, label = "value"): Uint8Array {
  const start = value.charCodeAt(0) === 48 && value.charCodeAt(1) === 120 ? 2 : 0;
  const len = value.length - start;

  if (len === 0) {
    throw new Error(`${label} must be hex encoded.`);
  }

  if (len > 64) {
    throw new Error(`${label} must fit in 32 bytes.`);
  }

  const out = new Uint8Array(32);
  const pairs = len >> 1;
  for (let i = 0; i < pairs; i++) {
    const p = start + (i << 1);
    const c1 = value.charCodeAt(p);
    const c2 = value.charCodeAt(p + 1);
    const hi = c1 < 128 ? HEX_NIBBLE[c1] : -1;
    const lo = c2 < 128 ? HEX_NIBBLE[c2] : -1;
    if ((hi | lo) < 0) {
      throw new Error(`${label} must be hex encoded.`);
    }
    out[i] = (hi << 4) | lo;
  }

  if ((len & 1) !== 0) {
    const c = value.charCodeAt(start + len - 1);
    const hi = c < 128 ? HEX_NIBBLE[c] : -1;
    if (hi < 0) {
      throw new Error(`${label} must be hex encoded.`);
    }
    out[pairs] = hi << 4;
  }

  return out;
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
