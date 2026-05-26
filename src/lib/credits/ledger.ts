export type CreditBalance = {
  balanceMicros: number;
  frozenBalanceMicros: number;
};

function assertPositiveAmount(amountMicros: number) {
  if (!Number.isInteger(amountMicros) || amountMicros <= 0) {
    throw new Error(`Amount must be a positive integer: ${amountMicros}`);
  }
}

export function applyGrant(balance: CreditBalance, amountMicros: number): CreditBalance {
  assertPositiveAmount(amountMicros);
  return {
    balanceMicros: balance.balanceMicros + amountMicros,
    frozenBalanceMicros: balance.frozenBalanceMicros,
  };
}

export function applyFreeze(balance: CreditBalance, amountMicros: number): CreditBalance {
  assertPositiveAmount(amountMicros);
  if (balance.balanceMicros < amountMicros) {
    throw new Error("Insufficient credit");
  }
  return {
    balanceMicros: balance.balanceMicros - amountMicros,
    frozenBalanceMicros: balance.frozenBalanceMicros + amountMicros,
  };
}

export function applyCharge(balance: CreditBalance, finalChargeMicros: number): CreditBalance {
  assertPositiveAmount(finalChargeMicros);
  if (balance.frozenBalanceMicros < finalChargeMicros) {
    throw new Error("Final charge exceeds frozen credit");
  }
  return {
    balanceMicros: balance.balanceMicros + balance.frozenBalanceMicros - finalChargeMicros,
    frozenBalanceMicros: 0,
  };
}

export function applyRelease(balance: CreditBalance, amountMicros: number): CreditBalance {
  assertPositiveAmount(amountMicros);
  if (balance.frozenBalanceMicros < amountMicros) {
    throw new Error("Release exceeds frozen credit");
  }
  return {
    balanceMicros: balance.balanceMicros + amountMicros,
    frozenBalanceMicros: balance.frozenBalanceMicros - amountMicros,
  };
}
