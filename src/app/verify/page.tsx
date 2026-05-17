import { AppShell } from "@/components/layout/AppShell";
import { PublicVerifier } from "@/components/proofalpha/PublicVerifier";

export default function VerifyPage() {
  return (
    <AppShell>
      <section className="mx-auto max-w-5xl px-5 py-12 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <p className="text-sm uppercase tracking-[0.3em] text-neutral-500">Public verifier</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight lg:text-6xl">
            Verify compliance without seeing alpha.
          </h1>
          <p className="mt-5 text-lg leading-8 text-neutral-400">
            A DAO, lender, investor, or protocol can verify that the AI action followed the private
            policy without seeing balances, thresholds, or reasoning.
          </p>
        </div>
        <PublicVerifier />
      </section>
    </AppShell>
  );
}
