import { FileCheck, Fingerprint, KeyRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyableHash } from "@/components/proofalpha/CopyableHash";
import { DecisionBadge } from "@/components/proofalpha/DecisionBadge";
import type { Attestation } from "@/lib/types";

export function AttestationCard({ attestation }: { attestation: Attestation }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileCheck className="size-5" />
              Midnight attestation
            </CardTitle>
            <CardDescription>Public proof without private strategy disclosure.</CardDescription>
          </div>
          <DecisionBadge decision={attestation.decision} />
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <CopyableHash value={attestation.commitment} />
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <Detail label="Policy ID" value={attestation.policyId} icon={<KeyRound className="size-4" />} />
          <Detail label="Proof status" value={attestation.proofStatus} icon={<Fingerprint className="size-4" />} />
          <Detail label="Private fields revealed" value={`${attestation.privateFieldsRevealed}`} />
          <Detail label="Revocation status" value={attestation.revoked ? "Revoked" : "Active"} />
        </div>
        <Badge variant="muted">tx {attestation.txHash}</Badge>
      </CardContent>
    </Card>
  );
}

function Detail({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-neutral-900 bg-black p-4">
      <div className="mb-2 flex items-center gap-2 text-xs uppercase text-neutral-500">
        {icon}
        {label}
      </div>
      <div className="truncate text-sm text-white">{value}</div>
    </div>
  );
}
