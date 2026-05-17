import { describe, expect, it } from "vitest";
import {
  conservativePolicy,
  initialRiskyProposal,
  revisedSafeProposal,
} from "@/lib/mock/demo-data";
import { evaluatePolicy } from "./engine";

describe("policy guard engine", () => {
  it("blocks the initial risky proposal because high-risk exposure exceeds the private policy", () => {
    const result = evaluatePolicy(conservativePolicy, initialRiskyProposal);

    expect(result.decision).toBe("BLOCKED");
    expect(result.checks).toContainEqual(
      expect.objectContaining({
        label: "High-risk exposure",
        passed: false,
        privateValue: 14,
        threshold: 10,
      }),
    );
  });

  it("approves the revised proposal when every private risk rule passes", () => {
    const result = evaluatePolicy(conservativePolicy, revisedSafeProposal);

    expect(result.decision).toBe("APPROVED");
    expect(result.checks.every((check) => check.passed)).toBe(true);
    expect(result.publicExplanation).toBe(
      "The action satisfied the committed private policy. No thresholds or balances were revealed.",
    );
  });
});
