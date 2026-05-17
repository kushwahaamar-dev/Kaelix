"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Fingerprint } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ProofGenerationModal() {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button>
          <Fingerprint className="size-4" />
          Preview proof generation
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,480px)] -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-neutral-800 bg-neutral-950 p-6 text-white shadow-lg">
          <Dialog.Title className="text-lg font-semibold">Private proof preview</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-6 text-neutral-400">
            The private action, policy ID, decision, and salt are hashed into a public commitment.
            Use the simulation page to submit an attestation.
          </Dialog.Description>
          <div className="my-8 flex justify-center">
            <div className="flex size-16 items-center justify-center rounded-full border border-[#9fb79a]/30 bg-[#9fb79a]/10 text-xs font-medium text-[#cfe1ca]">
              Ready
            </div>
          </div>
          <Dialog.Close asChild>
            <Button className="w-full">Close proof preview</Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
