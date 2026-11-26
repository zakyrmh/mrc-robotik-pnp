import { documentStatuses } from './admin-registrants';

export type VerificationStatus = 'SUBMITTED' | 'REVISION_REQUIRED' | 'VERIFIED';

// Hari-H MRC XI: 14 hari setelah batas beku data H-14 (20 Februari 2027).
export const EVENT_DATE_AT = '2027-03-06';

export const verificationStatuses = {
  SUBMITTED: documentStatuses.SUBMITTED,
  REVISION_REQUIRED: documentStatuses.REVISION_REQUIRED,
  VERIFIED: documentStatuses.VERIFIED,
} as const;

export const memberRoles = { PEMBINA: 'Pembina', KETUA: 'Ketua tim', ANGGOTA: 'Anggota' } as const;

export interface VerificationMember {
  name: string;
  role: keyof typeof memberRoles;
  birthDate?: string;
  identityDoc?: string;
}

export interface VerificationTeam {
  code: string;
  name: string;
  institution: string;
  category: string;
  batch: 1 | 2;
  status: VerificationStatus;
  submittedAt: string;
  revisionNote?: string;
  members: readonly VerificationMember[];
}

export function isJuniorCategory(category: string) {
  return category.toLocaleLowerCase('id-ID').includes('junior');
}

export function ageOnEventDay(birthDate: string) {
  const [birthYear, birthMonth, birthDay] = birthDate.slice(0, 10).split('-').map(Number);
  const [eventYear, eventMonth, eventDay] = EVENT_DATE_AT.split('-').map(Number);
  let age = eventYear - birthYear;
  if (eventMonth < birthMonth || (eventMonth === birthMonth && eventDay < birthDay)) age -= 1;
  return age;
}

// assert-based self-check: batas usia < 19 tahun tepat pada hari-H.
if (process.env.NODE_ENV !== 'production' && (
  ageOnEventDay('2011-04-18') !== 15 ||
  ageOnEventDay('2008-03-06') !== 19 ||
  ageOnEventDay('2008-03-07') !== 18
)) throw new Error('Perhitungan usia hari-H MRC XI tidak sesuai.');
