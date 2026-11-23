import type { DashboardCategory, DashboardSnapshot, ScenarioName } from '@/lib/admin-dashboard';

export const dashboardCategories = [
  { id: 'lf-junior', name: 'Line Follower Junior' },
  { id: 'lf-umum', name: 'Line Follower Umum' },
  { id: 'robot-sumo', name: 'Robot Sumo' },
  { id: 'robot-soccer', name: 'Robot Soccer' },
] as const satisfies readonly DashboardCategory[];

const normal: DashboardSnapshot = {
  asOf: '2027-02-20T16:30:00+07:00',
  batches: [
    { category: 'lf-junior', batch: 1, allocated: 12, reserved: 1, pending: 2, price: 150_000, dailyPaid: [1, 1, 2, 0, 2, 1, 2] },
    { category: 'lf-junior', batch: 2, allocated: 12, reserved: 1, pending: 1, price: 175_000, dailyPaid: [0, 0, 0, 1, 2, 1, 1] },
    { category: 'lf-umum', batch: 1, allocated: 18, reserved: 2, pending: 4, price: 180_000, dailyPaid: [2, 1, 2, 2, 3, 2, 3] },
    { category: 'lf-umum', batch: 2, allocated: 18, reserved: 2, pending: 2, price: 200_000, dailyPaid: [0, 1, 1, 2, 1, 3, 3] },
    { category: 'robot-sumo', batch: 1, allocated: 15, reserved: 1, pending: 2, price: 200_000, dailyPaid: [1, 2, 2, 1, 3, 2, 3] },
    { category: 'robot-sumo', batch: 2, allocated: 15, reserved: 2, pending: 1, price: 225_000, dailyPaid: [0, 1, 2, 2, 2, 3, 3] },
    { category: 'robot-soccer', batch: 1, allocated: 15, reserved: 1, pending: 1, price: 200_000, dailyPaid: [1, 0, 1, 1, 1, 1, 2] },
    { category: 'robot-soccer', batch: 2, allocated: 15, reserved: 1, pending: 0, price: 225_000, dailyPaid: [0, 0, 1, 0, 1, 1, 1] },
  ],
};

export const dashboardScenarios = {
  normal,
  empty: { ...normal, batches: [] },
  overbooked: {
    ...normal,
    batches: normal.batches.map((row) => row.category === 'lf-junior' && row.batch === 1
      ? { ...row, reserved: 5 }
      : row),
  },
  frozen: { ...normal, asOf: '2027-02-20T23:59:00+07:00' },
} satisfies Record<ScenarioName, DashboardSnapshot>;
