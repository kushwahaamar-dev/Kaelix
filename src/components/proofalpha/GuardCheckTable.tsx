import { CircleCheck, CircleX, EyeOff } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { GuardDecision } from "@/lib/types";

export function GuardCheckTable({
  result,
  revealPrivateValues = false,
}: {
  result: GuardDecision;
  revealPrivateValues?: boolean;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Rule</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Private value</TableHead>
          <TableHead>Public note</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {result.checks.map((check) => (
          <TableRow key={check.label}>
            <TableCell className="font-medium text-white">{check.label}</TableCell>
            <TableCell>
              <span className="inline-flex items-center gap-2">
                {check.passed ? (
                  <CircleCheck className="size-4 text-white" />
                ) : (
                  <CircleX className="size-4 text-neutral-300" />
                )}
                {check.passed ? "Passed" : "Failed"}
              </span>
            </TableCell>
            <TableCell>
              {revealPrivateValues ? (
                `${check.privateValue}% / ${check.threshold}%`
              ) : (
                <span className="inline-flex items-center gap-2 text-neutral-500">
                  <EyeOff className="size-4" />
                  Hidden
                </span>
              )}
            </TableCell>
            <TableCell className="text-neutral-400">{check.publicDescription}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
