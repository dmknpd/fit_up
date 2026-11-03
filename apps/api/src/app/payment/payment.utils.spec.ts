import { describe, expect, it } from 'vitest';

import { toMinorUnits } from './payment.utils';

describe('toMinorUnits', () => {
  it('converts whole major units', () => {
    expect(toMinorUnits(5)).toBe(500);
  });

  it('keeps decimals exact instead of leaking float noise', () => {
    expect(toMinorUnits(1.15)).toBe(115);
    expect(toMinorUnits(4.99)).toBe(499);
  });
});
