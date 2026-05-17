"use client";

import { useState } from "react";
import { Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { connectMidnightWallet, demoWalletConnection } from "@/lib/midnight/wallet";
import type { WalletConnection } from "@/lib/types";

export function WalletConnectButton() {
  const [wallet, setWallet] = useState<WalletConnection>(demoWalletConnection);

  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-neutral-800 bg-neutral-950/80 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="text-sm font-medium">
          {wallet.status === "connected"
            ? `${wallet.walletName ?? "Midnight wallet"} connected`
            : wallet.status === "wrong-network"
              ? "Midnight wallet on wrong network"
              : "Midnight wallet not connected"}
        </div>
        <div className="mt-1 text-sm text-neutral-500">
          {wallet.address ?? "No connector found"} · {wallet.network}
        </div>
        {wallet.indexerUri ? (
          <div className="mt-2 text-xs text-neutral-600">
            Indexer {wallet.indexerUri} · Proof {wallet.proofServerUri}
          </div>
        ) : null}
        {wallet.error ? <div className="mt-2 text-xs text-neutral-500">{wallet.error}</div> : null}
      </div>
      <Button
        variant="outline"
        onClick={async () => {
          try {
            setWallet(await connectMidnightWallet());
          } catch (error) {
            setWallet({
              mode: "demo",
              address: null,
              network: "connection-rejected",
              status: "missing",
              error: error instanceof Error ? error.message : "Wallet connection rejected.",
            });
          }
        }}
      >
        <Wallet className="size-4" />
        Connect Midnight Wallet
      </Button>
    </div>
  );
}
