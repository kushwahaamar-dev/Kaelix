import Link from "next/link";
import { Button } from "@/components/ui/button";

const nav = [
  ["Simulation", "/simulate"],
  ["Policy", "/policy"],
  ["Guard", "/guard"],
  ["Attestation", "/attestation"],
  ["Verify", "/verify"],
  ["Docs", "/docs"],
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.055)_1px,transparent_1px)] bg-[size:72px_72px] opacity-30" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.12),transparent_34rem)]" />
      <header className="sticky top-0 z-40 border-b border-neutral-900 bg-black/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-2xl border border-neutral-800 bg-neutral-950">
              <span className="text-sm font-semibold">K</span>
            </span>
            <span className="text-sm font-semibold tracking-tight">Kaelix</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {nav.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="rounded-full px-3 py-2 text-sm text-neutral-400 transition-colors hover:bg-neutral-900 hover:text-white"
              >
                {label}
              </Link>
            ))}
          </nav>
          <Button asChild size="sm">
            <Link href="/simulate">Run demo</Link>
          </Button>
        </div>
      </header>
      <main className="relative z-10">{children}</main>
    </div>
  );
}
