import { CircleCheck } from "lucide-react";
import { demoSteps } from "@/lib/mock/demo-data";

export function Stepper({ activeIndex = demoSteps.length - 1 }: { activeIndex?: number }) {
  return (
    <div className="grid gap-3 md:grid-cols-6">
      {demoSteps.map((step, index) => {
        const active = index <= activeIndex;

        return (
          <div
            key={step}
            className="rounded-2xl border border-neutral-800 bg-neutral-950/80 p-4 text-sm"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-xs text-neutral-600">0{index + 1}</span>
              <CircleCheck className={active ? "size-4 text-white" : "size-4 text-neutral-700"} />
            </div>
            <div className={active ? "text-white" : "text-neutral-600"}>{step}</div>
          </div>
        );
      })}
    </div>
  );
}
