import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AttestationCard } from "./AttestationCard";
import { GuardCheckTable } from "./GuardCheckTable";
import { ProofGenerationModal } from "./ProofGenerationModal";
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

  it("labels proof generation as a preview with an explicit close action", () => {
    render(<ProofGenerationModal />);

    fireEvent.click(screen.getByRole("button", { name: /preview proof generation/i }));

    expect(screen.getByRole("dialog", { name: /private proof preview/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /close proof preview/i })).toBeInTheDocument();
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

  it("shows the revoked state without leaking private policy values", () => {
    const { container } = render(
      <VerifierCard
        policy={{ ...conservativePolicy, maxHighRiskExposure: 7391 }}
        verification={{
          exists: true,
          active: false,
          attestation: { ...approvedAttestation, revoked: true },
          message: "Attestation exists, but it has been revoked.",
        }}
      />,
    );

    expect(screen.getByText("No valid attestation")).toBeInTheDocument();
    expect(screen.getByText("Attestation exists, but it has been revoked.")).toBeInTheDocument();
    expect(container.textContent).not.toContain("7391");
  });

  it("shows the not-found message when no attestation exists", () => {
    render(
      <VerifierCard
        policy={conservativePolicy}
        verification={{
          exists: false,
          active: false,
          attestation: null,
          message: "No public attestation exists for this commitment.",
        }}
      />,
    );

    expect(screen.getByText("No valid attestation")).toBeInTheDocument();
    expect(screen.getByText("No public attestation exists for this commitment.")).toBeInTheDocument();
  });
});
