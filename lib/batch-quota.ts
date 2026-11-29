export function splitBatchQuota(totalValue: string, firstBatchValue: string) {
  if (!/^\d+$/.test(totalValue) || !/^\d+$/.test(firstBatchValue)) return null;

  const total = Number(totalValue);
  const first = Number(firstBatchValue);
  if (total < 1 || total > 2_147_483_647 || first > total) return null;

  return [first, total - first] as const;
}
