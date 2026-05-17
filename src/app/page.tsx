import { AppShell } from "@/components/layout/AppShell";
import { Hero } from "@/components/proofalpha/Hero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, EyeOff, FileCheck, LockKeyhole } from "lucide-react";

export default function Home() {
  return (
    <AppShell>
      <Hero />
      <section className="mx-auto max-w-7xl px-5 pb-24 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 border-t border-white/[0.08] pt-10 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-neutral-500">Why judges remember it</p>
            <h2 className="font-display mt-3 max-w-2xl text-4xl font-medium tracking-[-0.05em] text-white sm:text-5xl">
              A private guardrail layer for autonomous capital.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-neutral-400">
            Clear AI story, DeFi risk controls, and a Midnight attestation surface in one two-minute demo.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-4">
          {[
            ["Private Risk Rules", "Thresholds stay local. Only policy identity is public.", LockKeyhole],
            ["AI Trade Simulation", "The agent proposes, gets blocked, then revises.", Bot],
            ["Midnight Attestation", "A public commitment records the off-chain policy decision.", FileCheck],
            ["Public Verifier", "Investors and DAOs verify the outcome, not the strategy.", EyeOff],
          ].map(([title, text, Icon], index) => (
            <Card key={title as string} className="group min-h-64 overflow-hidden">
              <CardHeader>
                <div className="mb-7 flex items-center justify-between">
                  <Icon className={index === 2 ? "size-5 text-[#d8b98a]" : "size-5 text-neutral-400"} />
                  <span className="font-mono text-[10px] text-neutral-600">0{index + 1}</span>
                </div>
                <CardTitle className="font-display text-2xl font-medium">{title as string}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-6 text-neutral-400">{text as string}</CardContent>
            </Card>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
