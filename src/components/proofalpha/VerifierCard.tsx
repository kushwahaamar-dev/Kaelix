import { CircleCheck, DatabaseZap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { HiddenDataPanel } from "@/components/proofalpha/HiddenDataPanel";
import type { RiskPolicy, VerificationResult } from "@/lib/types";

export function VerifierCard({
  policy,
  verification,
}: {
  policy: RiskPolicy;
  verification: VerificationResult;
}) {
  const valid = verification.exists && verification.active && verification.attestation;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <DatabaseZap className="size-5" />
                {valid ? "Valid attestation" : "No valid attestation"}
              </CardTitle>
              <CardDescription>{verification.message}</CardDescription>
            </div>
            <Badge variant={valid ? "success" : "muted"}>{valid ? "Verified" : "Not found"}</Badge>
          </div>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <VerifierRow label="Policy" value={policy.name} />
          <VerifierRow label="Decision" value={verification.attestation?.decision ?? "Unknown"} />
          <VerifierRow label="Proof has not been revoked" value={verification.active ? "Yes" : "No"} />
          <VerifierRow label="Private fields revealed" value="0" />
        </CardContent>
      </Card>
      <HiddenDataPanel />
    </div>
  );
}

function VerifierRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-neutral-900 bg-black p-4 text-sm">
      <span className="text-neutral-500">{label}</span>
      <span className="inline-flex items-center gap-2 text-right text-white">
        <CircleCheck className="size-4" />
        {value}
      </span>
    </div>
  );
}
