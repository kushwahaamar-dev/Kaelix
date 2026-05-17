import { AppShell } from "@/components/layout/AppShell";
import { AgentProposalCard } from "@/components/proofalpha/AgentProposalCard";
import { GuardCheckTable } from "@/components/proofalpha/GuardCheckTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  initialDecision,
  initialRiskyProposal,
  revisedDecision,
  revisedSafeProposal,
} from "@/lib/mock/demo-data";

export default function GuardPage() {
  return (
    <AppShell>
      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <p className="text-sm uppercase tracking-[0.3em] text-neutral-500">Guard decision</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight lg:text-6xl">
            Action blocked privately.
          </h1>
          <p className="mt-5 text-lg leading-8 text-neutral-400">
            The failed proposal never reaches public state. The revised action earns a public proof
            only after every private rule passes.
          </p>
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <AgentProposalCard proposal={initialRiskyProposal} decision={initialDecision.decision} />
          <Card>
            <CardHeader>
              <CardTitle>Blocked result</CardTitle>
            </CardHeader>
            <CardContent>
              <GuardCheckTable result={initialDecision} revealPrivateValues />
            </CardContent>
          </Card>
          <AgentProposalCard proposal={revisedSafeProposal} decision={revisedDecision.decision} />
          <Card>
            <CardHeader>
              <CardTitle>Approved result</CardTitle>
            </CardHeader>
            <CardContent>
              <GuardCheckTable result={revisedDecision} revealPrivateValues />
            </CardContent>
          </Card>
        </div>
      </section>
    </AppShell>
  );
}
