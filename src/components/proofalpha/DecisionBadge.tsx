import { CircleCheck, CircleX, ScanLine } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Decision } from "@/lib/types";

export function DecisionBadge({ decision }: { decision: Decision }) {
  if (decision === "APPROVED") {
    return (
      <Badge variant="success">
        <CircleCheck className="size-3.5" />
        Approved
      </Badge>
    );
  }

  if (decision === "BLOCKED") {
    return (
      <Badge variant="danger">
        <CircleX className="size-3.5" />
        Blocked
      </Badge>
    );
  }

  return (
    <Badge variant="muted">
      <ScanLine className="size-3.5" />
      Unknown
    </Badge>
  );
}
