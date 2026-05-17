import Link from "next/link";
import { Activity, EyeOff, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FlowDiagram } from "@/components/proofalpha/FlowDiagram";
import { MotionReveal } from "@/components/proofalpha/MotionReveal";

export function Hero() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
      <MotionReveal>
        <div className="mx-auto max-w-4xl text-center">
          <Badge variant="muted" className="mb-6">
            <ShieldCheck className="size-3.5" />
            Built on Midnight
          </Badge>
          <h1 className="text-balance text-5xl font-semibold tracking-tight sm:text-6xl lg:text-7xl">
            Private AI Guardrails for DeFi Agents
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-8 text-neutral-400">
            Kaelix verifies that AI trading agents followed private risk rules without revealing
            wallet balances, transaction history, or proprietary strategy.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/simulate">
                <Activity className="size-4" />
                Run Agent Simulation
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/verify">
                <EyeOff className="size-4" />
                Verify Attestation
              </Link>
            </Button>
          </div>
        </div>
      </MotionReveal>
      <MotionReveal delay={0.12}>
        <div className="mt-16">
          <FlowDiagram />
        </div>
      </MotionReveal>
    </section>
  );
}
