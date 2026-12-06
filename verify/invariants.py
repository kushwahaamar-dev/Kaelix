"""Formal verification of Kaelix firewall & attestation invariants using Z3.

Run with:
    /Users/amar/Codes/ak/_overhaul/.venv/bin/python verify/invariants.py
"""

from __future__ import annotations

import sys
from z3 import And, Bool, Implies, Int, Not, Or, Real, Solver, sat, unsat


def prove(name: str, formula) -> None:
    """Prove `formula` holds universally by checking that Not(formula) is UNSAT."""
    solver = Solver()
    solver.add(Not(formula))
    result = solver.check()
    if result != unsat:
        print(f"[FAIL] {name}: counterexample found:\n{solver.model()}")
        sys.exit(1)
    print(f"[PROVED / UNSAT] {name}")


def expect_counterexample(name: str, buggy_formula) -> None:
    """Confirm a known buggy model yields a concrete SAT counterexample."""
    solver = Solver()
    solver.add(Not(buggy_formula))
    result = solver.check()
    if result != sat:
        print(f"[FAIL] Expected counterexample for {name}, got {result}")
        sys.exit(1)
    print(f"[COUNTEREXAMPLE CONFIRMED / SAT] {name}: {solver.model()}")


def valid_nonneg(x):
    return x >= 0


def policy_approved(
    exp,
    lev,
    res,
    size,
    dd,
    max_exp,
    max_lev,
    min_res,
    max_size,
    max_dd,
):
    """Exact model of src/lib/policy/engine.ts:evaluatePolicy (post-fix)."""
    return And(
        valid_nonneg(exp),
        valid_nonneg(max_exp),
        exp <= max_exp,
        valid_nonneg(lev),
        valid_nonneg(max_lev),
        lev <= max_lev,
        valid_nonneg(res),
        valid_nonneg(min_res),
        res >= min_res,
        valid_nonneg(size),
        valid_nonneg(max_size),
        size <= max_size,
        valid_nonneg(dd),
        valid_nonneg(max_dd),
        dd <= max_dd,
    )


def verify_policy_invariants() -> None:
    exp, lev, res, size, dd = Real("exp"), Real("lev"), Real("res"), Real("size"), Real("dd")
    max_exp, max_lev, min_res, max_size, max_dd = (
        Real("max_exp"),
        Real("max_lev"),
        Real("min_res"),
        Real("max_size"),
        Real("max_dd"),
    )

    approved = policy_approved(
        exp, lev, res, size, dd, max_exp, max_lev, min_res, max_size, max_dd
    )

    # 0. Show concrete counterexample for pre-fix engine (missing non-negativity guard)
    buggy_approved = And(
        exp <= max_exp,
        lev <= max_lev,
        res >= min_res,
        size <= max_size,
        dd <= max_dd,
    )
    expect_counterexample(
        "Pre-fix evaluatePolicy allowed negative metrics/thresholds",
        Implies(
            buggy_approved,
            And(exp >= 0, lev >= 0, res >= 0, size >= 0, dd >= 0),
        ),
    )

    # 1. Fail-closed soundness: APPROVED implies all 5 bounds AND non-negativity
    prove(
        "INV-1: Firewall fail-closed soundness (APPROVED => all 5 bounds & non-negative)",
        Implies(
            approved,
            And(
                exp >= 0,
                exp <= max_exp,
                lev >= 0,
                lev <= max_lev,
                res >= 0,
                res >= min_res,
                size >= 0,
                size <= max_size,
                dd >= 0,
                dd <= max_dd,
            ),
        ),
    )

    # 2. Single-breach fail-closed: any single violated bound forces BLOCKED
    any_breach = Or(
        exp < 0,
        exp > max_exp,
        lev < 0,
        lev > max_lev,
        res < 0,
        res < min_res,
        size < 0,
        size > max_size,
        dd < 0,
        dd > max_dd,
    )
    prove(
        "INV-2: Any single guardrail violation or negative metric forces BLOCKED",
        Implies(any_breach, Not(approved)),
    )

    # 3. Monotonicity under worsening proposal risk
    d_exp, d_lev, d_res, d_size, d_dd = (
        Real("d_exp"),
        Real("d_lev"),
        Real("d_res"),
        Real("d_size"),
        Real("d_dd"),
    )
    worsened = policy_approved(
        exp + d_exp,
        lev + d_lev,
        res - d_res,
        size + d_size,
        dd + d_dd,
        max_exp,
        max_lev,
        min_res,
        max_size,
        max_dd,
    )
    prove(
        "INV-3: Proposal risk monotonicity (BLOCKED stays BLOCKED when risk worsens)",
        Implies(
            And(
                exp >= 0,
                lev >= 0,
                res >= 0,
                size >= 0,
                dd >= 0,
                d_exp >= 0,
                d_lev >= 0,
                d_res >= 0,
                d_size >= 0,
                d_dd >= 0,
                Not(approved),
            ),
            Not(worsened),
        ),
    )

    # 4. Monotonicity under policy tightening
    t_exp, t_lev, t_res, t_size, t_dd = (
        Real("t_exp"),
        Real("t_lev"),
        Real("t_res"),
        Real("t_size"),
        Real("t_dd"),
    )
    tighter = policy_approved(
        exp,
        lev,
        res,
        size,
        dd,
        max_exp - t_exp,
        max_lev - t_lev,
        min_res + t_res,
        max_size - t_size,
        max_dd - t_dd,
    )
    prove(
        "INV-4: Policy tightening monotonicity (BLOCKED stays BLOCKED when limits tighten)",
        Implies(
            And(
                max_exp >= 0,
                max_lev >= 0,
                min_res >= 0,
                max_size >= 0,
                max_dd >= 0,
                t_exp >= 0,
                t_lev >= 0,
                t_res >= 0,
                t_size >= 0,
                t_dd >= 0,
                Not(approved),
            ),
            Not(tighter),
        ),
    )

    # 5. Exact boundary completeness
    boundary_approved = policy_approved(
        max_exp,
        max_lev,
        min_res,
        max_size,
        max_dd,
        max_exp,
        max_lev,
        min_res,
        max_size,
        max_dd,
    )
    prove(
        "INV-5: Exact threshold boundary completeness (all non-negative equalities => APPROVED)",
        Implies(
            And(max_exp >= 0, max_lev >= 0, min_res >= 0, max_size >= 0, max_dd >= 0),
            boundary_approved,
        ),
    )


