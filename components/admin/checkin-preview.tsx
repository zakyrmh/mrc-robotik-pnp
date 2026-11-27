'use client';

import { useState, type FormEvent } from 'react';
import {
  AlertTriangle, BadgeCheck, Check, CircleAlert, Printer, ScanLine, Search, ShieldCheck, Users,
} from 'lucide-react';
import { memberRoles } from '@/lib/admin-verifikasi';
import {
  daySchedules, dayStats, eligibleIds, findTeam, resolveTeam, teamStatuses,
  type CheckinDay, type CheckinMember, type CheckinOverride, type CheckinOverrides,
  type CheckinTeam, type TeamStatus,
} from '@/lib/admin-checkin';

const panel = 'min-w-0 rounded-lg border border-border bg-card';
const control = 'min-h-11 w-full min-w-0 rounded-md border border-border-strong bg-background px-3 text-sm text-foreground';
const buttonBase = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:border-border-strong disabled:bg-background disabled:text-muted-foreground';
const buttonOutline = `${buttonBase} border-border-strong bg-background text-primary enabled:hover:bg-primary-soft`;
const buttonPrimary = `${buttonBase} border-primary bg-primary text-primary-foreground enabled:hover:bg-primary-hover`;
const numeric = 'font-mono tabular-nums';
const successChip = 'inline-flex items-center gap-1 rounded-full border border-[#bbf7d0] bg-[#dcfce7] px-2 py-0.5 text-xs font-semibold text-[#15803d]';
const idleChip = 'inline-flex items-center gap-1 rounded-full border border-[#cbd5e1] bg-[#f1f5f9] px-2 py-0.5 text-xs font-medium text-[#475569]';
const statusStyles: Record<TeamStatus, string> = {
  VERIFIED: 'border-[#bbf7d0] bg-[#dcfce7] text-[#15803d]',
  DISQUALIFIED: 'border-[#fecaca] bg-[#fee2e2] text-[#b91c1c]',
  DRAFT_BERKAS: 'border-[#cbd5e1] bg-[#f1f5f9] text-[#475569]',
};
const wibTime = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' });
const wibDate = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' });

function dayLabel(date: string) {
  return wibDate.format(new Date(`${date}T00:00:00+07:00`));
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 border-t border-border pt-2">
      <dt className="text-xs font-medium text-secondary-foreground">{label}</dt>
      <dd className={`mt-0.5 text-lg font-bold ${numeric}`}>{value}</dd>
    </div>
  );
}

function MemberRow({ member, checked, onToggle }: { member: CheckinMember; checked: boolean; onToggle: () => void }) {
  return (
    <li className="flex flex-wrap items-start gap-3 border-t border-border px-4 py-3 sm:px-5">
      <input type="checkbox" checked={checked} onChange={onToggle} aria-label={`Pilih ${member.name}`} className="mt-1 size-4 shrink-0 accent-primary" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="min-w-0 text-sm font-semibold wrap-anywhere">{member.name}</p>
          <span className="rounded-sm bg-muted px-2 py-0.5 text-xs font-medium text-secondary-foreground">{memberRoles[member.role]}</span>
          {member.promoOptOut && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#fecaca] bg-[#fee2e2] px-2 py-0.5 text-xs font-semibold text-[#b91c1c]">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-[#b91c1c]" /> Opt-out promosi
            </span>
          )}
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {member.attendedAt
            ? <span className={successChip}><Check aria-hidden="true" className="size-3" /> Hadir <time dateTime={member.attendedAt} className={numeric}>{wibTime.format(new Date(member.attendedAt))}</time></span>
            : <span className={idleChip}>Belum hadir</span>}
          {member.badgeDeliveredAt
            ? <span className={successChip}><BadgeCheck aria-hidden="true" className="size-3" /> Kokarde <time dateTime={member.badgeDeliveredAt} className={numeric}>{wibTime.format(new Date(member.badgeDeliveredAt))}</time></span>
            : <span className={idleChip}>Kokarde belum diserahkan</span>}
          {member.badgeReceivedBy && <span className="text-xs text-secondary-foreground">Penerima: {member.badgeReceivedBy}</span>}
        </div>
      </div>
    </li>
  );
}

