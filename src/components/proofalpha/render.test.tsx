import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AttestationCard } from "./AttestationCard";
import { GuardCheckTable } from "./GuardCheckTable";
import { VerifierCard } from "./VerifierCard";
import { approvedAttestation, conservativePolicy, revisedDecision } from "@/lib/mock/demo-data";

describe("Kaelix UI components", () => {
  it("renders guard checks without exposing hidden policy internals by default", () => {
    render(<GuardCheckTable result={revisedDecision} revealPrivateValues={false} />);

    expect(screen.getByText("High-risk exposure")).toBeInTheDocument();
    expect(screen.getAllByText("Hidden").length).toBeGreaterThan(0);
  });

  it("renders the attestation card with zero private fields revealed", () => {
    render(<AttestationCard attestation={approvedAttestation} />);

    expect(screen.getByText("Private fields revealed")).toBeInTheDocument();
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  it("renders public verifier status without wallet balances or strategy details", () => {
    render(
      <VerifierCard
        policy={conservativePolicy}
        verification={{
          exists: true,
          active: true,
          attestation: approvedAttestation,
          message: "Valid Midnight attestation.",
        }}
      />,
    );

    expect(screen.getByText("Valid attestation")).toBeInTheDocument();
    expect(screen.getByText("Wallet balance")).toBeInTheDocument();
    expect(screen.queryByText("31%")).not.toBeInTheDocument();
  });
});
