type AmrEntry = { method?: string };
type AmrClaim = string | AmrEntry;

export function hasRecoveryMethod(amr?: AmrClaim[] | null): boolean {
  if (!amr) return false;

  return amr.some((entry) =>
    typeof entry === 'string'
      ? entry === 'recovery'
      : entry?.method === 'recovery',
  );
}
