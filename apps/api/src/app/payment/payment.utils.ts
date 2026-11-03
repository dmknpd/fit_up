// CoinPack.price is stored in major currency units, Stripe expects minor units.
export const toMinorUnits = (amount: number) => Math.round(amount * 100);
