import { Bot, FileCheck, LockKeyhole } from "lucide-react";
import { Card } from "@/components/ui/card";

const flow = [
  {
    title: "AI Agent Proposal",
    text: "The agent suggests a DeFi action and keeps its reasoning private.",
    icon: Bot,
  },
  {
    title: "Private Guard Check",
    text: "Risk thresholds, balances, and strategy constraints are evaluated off-chain.",
    icon: LockKeyhole,
  },
  {
    title: "Midnight Attestation",
    text: "Only a commitment, policy ID, and decision become public.",
    icon: FileCheck,
  },
];

export function FlowDiagram() {
  return (
    <div className="relative grid gap-4 lg:grid-cols-3">
      <div className="pointer-events-none absolute left-8 right-8 top-12 hidden h-px bg-gradient-to-r from-transparent via-white/20 to-transparent lg:block" />
      {flow.map((item, index) => {
        const Icon = item.icon;

        return (
          <Card key={item.title} className="group relative overflow-hidden p-6">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <div className="mb-8 flex items-center justify-between">
              <span className="relative z-10 flex size-12 items-center justify-center rounded-2xl border border-white/[0.09] bg-black shadow-[0_0_0_8px_rgba(5,5,5,0.9)]">
                <Icon className={index === 1 ? "size-5 text-[#d8b98a]" : "size-5 text-neutral-200"} />
              </span>
              <span className="rounded-full border border-white/[0.08] px-2.5 py-1 font-mono text-[10px] text-neutral-500">
                0{index + 1}
              </span>
            </div>
            <h3 className="font-display text-2xl font-medium tracking-[-0.04em]">{item.title}</h3>
            <p className="mt-3 text-sm leading-6 text-neutral-400">{item.text}</p>
          </Card>
        );
      })}
    </div>
  );
}
