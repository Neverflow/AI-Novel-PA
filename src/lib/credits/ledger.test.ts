import { describe, expect, it } from "vitest";
import { applyCharge, applyFreeze, applyGrant, applyRelease } from "./ledger";

describe("credit ledger pure balance helpers", () => {
  it("grants credits to available balance", () => {
    expect(applyGrant({ balanceMicros: 0, frozenBalanceMicros: 0 }, 10_000)).toEqual({
      balanceMicros: 10_000,
      frozenBalanceMicros: 0,
    });
  });

  it("freezes available balance for a job", () => {
    expect(applyFreeze({ balanceMicros: 10_000, frozenBalanceMicros: 0 }, 4_000)).toEqual({
      balanceMicros: 6_000,
      frozenBalanceMicros: 4_000,
    });
  });

  it("rejects freeze when balance is insufficient", () => {
    expect(() => applyFreeze({ balanceMicros: 1_000, frozenBalanceMicros: 0 }, 4_000)).toThrow("Insufficient credit");
  });

  it("settles a lower final charge and releases remaining frozen credit", () => {
    expect(applyCharge({ balanceMicros: 6_000, frozenBalanceMicros: 4_000 }, 3_000)).toEqual({
      balanceMicros: 7_000,
      frozenBalanceMicros: 0,
    });
  });

  it("releases frozen credit on failed jobs", () => {
    expect(applyRelease({ balanceMicros: 6_000, frozenBalanceMicros: 4_000 }, 4_000)).toEqual({
      balanceMicros: 10_000,
      frozenBalanceMicros: 0,
    });
  });
});
