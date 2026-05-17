import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "success" | "danger" | "muted";
};

const variants = {
  default: "border-neutral-700 bg-neutral-900 text-neutral-100",
  success: "border-white/20 bg-white text-black",
  danger: "border-neutral-500 bg-neutral-100 text-black",
  muted: "border-neutral-800 bg-neutral-950 text-neutral-400",
};

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
