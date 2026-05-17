import { AppShell } from "@/components/layout/AppShell";
import { Hero } from "@/components/proofalpha/Hero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, EyeOff, FileCheck, LockKeyhole } from "lucide-react";

export default function Home() {
  return (
    <AppShell>
      <Hero />
      <section className="mx-auto grid max-w-7xl gap-4 px-5 pb-24 lg:grid-cols-4 lg:px-8">
        {[
          ["Private Risk Rules", "Thresholds stay local. Only policy identity is public.", LockKeyhole],
          ["AI Trade Simulation", "The agent proposes, gets blocked, then revises.", Bot],
          ["Zero-Knowledge-Style Attestation", "A commitment proves compliance without exposing alpha.", FileCheck],
          ["Public Verifier", "Investors and DAOs verify the outcome, not the strategy.", EyeOff],
        ].map(([title, text, Icon]) => (
          <Card key={title as string}>
            <CardHeader>
              <Icon className="mb-6 size-5 text-neutral-400" />
              <CardTitle>{title as string}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-6 text-neutral-400">{text as string}</CardContent>
          </Card>
        ))}
      </section>
    </AppShell>
  );
}
