import { Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function DemoModeBanner() {
  return (
    <div className="rounded-3xl border border-neutral-800 bg-neutral-950/80 p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-2xl border border-neutral-800 bg-black">
            <Wallet className="size-4" />
          </span>
          <div>
            <div className="font-medium">Demo Mode</div>
            <div className="text-sm text-neutral-500">
              No wallet connector detected. Local Midnight-compatible attestations are enabled.
            </div>
          </div>
        </div>
        <Badge variant="muted">local-demo</Badge>
      </div>
    </div>
  );
}
