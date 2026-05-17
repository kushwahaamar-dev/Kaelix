import { LockKeyhole } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { RiskPolicy } from "@/lib/types";

const rows: Array<[keyof RiskPolicy, string, "max" | "min"]> = [
  ["maxHighRiskExposure", "Max high-risk exposure", "max"],
  ["maxLeverage", "Max leverage", "max"],
  ["minStablecoinReserve", "Minimum stablecoin reserve", "min"],
  ["maxSingleTradeSize", "Max single trade size", "max"],
  ["maxDrawdown", "Max drawdown allowed", "max"],
];

export function RiskPolicyCard({
  policy,
  reveal = true,
}: {
  policy: RiskPolicy;
  reveal?: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <LockKeyhole className="size-5" />
              {policy.name}
            </CardTitle>
            <CardDescription>Private policy. Public verifiers only see the policy ID.</CardDescription>
          </div>
          <Badge variant="muted">Private</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {rows.map(([key, label, direction]) => {
          const value = Number(policy[key]);
          const display = key === "maxLeverage" ? `${value}x` : `${value}%`;

          return (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="text-neutral-400">{label}</span>
                <span className="font-mono text-white">{reveal ? display : "Hidden"}</span>
              </div>
              <Progress value={direction === "min" ? value : Math.min(value * 5, 100)} />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
