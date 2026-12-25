import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getContractConfiguration, revokeAttestation } from "@/lib/midnight/client";

type RevokeBody = {
  commitment?: string;
  caller?: string;
};

function isAuthorized(request: Request) {
  const expected = process.env.REVOKE_API_TOKEN;
  const given = request.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";

  if (!expected) {
    return false;
  }

  const a = Buffer.from(given);
  const b = Buffer.from(expected);

  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  // On-chain revokes are signed with the server's attester key, so they need a shared secret.
  if (getContractConfiguration().hasRealContract && !isAuthorized(request)) {
    return NextResponse.json({ ok: false, message: "unauthorized" }, { status: 401 });
  }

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
