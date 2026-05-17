import { Bot } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DecisionBadge } from "@/components/proofalpha/DecisionBadge";
import type { AgentProposal, Decision } from "@/lib/types";

export function AgentProposalCard({
  proposal,
  decision,
}: {
  proposal: AgentProposal;
  decision?: Decision;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bot className="size-5" />
              AI agent proposal
            </CardTitle>
            <CardDescription>{proposal.reason}</CardDescription>
          </div>
          {decision ? <DecisionBadge decision={decision} /> : <Badge variant="muted">Draft</Badge>}
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="rounded-3xl border border-neutral-800 bg-black p-5">
          <p className="text-2xl font-semibold tracking-tight">{proposal.action}</p>
          <p className="mt-3 text-sm leading-6 text-neutral-400">{proposal.expectedImpact}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <Metric label="Asset in" value={proposal.assetIn} />
          <Metric label="Asset out" value={proposal.assetOut} />
          <Metric label="Amount" value={proposal.amount.toLocaleString()} />
          <Metric label="Private reasoning" value="Hidden" />
        </div>
      </CardContent>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-neutral-900 bg-black p-4">
      <div className="text-xs uppercase text-neutral-500">{label}</div>
      <div className="mt-1 truncate font-mono text-sm text-white">{value}</div>
    </div>
  );
}
