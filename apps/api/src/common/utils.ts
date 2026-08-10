export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function dateRangeFilter(filter?: { from?: Date; to?: Date }) {
  if (!filter?.from && !filter?.to) {
    return {};
  }

  return {
    createdAt: {
      ...(filter.from ? { gte: filter.from } : {}),
      ...(filter.to ? { lte: filter.to } : {}),
    },
  };
}
