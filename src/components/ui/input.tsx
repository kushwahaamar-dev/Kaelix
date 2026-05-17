import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-2xl border border-neutral-800 bg-neutral-950 px-4 text-sm text-white outline-none transition-colors placeholder:text-neutral-600 focus:border-neutral-500",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";
