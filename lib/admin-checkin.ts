import { memberRoles } from './admin-verifikasi';

export type CheckinDay = 1 | 2;
export type TeamStatus = 'VERIFIED' | 'DISQUALIFIED' | 'DRAFT_BERKAS';

export interface CheckinMember {
  id: string;
  name: string;
  role: keyof typeof memberRoles;
  promoOptOut?: boolean;
  /** Tim lain tempat kokarde pembina kanonik ini sudah lebih dulu diserahkan. */
  sharedBadgeTeam?: string;
  attendedAt?: string;
  badgeDeliveredAt?: string;
  badgeReceivedBy?: string;
}

export interface CheckinTeam {
  code: string;
  name: string;
  institution: string;
  category: string;
  day: CheckinDay;
  status: TeamStatus;
  members: CheckinMember[];
}

export const teamStatuses: Record<TeamStatus, string> = {
  VERIFIED: 'Terverifikasi',
  DISQUALIFIED: 'Diskualifikasi',
  DRAFT_BERKAS: 'Berkas belum lengkap',
};

export const daySchedules: Record<CheckinDay, { label: string; date: string; categories: string }> = {
  1: { label: 'Hari 1', date: '2027-03-06', categories: 'Line Follower Junior & Robot Sumo' },
  2: { label: 'Hari 2', date: '2027-03-07', categories: 'Line Follower Umum & Robot Soccer' },
};

export type CheckinOverride = Partial<Pick<CheckinMember, 'attendedAt' | 'badgeDeliveredAt' | 'badgeReceivedBy'>>;
export type CheckinOverrides = Record<string, Record<string, CheckinOverride>>;

/** Payload E-Tiket `MRC11-TEAM-[KODE]` diterima sama dengan kode tim langsung. */
export function normalizeScan(raw: string) {
  const value = raw.trim().toLocaleUpperCase('id-ID');
  return /^MRC11-TEAM-(.+)$/.exec(value)?.[1] ?? value;
}

export function findTeam(teams: readonly CheckinTeam[], raw: string) {
  const query = normalizeScan(raw);
  if (!query) return undefined;
  const exact = teams.find((team) => team.code.toLocaleUpperCase('id-ID') === query);
  if (exact) return exact;
  const needle = query.toLocaleLowerCase('id-ID');
  return teams.find((team) => `${team.code} ${team.name} ${team.institution}`.toLocaleLowerCase('id-ID').includes(needle));
}

export function resolveTeam(team: CheckinTeam, overrides: CheckinOverrides): CheckinTeam {
  const own = overrides[team.code];
  if (!own) return team;
  return { ...team, members: team.members.map((member) => own[member.id] ? { ...member, ...own[member.id] } : member) };
}

/** Kehadiran dan kokarde tidak boleh dicatat ulang; anggota yang sudah berstatus dilewati. */
export function eligibleIds(members: readonly CheckinMember[], ids: readonly string[], field: 'attendedAt' | 'badgeDeliveredAt') {
  return members.filter((member) => ids.includes(member.id) && !member[field]).map((member) => member.id);
}

export function dayStats(teams: readonly CheckinTeam[], day: CheckinDay) {
  const rows = teams.filter((team) => team.day === day);
  const members = rows.flatMap((team) => team.members);
  return {
    teams: rows.length,
    teamsPresent: rows.filter((team) => team.members.some((member) => member.attendedAt)).length,
    attended: members.filter((member) => member.attendedAt).length,
    badges: members.filter((member) => member.badgeDeliveredAt).length,
    personnel: members.length,
    optOut: members.filter((member) => member.promoOptOut).length,
  };
}

// assert-based self-check: payload QR ternormalisasi dan kokarde tidak diterbitkan ulang.
const fixture: CheckinMember[] = [
  { id: 'a', name: 'A', role: 'KETUA', badgeDeliveredAt: '2027-03-06T08:00:00+07:00' },
  { id: 'b', name: 'B', role: 'ANGGOTA' },
];
if (process.env.NODE_ENV !== 'production' && (
  normalizeScan('  mrc11-team-lfj-012 ') !== 'LFJ-012' ||
  normalizeScan('MRC11-TEAM-SC-008') !== 'SC-008' ||
  normalizeScan('LFJ-012') !== 'LFJ-012' ||
  eligibleIds(fixture, ['a', 'b'], 'badgeDeliveredAt').join() !== 'b' ||
  eligibleIds(fixture, ['a', 'b'], 'attendedAt').join() !== 'a,b'
)) throw new Error('Logika check-in MRC XI tidak sesuai.');
