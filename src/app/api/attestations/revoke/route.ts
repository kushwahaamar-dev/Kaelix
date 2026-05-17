import { NextResponse } from "next/server";
import { revokeAttestation } from "@/lib/midnight/client";

type RevokeBody = {
  commitment?: string;
  caller?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RevokeBody;

    if (!body.commitment || !body.caller) {
      return NextResponse.json({ ok: false, message: "commitment and caller are required" }, { status: 400 });
    }

    const result = await revokeAttestation(body.commitment, body.caller);

    return NextResponse.json(result, { status: result.ok ? 200 : 403 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to revoke attestation";

    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
