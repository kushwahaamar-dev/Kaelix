import { EyeOff, LockKeyhole } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const hiddenFields = [
  "Wallet balance",
  "Portfolio allocation",
  "Risk thresholds",
  "Strategy logic",
  "AI reasoning",
  "Salt",
];

export function HiddenDataPanel() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LockKeyhole className="size-5" />
          Hidden from public view
        </CardTitle>
        <CardDescription>No verifier needs the strategy to verify compliance.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2">
        {hiddenFields.map((field) => (
          <div
            key={field}
            className="flex items-center justify-between rounded-2xl border border-neutral-900 bg-black p-4 text-sm"
          >
            <span className="text-neutral-300">{field}</span>
            <span className="inline-flex items-center gap-2 text-neutral-500">
              <EyeOff className="size-4" />
              Hidden
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
