"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyableHash({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="flex items-center gap-2 rounded-2xl border border-neutral-800 bg-black p-2">
      <code className="min-w-0 flex-1 truncate px-2 text-xs text-neutral-300">{value}</code>
      <Button
        aria-label="Copy hash"
        size="sm"
        variant="ghost"
        onClick={async () => {
          await navigator.clipboard?.writeText(value);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1200);
        }}
      >
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      </Button>
    </div>
  );
}
