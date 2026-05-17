import { AppShell } from "@/components/layout/AppShell";
import { AttestationCard } from "@/components/proofalpha/AttestationCard";
import { ProofGenerationModal } from "@/components/proofalpha/ProofGenerationModal";
import { WalletConnectButton } from "@/components/proofalpha/WalletConnectButton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { approvedAttestation } from "@/lib/mock/demo-data";

export default function AttestationPage() {
  return (
    <AppShell>
      <section className="mx-auto max-w-5xl px-5 py-12 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <p className="text-sm uppercase tracking-[0.3em] text-neutral-500">Midnight attestation</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight lg:text-6xl">
            Proof without exposure.
          </h1>
          <p className="mt-5 text-lg leading-8 text-neutral-400">
            The public record contains only the commitment, policy ID, decision, attester, and
            revocation status.
          </p>
        </div>
        <div className="mb-5">
          <WalletConnectButton />
        </div>
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <AttestationCard attestation={approvedAttestation} />
          <Card>
            <CardHeader>
              <CardTitle>Submit flow</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm leading-6 text-neutral-400">
              <p>1. Normalize private action.</p>
              <p>2. Hash policy ID, proposal, decision, and salt.</p>
              <p>3. Submit public attestation.</p>
              <ProofGenerationModal />
            </CardContent>
          </Card>
        </div>
      </section>
    </AppShell>
  );
}