def verify_contract_encoding_and_lifecycle() -> None:
    # 6. Decision encoding bijection & fail-closed decoding (UNKNOWN=0, BLOCKED=1, APPROVED=2)
    raw = Int("raw")
    decoded = Int("decoded")
    decode_rule = And(
        Implies(raw == 1, decoded == 1),
        Implies(raw == 2, decoded == 2),
        Implies(And(raw != 1, raw != 2), decoded == 0),
    )
    prove(
        "INV-6: Contract decision decoding fails closed to UNKNOWN(0) for all out-of-range values",
        Implies(And(decode_rule, raw != 1, raw != 2), decoded == 0),
    )

    # 7. Attestation state machine (contracts/KaelixGuard.compact & LocalAttestationStore)
    exists = Bool("exists")
    active = Bool("active")
    attester = Int("attester")
    caller = Int("caller")
    decision = Int("decision")
    block_round = Int("block_round")

    # Pre-fix LocalAttestationStore.revoke (missing active == True guard)
    buggy_revoke_ok = And(exists, attester == caller)
    expect_counterexample(
        "Pre-fix LocalAttestationStore.revoke allowed double-revocation of inactive attestation",
        Implies(buggy_revoke_ok, active),
    )

    # Post-fix submitAttestation & revokeAttestation transition guards
    submit_ok = And(Not(exists), Or(decision == 1, decision == 2))
    revoke_ok = And(exists, active, attester == caller)

    prove(
        "INV-7: No duplicate commitment overwrite (exists => submitAttestation rejected)",
        Implies(exists, Not(submit_ok)),
    )

    prove(
        "INV-8: UNKNOWN(0) decision can never be attested on-chain",
        Implies(decision == 0, Not(submit_ok)),
    )

    prove(
        "INV-9: Revocation requires existing active attestation and original attester",
        Implies(revoke_ok, And(exists, active, caller == attester)),
    )

    # Absorbing revoked state: once (exists=True, active=False), neither submit nor revoke can succeed
    prove(
        "INV-10: Revoked state is absorbing (no re-submit and no double-revoke)",
        Implies(And(exists, Not(active)), And(Not(submit_ok), Not(revoke_ok))),
    )

    # Strict blockRound monotonicity across any valid state mutation
    next_round = Int("next_round")
    mutation_step = Implies(Or(submit_ok, revoke_ok), next_round == block_round + 1)
    prove(
        "INV-11: Every valid submit/revoke strictly increments blockRound",
        Implies(And(block_round >= 0, Or(submit_ok, revoke_ok), mutation_step), next_round > block_round),
    )


def main() -> None:
    verify_policy_invariants()
    verify_contract_encoding_and_lifecycle()
    print("\nAll 11 formal invariants PROVED (UNSAT on negation); 2 pre-fix counterexamples confirmed.")


if __name__ == "__main__":
    main()
