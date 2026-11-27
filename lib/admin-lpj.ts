import { daySchedules, type CheckinDay, type CheckinMember, type CheckinTeam } from './admin-checkin';

export const lpjCategoryCodes: Record<string, string> = {
  'Line Follower Junior': 'LFJ',
  'Line Follower Umum': 'LFU',
  'Robot Sumo': 'RS',
  'Robot Soccer': 'SC',
};

export interface LpjPerson {
  team: CheckinTeam;
  member: CheckinMember;
  /** Tim tempat identitas kanonik ini lebih dulu menerima jatah; terisi = baris duplikat. */
  allocatedAt?: string;
}

// shortcut: kunci kanonik memakai nama+peran pada data simulasi; produksi memakai mrc.canonical_persons (BRD BG-02/BG-03).
function canonicalKey(member: CheckinMember) {
  return `${member.name.trim().toLocaleLowerCase('id-ID')}|${member.role}`;
}

/** Jatah dialokasikan sekali per identitas fisik per hari lomba, bukan per baris tim. */
export function lpjPeople(teams: readonly CheckinTeam[], day: CheckinDay): LpjPerson[] {
  const seen = new Map<string, string>();
  const rows: LpjPerson[] = [];
  for (const team of teams) {
    if (team.day !== day) continue;
    for (const member of team.members) {
      const key = canonicalKey(member);
      const allocatedAt = seen.get(key);
      rows.push({ team, member, allocatedAt });
      if (!allocatedAt) seen.set(key, `${team.name} (${team.code})`);
    }
  }
  return rows;
}

export interface LpjRekapRow {
  day: CheckinDay;
  category: string;
  register: string;
  teams: number;
  teamsPresent: number;
  personnel: number;
  attended: number;
  badges: number;
  optOut: number;
  canonical: number;
  duplicates: number;
  duplicateNames: string[];
  consumption: number;
  badgeRations: number;
}

export function lpjRegister(day: CheckinDay, category: string) {
  return `MRCXI/LPJ/H${day}/${lpjCategoryCodes[category] ?? 'KAT'}/____`;
}

export function lpjRekap(teams: readonly CheckinTeam[], day: CheckinDay): LpjRekapRow[] {
  const people = lpjPeople(teams, day);
  const categories = [...new Set(people.map((person) => person.team.category))];
  return categories.map((category) => {
    const inCategory = people.filter((person) => person.team.category === category);
    const teamRows = teams.filter((team) => team.day === day && team.category === category);
    const duplicates = inCategory.filter((person) => person.allocatedAt);
    const canonical = inCategory.length - duplicates.length;
    return {
      day,
      category,
      register: lpjRegister(day, category),
      teams: teamRows.length,
      teamsPresent: teamRows.filter((team) => team.members.some((member) => member.attendedAt)).length,
      personnel: inCategory.length,
      attended: inCategory.filter((person) => person.member.attendedAt).length,
      badges: inCategory.filter((person) => person.member.badgeDeliveredAt).length,
      optOut: inCategory.filter((person) => person.member.promoOptOut).length,
      canonical,
      duplicates: duplicates.length,
      duplicateNames: duplicates.map((person) => person.member.name),
      consumption: canonical,
      badgeRations: canonical,
    };
  });
}

export interface LpjTotals {
  teams: number;
  teamsPresent: number;
  personnel: number;
  attended: number;
  badges: number;
  optOut: number;
  canonical: number;
  duplicates: number;
  consumption: number;
  badgeRations: number;
}

function emptyTotals(): LpjTotals {
  return {
    teams: 0, teamsPresent: 0, personnel: 0, attended: 0, badges: 0,
    optOut: 0, canonical: 0, duplicates: 0, consumption: 0, badgeRations: 0,
  };
}

