export type BatchFilter = 'all' | '1' | '2';
export type ScenarioName = 'normal' | 'empty' | 'overbooked' | 'frozen';

export interface DashboardCategory {
  id: string;
  name: string;
}

interface BatchSnapshot {
  category: string;
  batch: 1 | 2;
  allocated: number;
  reserved: number;
  pending: number;
  price: number;
  dailyPaid: readonly [number, number, number, number, number, number, number];
}

export interface DashboardSnapshot {
  asOf: string;
  batches: readonly BatchSnapshot[];
}

type QuotaStatus = 'available' | 'low' | 'full' | 'overbooked' | 'unconfigured';

const dayLabel = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric', month: 'short', timeZone: 'Asia/Jakarta',
});

export function isPreviewEnabled(environment: string | undefined, flag: string | undefined) {
  return environment === 'development' && flag === '1';
}

export function getDashboardMetrics(
  snapshot: DashboardSnapshot,
  categories: readonly DashboardCategory[],
  filter: BatchFilter,
  freezeAt: string,
) {
  const asOf = Date.parse(snapshot.asOf);
  const dailyPaid = Array.from({ length: 7 }, (_, index) => ({
    label: dayLabel.format(asOf - (6 - index) * 86_400_000),
    count: 0,
  }));
  const batches = snapshot.batches
    .filter(({ batch }) => filter === 'all' || String(batch) === filter)
    .map((entry) => {
      const paid = entry.dailyPaid.reduce((sum, count) => sum + count, 0);
      const available = entry.allocated - entry.reserved - paid;

      entry.dailyPaid.forEach((count, index) => {
        dailyPaid[index].count += count;
      });

      return { ...entry, paid, available, revenue: paid * entry.price };
    });

  const overbooked: { name: string; batch: 1 | 2; excess: number }[] = [];
  const quotas = categories.map(({ id, name }) => {
    const rows = batches.filter((entry) => entry.category === id);
    const totals = { allocated: 0, reserved: 0, paid: 0, pending: 0, remaining: 0, revenue: 0 };
    let exceeded = false;

    for (const row of rows) {
      totals.allocated += row.allocated;
      totals.reserved += row.reserved;
      totals.paid += row.paid;
      totals.pending += row.pending;
      totals.revenue += row.revenue;
      totals.remaining += Math.max(0, row.available);
      if (row.available < 0) {
        exceeded = true;
        overbooked.push({ name, batch: row.batch, excess: -row.available });
      }
    }

    let status: QuotaStatus = 'available';
    if (exceeded) status = 'overbooked';
    else if (totals.allocated === 0) status = 'unconfigured';
    else if (totals.remaining === 0) status = 'full';
    else if (totals.remaining * 5 <= totals.allocated) status = 'low';

    return { id, name, ...totals, status };
  });

  const totals = quotas.reduce((sum, row) => ({
    paid: sum.paid + row.paid,
    pending: sum.pending + row.pending,
    remaining: sum.remaining + row.remaining,
    revenue: sum.revenue + row.revenue,
  }), { paid: 0, pending: 0, remaining: 0, revenue: 0 });

  return { ...totals, quotas, dailyPaid, overbooked, frozen: asOf >= Date.parse(freezeAt) };
}
