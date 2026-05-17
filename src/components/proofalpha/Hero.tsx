import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  EyeOff,
  Fingerprint,
  LockKeyhole,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FlowDiagram } from "@/components/proofalpha/FlowDiagram";
import { MotionReveal } from "@/components/proofalpha/MotionReveal";

const contractAddress =
  process.env.NEXT_PUBLIC_MIDNIGHT_CONTRACT_ADDRESS ??
  "df0582b757570217c521da34d48a29e1e2be5361903d7428d5427cbcd0597897";

export function Hero() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-24">
      <MotionReveal>
        <div className="grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
          <div className="relative">
            <div className="mb-7 flex flex-wrap items-center gap-3">
              <Badge variant="muted" className="border-[#d8b98a]/20 bg-[#d8b98a]/10 text-[#f1d9b2]">
                <ShieldCheck className="size-3.5" />
                Deployed on local Midnight
              </Badge>
              <span className="rounded-full border border-white/[0.08] bg-white/[0.035] px-3 py-1.5 text-xs text-neutral-400">
                AI Track · DeFi Track · Privacy
              </span>
            </div>
            <h1 className="font-display max-w-4xl text-balance text-6xl font-medium leading-[0.88] tracking-[-0.07em] sm:text-7xl lg:text-8xl">
              Verify the agent.
              <span className="block italic text-neutral-500">Not the alpha.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-pretty text-lg leading-8 text-neutral-400">
              Kaelix sits between an AI DeFi agent and capital. Private risk checks happen off-chain;
              Midnight records the public attestation trail without exposing balances, thresholds, or strategy.
            </p>
            <div className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-3">
              {[
                ["Hidden policy", "Thresholds stay private"],
                ["Agent revised", "Risky action blocked"],
                ["Public trail", "Commitment recorded"],
              ].map(([title, text]) => (
                <div key={title} className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
                  <p className="text-sm font-medium text-white">{title}</p>
                  <p className="mt-1 text-xs leading-5 text-neutral-500">{text}</p>
                </div>
              ))}
            </div>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/simulate">
                  <Activity className="size-4" />
                  Run Judge Demo
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/verify">
                  <EyeOff className="size-4" />
                  Verify Public Proof
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-6 rounded-[2.5rem] bg-[radial-gradient(circle_at_30%_20%,rgba(216,185,138,0.16),transparent_34%),radial-gradient(circle_at_80%_70%,rgba(159,183,154,0.13),transparent_34%)] blur-xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/[0.09] bg-black/62 p-5 shadow-[0_40px_140px_-70px_rgba(216,185,138,0.65)] backdrop-blur-xl">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d8b98a]/70 to-transparent" />
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.24em] text-neutral-500">
                    Attestation Console
                  </p>
                  <h2 className="font-display mt-2 text-3xl font-medium tracking-[-0.04em]">
                    KaelixGuard
                  </h2>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#9fb79a]/20 bg-[#9fb79a]/10 px-3 py-1.5 text-xs text-[#cfe1ca]">
                  <span className="size-1.5 rounded-full bg-[#9fb79a]" />
                  Live
                </span>
              </div>

              <div className="grid gap-3 py-5 sm:grid-cols-3">
                {[
                  ["Private fields", "0", EyeOff],
                  ["Policy checks", "5/5", ScanLine],
                  ["Network", "Local", Fingerprint],
                ].map(([label, value, Icon]) => (
                  <div key={label as string} className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4">
                    <Icon className="mb-5 size-4 text-[#d8b98a]" />
                    <p className="text-2xl font-semibold tracking-[-0.04em]">{value as string}</p>
                    <p className="mt-1 text-xs text-neutral-500">{label as string}</p>
                  </div>
                ))}
              </div>

              <div className="mb-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#d8b98a]/15 bg-[#d8b98a]/[0.06] p-4">
                  <LockKeyhole className="mb-4 size-4 text-[#d8b98a]" />
                  <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">Private</p>
                  <p className="mt-2 text-sm text-neutral-200">Wallet balance, policy thresholds, strategy, AI reasoning.</p>
                </div>
                <div className="rounded-2xl border border-[#9fb79a]/15 bg-[#9fb79a]/[0.06] p-4">
                  <ShieldCheck className="mb-4 size-4 text-[#9fb79a]" />
                  <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">Public</p>
                  <p className="mt-2 text-sm text-neutral-200">Commitment, policy ID, decision, attester, revocation state.</p>
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#050505] p-4 font-mono text-xs text-neutral-400">
                <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-neutral-600">
                  <span>Contract</span>
                  <ArrowUpRight className="size-3" />
                </div>
                <p className="break-all text-neutral-200">{contractAddress}</p>
              </div>
            </div>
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
