import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const sections = [
  {
    title: "Problem",
    body: "AI agents are starting to control DeFi capital. Users need verifiable guardrails, but proving compliance often leaks balances, transaction history, thresholds, or strategy.",
  },
  {
    title: "Why Midnight",
    body: "Midnight is the right layer because the policy check depends on private data while the final attestation must be publicly verifiable.",
  },
  {
    title: "Architecture",
    body: "Next.js runs the demo, deterministic AI proposes and revises trades, the policy engine evaluates private rules, and the Compact contract stores public attestations by commitment.",
  },
  {
    title: "Privacy Model",
    body: "Private: balances, allocation, thresholds, trade details, salt, and reasoning. Public: commitment, policy ID, decision, attester, timestamp, and revocation status.",
  },
  {
    title: "Demo Script",
    body: "Show the private policy, block the 3,000 USDC proposal, approve the 1,500 USDC revision, submit the attestation, then verify it publicly.",
  },
  {
    title: "Future Work",
    body: "Production deployment would add live preprod transactions, protocol-specific policy adapters, batch attestations, and institution-grade audit exports.",
  },
];

export default function DocsPage() {
  return (
    <AppShell>
      <section className="mx-auto max-w-6xl px-5 py-12 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <p className="text-sm uppercase tracking-[0.3em] text-neutral-500">Documentation</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight lg:text-6xl">
            A private verification firewall for AI DeFi agents.
          </h1>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {sections.map((section) => (
            <Card key={section.title}>
              <CardHeader>
                <CardTitle>{section.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-7 text-neutral-400">{section.body}</CardContent>
            </Card>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
