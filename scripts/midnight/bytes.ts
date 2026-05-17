export function hexToBytes32(value: string, label: string): Uint8Array {
  const hex = value.startsWith("0x") ? value.slice(2) : value;

  if (!/^[0-9a-fA-F]+$/.test(hex)) {
    throw new Error(`${label} must be hex encoded.`);
  }

  if (hex.length > 64) {
    throw new Error(`${label} must fit in 32 bytes.`);
  }

  return Uint8Array.from(Buffer.from(hex.padEnd(64, "0"), "hex"));
}

export function utf8ToBytes32(value: string, label: string): Uint8Array {
  const bytes = Buffer.from(value, "utf8");

  if (bytes.length > 32) {
    throw new Error(`${label} must be 32 bytes or less.`);
  }

  const output = new Uint8Array(32);
  output.set(bytes);
  return output;
}
