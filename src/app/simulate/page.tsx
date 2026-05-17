import { AppShell } from "@/components/layout/AppShell";
import { DemoModeBanner } from "@/components/proofalpha/DemoModeBanner";
import { InteractiveSimulation } from "@/components/proofalpha/InteractiveSimulation";
import { MotionReveal } from "@/components/proofalpha/MotionReveal";
import { Stepper } from "@/components/proofalpha/Stepper";

export default function SimulatePage() {
  return (
    <AppShell>
      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <MotionReveal>
          <div className="mb-10 max-w-3xl">
            <p className="text-sm uppercase tracking-[0.3em] text-neutral-500">Two-minute demo</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight lg:text-6xl">
              Verify the agent, not the strategy.
            </h1>
            <p className="mt-5 text-lg leading-8 text-neutral-400">
              The agent first proposes a risky trade. Kaelix blocks it privately, then approves a
              safer revision and publishes a Midnight-compatible attestation.
            </p>
          </div>
        </MotionReveal>
        <DemoModeBanner />
        <div className="mt-8">
          <Stepper />
        </div>
        <div className="mt-8">
          <InteractiveSimulation />
        </div>
      </section>
    </AppShell>
  );
}