export function sumLpjRows(rows: readonly LpjRekapRow[]): LpjTotals {
  return rows.reduce((acc, row) => {
    acc.teams += row.teams;
    acc.teamsPresent += row.teamsPresent;
    acc.personnel += row.personnel;
    acc.attended += row.attended;
    acc.badges += row.badges;
    acc.optOut += row.optOut;
    acc.canonical += row.canonical;
    acc.duplicates += row.duplicates;
    acc.consumption += row.consumption;
    acc.badgeRations += row.badgeRations;
    return acc;
  }, emptyTotals());
}

export interface LpjDayRekap {
  day: CheckinDay;
  date: string;
  schedule: string;
  rows: LpjRekapRow[];
  total: LpjTotals;
  canonicalDay: number;
  duplicatesDay: number;
}

export function lpjDays(teams: readonly CheckinTeam[]): LpjDayRekap[] {
  return ([1, 2] as const).map((day) => {
    const rows = lpjRekap(teams, day);
    const people = lpjPeople(teams, day);
    const canonicalDay = people.filter((person) => !person.allocatedAt).length;
    return {
      day,
      date: daySchedules[day].date,
      schedule: daySchedules[day].categories,
      rows,
      total: sumLpjRows(rows),
      canonicalDay,
      duplicatesDay: people.length - canonicalDay,
    };
  });
}

/** Baris rekap penuh untuk ekspor CSV/XLSX LPJ (PRD §4.2, sitemap §58). */
export function getLpjReport(days: readonly LpjDayRekap[]): (string | number)[][] {
  return [
    [
      'Hari', 'Tanggal (ISO)', 'Jadwal', 'Kategori', 'Nomor register', 'Tim terdaftar', 'Tim hadir',
      'Personil (baris)', 'Personil hadir', 'Kokarde diserahkan', 'Perlu stiker merah',
      'Identitas kanonik', 'Duplikasi dicegah', 'Jatah konsumsi', 'Jatah kokarde',
    ],
    ...days.flatMap(({ day, date, schedule, rows }) => rows.map((row) => [
      `Hari ${day}`, date, schedule, row.category, row.register,
      row.teams, row.teamsPresent, row.personnel, row.attended, row.badges, row.optOut,
      row.canonical, row.duplicates, row.consumption, row.badgeRations,
    ])),
  ];
}

// assert-based self-check: deduplikasi kanonik, total per hari, nomor register, dan bentuk laporan.
const fixture: CheckinTeam[] = [
  {
    code: 'LFJ-001', name: 'Tim A', institution: 'SMA Contoh', category: 'Line Follower Junior',
    day: 1, status: 'VERIFIED',
    members: [
      { id: 'a1', name: 'Dosen Sama', role: 'PEMBINA', attendedAt: '2027-03-06T08:00:00+07:00' },
      { id: 'a2', name: 'Ketua A', role: 'KETUA' },
    ],
  },
  {
    code: 'RS-001', name: 'Tim B', institution: 'SMK Contoh', category: 'Robot Sumo',
    day: 1, status: 'VERIFIED',
    members: [{ id: 'b1', name: 'Dosen Sama', role: 'PEMBINA', sharedBadgeTeam: 'Tim A (LFJ-001)' }],
  },
];
if (process.env.NODE_ENV !== 'production' && (
  lpjRekap(fixture, 1).find((row) => row.category === 'Robot Sumo')?.duplicates !== 1 ||
  lpjRekap(fixture, 1).find((row) => row.category === 'Robot Sumo')?.consumption !== 0 ||
  lpjPeople(fixture, 1).filter((person) => !person.allocatedAt).length !== 2 ||
  lpjDays(fixture)[0].total.canonical !== 2 ||
  lpjDays(fixture)[0].canonicalDay !== lpjDays(fixture)[0].total.canonical ||
  lpjDays(fixture)[0].duplicatesDay !== 1 ||
  lpjRegister(1, 'Robot Sumo') !== 'MRCXI/LPJ/H1/RS/____' ||
  getLpjReport(lpjDays(fixture)).length !== 3 ||
  getLpjReport(lpjDays(fixture))[0].length !== 15
)) throw new Error('Logika rekap LPJ MRC XI tidak sesuai.');
