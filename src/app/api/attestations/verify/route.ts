import { NextResponse } from "next/server";
import { verifyAttestation } from "@/lib/midnight/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const commitment = searchParams.get("commitment");

    if (!commitment) {
      return NextResponse.json({ ok: false, message: "commitment is required" }, { status: 400 });
    }

    return NextResponse.json(await verifyAttestation(commitment));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to verify attestation";

    return NextResponse.json({ exists: false, active: false, attestation: null, message }, { status: 500 });
  }
}
