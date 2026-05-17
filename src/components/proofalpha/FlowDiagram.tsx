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
    <div className="grid gap-4 lg:grid-cols-3">
      {flow.map((item, index) => {
        const Icon = item.icon;

        return (
          <Card key={item.title} className="relative overflow-hidden p-6">
            <div className="mb-8 flex items-center justify-between">
              <span className="flex size-12 items-center justify-center rounded-2xl border border-neutral-800 bg-black">
                <Icon className="size-5" />
              </span>
              <span className="font-mono text-xs text-neutral-600">0{index + 1}</span>
            </div>
            <h3 className="text-lg font-semibold">{item.title}</h3>
            <p className="mt-3 text-sm leading-6 text-neutral-400">{item.text}</p>
          </Card>
        );
      })}
    </div>
  );
}
