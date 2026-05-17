import Link from "next/link";
import Image from "next/image";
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
    <div className="kaelix-noise min-h-screen overflow-x-hidden bg-[#050505] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:88px_88px] opacity-35" />
      <div className="kaelix-orb pointer-events-none fixed -left-72 -top-80 size-[46rem] rounded-full bg-[radial-gradient(circle,rgba(216,185,138,0.11),transparent_62%)] blur-3xl" />
      <div className="kaelix-orb-alt pointer-events-none fixed -bottom-80 -right-72 size-[42rem] rounded-full bg-[radial-gradient(circle,rgba(159,183,154,0.09),transparent_64%)] blur-3xl" />
      <div className="pointer-events-none fixed inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-black/72 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 lg:px-8">
          <Link href="/" className="group flex items-center gap-3">
            <span className="relative flex size-10 items-center justify-center overflow-hidden rounded-2xl border border-white/[0.12] bg-black shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <span className="absolute inset-x-1 top-0 h-px bg-gradient-to-r from-transparent via-[#d8b98a] to-transparent opacity-80" />
              <Image
                src="/kaelix-logo.png"
                alt="Kaelix"
                width={40}
                height={40}
                className="size-10 object-contain opacity-90 transition-transform duration-300 group-hover:scale-110"
                priority
              />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-base font-medium tracking-[-0.04em]">Kaelix</span>
              <span className="mt-1 hidden text-[10px] uppercase tracking-[0.24em] text-neutral-500 sm:block">
                Private AI firewall
              </span>
            </span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {nav.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="rounded-full px-3 py-2 text-sm text-neutral-400 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-[#9fb79a]/20 bg-[#9fb79a]/10 px-3 py-2 text-xs text-[#cfe1ca] lg:inline-flex">
              <span className="size-1.5 rounded-full bg-[#9fb79a]" />
              Local contract deployed
            </span>
            <Button asChild size="sm">
              <Link href="/simulate">Run demo</Link>
            </Button>
          </div>
        </div>
      </header>
      <main className="relative z-10">{children}</main>
    </div>
  );
}