/** Lembar tanda tangan basah untuk arsip LPJ; hanya tampil saat dicetak dari browser. */
function PresenceSheet({ teams, day }: { teams: CheckinTeam[]; day: CheckinDay }) {
  const schedule = daySchedules[day];
  const rows = teams.filter((team) => team.day === day).flatMap((team) => team.members.map((member) => ({ team, member })));
  const cell = 'border border-foreground px-2 py-2';
  return (
    <section className="hidden print:block" aria-label="Lembar presensi fisik LPJ">
      <h1 className="font-display text-lg font-bold">Lembar Presensi Fisik — MRC XI 2027</h1>
      <p className="mt-1 text-sm">
        {schedule.label} · <time dateTime={schedule.date}>{dayLabel(schedule.date)}</time> · {schedule.categories} · Meja Registrasi Gedung PKM PNP
      </p>
      <table className="mt-4 w-full border-collapse text-left text-xs">
        <thead>
          <tr>{['No', 'Kode tim', 'Nama tim', 'Kategori', 'Nama personil', 'Peran', 'Hadir', 'Kokarde', 'Stiker merah', 'Tanda tangan basah'].map((label) => (
            <th key={label} scope="col" className={`${cell} py-1.5 font-semibold`}>{label}</th>
          ))}</tr>
        </thead>
        <tbody>
          {rows.map(({ team, member }, index) => (
            <tr key={`${team.code}-${member.id}`}>
              <td className={`${cell} ${numeric}`}>{index + 1}</td>
              <td className={`${cell} ${numeric}`}>{team.code}</td>
              <td className={cell}>{team.name}</td>
              <td className={cell}>{team.category}</td>
              <td className={cell}>{member.name}</td>
              <td className={cell}>{memberRoles[member.role]}</td>
              <td className={cell}>{member.attendedAt ? 'Hadir' : ''}</td>
              <td className={cell}>{member.badgeDeliveredAt ? 'Diserahkan' : ''}</td>
              <td className={cell}>{member.promoOptOut ? 'YA' : ''}</td>
              <td className={`${cell} py-4`} />
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-xs">Nomor register: MRCXI/LPJ/H{day}/____ · Dicetak dari pratinjau data simulasi, bukan arsip resmi.</p>
      <div className="mt-6 flex justify-between gap-8 text-xs">
        <p>Petugas meja registrasi<br /><br />_______________________</p>
        <p>Mengetahui, Ketua Panitia<br /><br />_______________________</p>
      </div>
    </section>
  );
}

export function CheckinPreview({ teams }: { teams: CheckinTeam[] }) {
  const [overrides, setOverrides] = useState<CheckinOverrides>({});
  const [activeCode, setActiveCode] = useState(teams[0]?.code ?? '');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [recipient, setRecipient] = useState('');
  const [day, setDay] = useState<CheckinDay>(1);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [scanCursor, setScanCursor] = useState(1);

  const resolved = teams.map((team) => resolveTeam(team, overrides));
  const team = resolved.find((row) => row.code === activeCode) ?? resolved[0];
  if (!team) {
    return <main id="checkin" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[1440px] px-4 py-6"><p className="text-sm text-secondary-foreground">Antrean check-in kosong.</p></main>;
  }

  const blocked = team.status !== 'VERIFIED';
  const stats = dayStats(resolved, day);
  const sharedPembina = team.members.find((member) => member.sharedBadgeTeam);
  const optOut = team.members.filter((member) => member.promoOptOut);
  const recipientName = team.members.find((member) => member.id === recipient)?.name;
  const demoPayloads = teams.map((row) => `MRC11-TEAM-${row.code}`);

  function loadTeam(raw: string) {
    const found = findTeam(resolved, raw);
    setError('');
    if (!found) {
      setNotice('');
      setError('Kode QR tidak dikenali. Periksa E-Tiket peserta atau cari kode tim secara manual.');
      return;
    }
    setActiveCode(found.code);
    setSelected([]);
    setRecipient('');
    setDay(found.day);
    setNotice(`${found.name} (${found.code}) dimuat.`);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    loadTeam(query);
  }

  function simulateScan() {
    const payload = demoPayloads[scanCursor % demoPayloads.length];
    setScanCursor((cursor) => cursor + 1);
    setQuery(payload);
    loadTeam(payload);
  }

  function toggle(id: string) {
    setSelected((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }

  function applyAction(kind: 'hadir' | 'kokarde') {
    if (!selected.length) { setNotice('Pilih minimal satu anggota terlebih dahulu.'); return; }
    const eligible = eligibleIds(team.members, selected, kind === 'hadir' ? 'attendedAt' : 'badgeDeliveredAt');
    if (!eligible.length) {
      setNotice(kind === 'hadir'
        ? 'Semua anggota terpilih sudah tercatat hadir; tidak ada perubahan.'
        : 'Kokarde anggota terpilih sudah diserahkan; tidak diterbitkan kokarde baru.');
      return;
    }
    const at = new Date().toISOString();
    const patch: CheckinOverride = kind === 'hadir'
      ? { attendedAt: at }
      : { badgeDeliveredAt: at, badgeReceivedBy: recipientName ? `Diwakilkan: ${recipientName}` : undefined };
    setOverrides((current) => {
      const own = { ...(current[team.code] ?? {}) };
      for (const id of eligible) own[id] = { ...(own[id] ?? {}), ...patch };
      return { ...current, [team.code]: own };
    });
    setError('');
    setNotice(kind === 'hadir'
      ? `${eligible.length} anggota tercatat hadir fisik. Status kokarde tidak berubah.`
      : `Kokarde diserahkan untuk ${eligible.length} anggota${recipientName ? `, diterima ${recipientName}` : ''}. Status kehadiran tidak berubah.`);
    setSelected([]);
  }

  return (
    <main id="checkin" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[1440px] scroll-mt-16 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 xl:scroll-mt-0 print:p-0">
      <div className="space-y-5 print:hidden">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-balance sm:text-3xl">Presensi Hari-H</h1>
            <p className="mt-1 max-w-prose text-sm text-secondary-foreground">
              Pindai E-Tiket QR atau cari kode tim, catat kehadiran fisik dan serah terima kokarde secara terpisah, lalu cetak lembar presensi tanda tangan basah per hari lomba. Data pada halaman ini adalah simulasi.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1.5 text-xs font-semibold text-secondary-foreground"><ShieldCheck aria-hidden="true" className="size-3.5" /> Role CHECKIN_DESK</span>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#bae6fd] bg-[#e0f2fe] px-3 py-1.5 text-xs font-semibold text-[#0369a1]"><CircleAlert aria-hidden="true" className="size-3.5" /> Preview · Data simulasi</span>
          </div>
        </header>

        <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(19rem,0.8fr)_minmax(0,1.2fr)]">
          <section aria-labelledby="scanner-title" className={`${panel} flex flex-col`}>
            <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
              <h2 id="scanner-title" className="font-display text-lg font-bold">Pemindai QR Tiket</h2>
              <span className="rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-semibold text-secondary-foreground">Simulasi</span>
            </div>
            <div className="space-y-4 p-4 sm:p-5">
              <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-lg border border-border bg-surface px-6 text-center">
                <div aria-hidden="true" className="pointer-events-none absolute inset-[14%]">
                  <span className="absolute top-0 left-0 size-6 border-t-2 border-l-2 border-primary" />
                  <span className="absolute top-0 right-0 size-6 border-t-2 border-r-2 border-primary" />
                  <span className="absolute bottom-0 left-0 size-6 border-b-2 border-l-2 border-primary" />
                  <span className="absolute bottom-0 right-0 size-6 border-b-2 border-r-2 border-primary" />
                </div>
                <ScanLine aria-hidden="true" className="relative size-8 text-primary" />
                <p className="relative mt-2 text-sm font-semibold">Kamera tidak aktif pada pratinjau</p>
                <p className="relative mt-1 max-w-[30ch] text-xs text-secondary-foreground">Pindai contoh payload QR atau cari kode tim secara manual.</p>
              </div>

              <form onSubmit={submitSearch} className="space-y-1.5">
                <label htmlFor="checkin-search" className="text-sm font-semibold">Cari kode tim / payload QR</label>
                <div className="flex gap-2">
                  <span className="relative min-w-0 flex-1">
                    <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input id="checkin-search" type="search" className={`${control} pl-9 font-mono placeholder:font-sans placeholder:text-muted-foreground`} placeholder="MRC11-TEAM-LFJ-012" value={query} onChange={(event) => { setQuery(event.target.value); setError(''); }} />
                  </span>
                  <button type="submit" className={buttonOutline}>Cari</button>
                </div>
              </form>
              <button type="button" className={`${buttonPrimary} w-full`} onClick={simulateScan}><ScanLine aria-hidden="true" className="size-4" /> Pindai contoh QR</button>
              {error && <p role="alert" className="flex gap-2 rounded-md border border-[#fecaca] bg-[#fee2e2] p-3 text-sm text-[#b91c1c]"><AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{error}</p>}
              {notice && <p role="status" className="rounded-md bg-surface p-3 text-sm text-secondary-foreground">{notice}</p>}
              <p className="border-t border-border pt-3 text-xs text-muted-foreground">Format E-Tiket: <span className="font-mono">MRC11-TEAM-[KODE]</span>. Kamera dan API check-in produksi mengikuti rancangan di <span className="font-mono">docs/</span>.</p>
            </div>
          </section>

          <section aria-labelledby="team-title" className={`${panel} flex flex-col`}>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <h2 id="team-title" className="font-display text-lg font-bold">Detail tim &amp; presensi</h2>
                <p className={`mt-0.5 text-xs text-secondary-foreground ${numeric}`}>{team.code}</p>
              </div>
              <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyles[team.status]}`}>{teamStatuses[team.status]}</span>
            </div>

            {blocked ? (
              <div className="flex-1 p-4 sm:p-5">
                <p role="alert" className="flex gap-3 rounded-md border border-[#fecaca] bg-[#fee2e2] p-4 text-sm text-[#b91c1c]">
                  <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
                  <span>
                    <strong className="block font-bold">Check-in ditolak</strong>
                    Status tim {team.name} adalah {teamStatuses[team.status]}. Hanya tim berstatus Terverifikasi yang dapat diproses di meja registrasi. Arahkan peserta ke meja verifikasi berkas.
                  </span>
                </p>
              </div>
            ) : (
              <>
                <dl className="grid grid-cols-1 gap-x-4 gap-y-3 px-4 py-4 text-sm sm:grid-cols-2 sm:px-5">
                  <div className="min-w-0"><dt className="text-xs font-medium text-muted-foreground">Nama tim</dt><dd className="mt-0.5 font-semibold wrap-anywhere">{team.name}</dd></div>
                  <div className="min-w-0"><dt className="text-xs font-medium text-muted-foreground">Kategori</dt><dd className="mt-0.5">{team.category}</dd></div>
                  <div className="min-w-0"><dt className="text-xs font-medium text-muted-foreground">Instansi</dt><dd className="mt-0.5 wrap-anywhere">{team.institution}</dd></div>
                  <div className="min-w-0"><dt className="text-xs font-medium text-muted-foreground">Hari lomba</dt><dd className="mt-0.5">{daySchedules[team.day].label} · <time dateTime={daySchedules[team.day].date}>{dayLabel(daySchedules[team.day].date)}</time></dd></div>
                </dl>

                {sharedPembina && (
                  <p role="status" className="mx-4 mb-4 flex gap-2 rounded-md border border-[#bbf7d0] bg-[#dcfce7] p-3 text-sm text-[#15803d] sm:mx-5">
                    <BadgeCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                    Kokarde pembina {sharedPembina.name} telah diserahkan pada tim {sharedPembina.sharedBadgeTeam}. Jangan terbitkan kokarde pembina atau jatah konsumsi tambahan.
                  </p>
                )}
                {optOut.length > 0 && (
                  <p role="alert" className="mx-4 mb-4 flex gap-2 rounded-md border border-[#fecaca] bg-[#fee2e2] p-3 text-sm text-[#b91c1c] sm:mx-5">
                    <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-[#b91c1c]" />
                    <span>
                      <strong className="block font-bold">OPT-OUT PROMOSI — Wajib Tempel Stiker Merah pada Kokarde Fisik!</strong>
                      {optOut.map((member) => member.name).join(', ')} menolak dokumentasi promosi. Tim Media tidak boleh mengambil foto close-up.
                    </span>
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 sm:px-5">
                  <h3 className="font-display font-bold">Daftar anggota &amp; kokarde</h3>
                  <button type="button" className="rounded-md px-2 py-1.5 text-xs font-semibold text-primary hover:bg-primary-soft" onClick={() => setSelected(selected.length === team.members.length ? [] : team.members.map((member) => member.id))}>
                    {selected.length === team.members.length ? 'Kosongkan pilihan' : 'Pilih semua'}
                  </button>
                </div>
                <ul className="pb-1">
                  {team.members.map((member) => (
                    <MemberRow key={member.id} member={member} checked={selected.includes(member.id)} onToggle={() => toggle(member.id)} />
                  ))}
                </ul>

                <div className="space-y-3 border-t border-border px-4 py-4 sm:px-5">
                  <label htmlFor="badge-recipient" className="grid gap-1.5 text-sm font-semibold">
                    Penerima kokarde
                    <select id="badge-recipient" className={`${control} font-medium`} value={recipient} onChange={(event) => setRecipient(event.target.value)}>
                      <option value="">Masing-masing anggota (ambil langsung)</option>
                      {team.members.map((member) => <option key={member.id} value={member.id}>Diwakilkan: {member.name} · {memberRoles[member.role]}</option>)}
                    </select>
                  </label>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <button type="button" className={buttonOutline} disabled={blocked} onClick={() => applyAction('hadir')}><Users aria-hidden="true" className="size-4" /> Catat Hadir Fisik</button>
                    <button type="button" className={buttonPrimary} disabled={blocked} onClick={() => applyAction('kokarde')}><BadgeCheck aria-hidden="true" className="size-4" /> Serahkan Kokarde</button>
                  </div>
                  <p className="text-xs text-secondary-foreground">Kehadiran fisik dan penyerahan kokarde adalah dua status terpisah. Kokarde yang diwakilkan tidak menandai anggota hadir; kokarde yang sudah diserahkan tidak diterbitkan ulang.</p>
                </div>
              </>
            )}
          </section>
        </div>

        <section aria-labelledby="recap-title" className={panel}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
            <h2 id="recap-title" className="font-display text-lg font-bold">Rekap presensi</h2>
            <div role="group" aria-label="Pilih hari lomba" className="inline-flex rounded-md border border-border bg-muted p-0.5">
              {([1, 2] as const).map((value) => (
                <button key={value} type="button" aria-pressed={day === value} onClick={() => setDay(value)} className={`min-h-9 rounded-sm px-3 text-sm font-semibold ${day === value ? 'bg-card text-primary shadow-xs' : 'text-secondary-foreground hover:text-primary'}`}>{daySchedules[value].label}</button>
              ))}
            </div>
          </div>
          <div className="space-y-4 p-4 sm:p-5">
            <p className="text-sm text-secondary-foreground"><time dateTime={daySchedules[day].date}>{dayLabel(daySchedules[day].date)}</time> · {daySchedules[day].categories}</p>
            <dl aria-label="Ringkasan presensi" className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
              <Stat label="Tim hadir" value={`${stats.teamsPresent} / ${stats.teams}`} />
              <Stat label="Personil hadir" value={`${stats.attended} / ${stats.personnel}`} />
              <Stat label="Kokarde diserahkan" value={`${stats.badges} / ${stats.personnel}`} />
              <Stat label="Perlu stiker merah" value={String(stats.optOut)} />
            </dl>
            <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
              <button type="button" className={buttonPrimary} onClick={() => window.print()}><Printer aria-hidden="true" className="size-4" /> Cetak lembar presensi LPJ</button>
              <p className="text-xs text-secondary-foreground">Lembar memuat kolom tanda tangan basah dan nomor register untuk arsip LPJ.</p>
            </div>
          </div>
        </section>
      </div>
      <PresenceSheet teams={resolved} day={day} />
    </main>
  );
}
