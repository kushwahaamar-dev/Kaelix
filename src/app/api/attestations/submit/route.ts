import { NextResponse } from "next/server";
import { submitAttestation } from "@/lib/midnight/client";
import type { Decision } from "@/lib/types";

type SubmitBody = {
  commitment?: string;
  policyId?: string;
  decision?: Decision;
  attester?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SubmitBody;

    if (!body.commitment || !body.policyId) {
      return NextResponse.json({ ok: false, message: "commitment and policyId are required" }, { status: 400 });
    }

    if (body.decision !== "APPROVED" && body.decision !== "BLOCKED") {
      return NextResponse.json({ ok: false, message: "decision must be APPROVED or BLOCKED" }, { status: 400 });
    }

    const result = await submitAttestation({
      commitment: body.commitment,
      policyId: body.policyId,
      decision: body.decision,
      attester: body.attester,
    });

    return NextResponse.json(result, { status: result.ok ? 200 : 409 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to submit attestation";

    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
