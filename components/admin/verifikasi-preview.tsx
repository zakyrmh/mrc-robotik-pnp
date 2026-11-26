/* eslint-disable @next/next/no-img-element -- DESIGN.md melarang optimasi next/image untuk berkas peserta dari Supabase Storage. */
'use client';

import { useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle, BadgeCheck, CheckCircle2, ClipboardCheck, FileWarning, Info, LockKeyhole, X,
} from 'lucide-react';
import {
  ageOnEventDay, EVENT_DATE_AT, isJuniorCategory, memberRoles, verificationStatuses,
  type VerificationMember, type VerificationStatus, type VerificationTeam,
} from '@/lib/admin-verifikasi';

const panel = 'min-w-0 rounded-lg border border-border bg-card';
const buttonBase = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:border-border-strong disabled:bg-background disabled:text-muted-foreground';
const buttonOutline = `${buttonBase} border-border-strong bg-background text-primary enabled:hover:bg-primary-soft`;
const buttonPrimary = `${buttonBase} border-primary bg-primary text-primary-foreground enabled:hover:bg-primary-hover`;
const statusStyles: Record<VerificationStatus, string> = {
  SUBMITTED: 'border-[#bae6fd] bg-[#e0f2fe] text-[#0369a1]',
  REVISION_REQUIRED: 'border-[#fde68a] bg-[#fef3c7] text-[#b45309]',
  VERIFIED: 'border-[#bbf7d0] bg-[#dcfce7] text-[#15803d]',
};
const dateTime = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' });
const shortDate = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'Asia/Jakarta' });
const eventDayLabel = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })
  .format(new Date(`${EVENT_DATE_AT}T00:00:00+07:00`));
const numeric = 'font-mono tabular-nums';

type Filter = 'all' | VerificationStatus;
type Decision = { status: VerificationStatus; reason?: string };
type AuditEntry = Decision & { code: string; name: string; at: string };

function StatusBadge({ status }: { status: VerificationStatus }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyles[status]}`}>{verificationStatuses[status]}</span>;
}

function MemberDocuments({ member, junior }: { member: VerificationMember; junior: boolean }) {
  return (
    <div className="rounded-md border border-border bg-background p-3">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="min-w-0 truncate text-sm font-semibold">{member.name}</p>
        <span className="shrink-0 rounded-sm bg-muted px-2 py-0.5 text-xs font-medium text-secondary-foreground">{memberRoles[member.role]}</span>
      </div>
      <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 sm:grid-cols-[7rem_minmax(0,1fr)]">
        <figure className="min-w-0">
          {/* Produksi: <img> native dengan Signed URL Supabase, bukan next/image. */}
          <img src="/images/no-profile.png" alt={`Pas foto ${member.name} (pratinjau simulasi)`} className="aspect-[3/4] w-full rounded-md border border-border bg-background object-cover" />
          <figcaption className="mt-1 text-xs text-muted-foreground">Pas foto · 3:4</figcaption>
        </figure>
        {member.identityDoc ? (
          <figure className="min-w-0">
            {/* object-contain agar nomor identitas di tepi kartu tidak terpotong (DESIGN.md §10). */}
            <img src="/images/kartu-identitas-simulasi.svg" alt={`${member.identityDoc} ${member.name} (pratinjau simulasi)`} className="aspect-[16/10] w-full rounded-md border border-border bg-slate-100 object-contain" />
            <figcaption className="mt-1 text-xs text-muted-foreground">{member.identityDoc} · 16:10 · object-contain</figcaption>
          </figure>
        ) : (
          <div className="flex aspect-[16/10] items-center justify-center rounded-md border border-dashed border-border-strong bg-surface p-3 text-center text-xs text-muted-foreground">
            {junior ? 'Berkas identitas belum tersedia.' : 'Kartu identitas tidak wajib untuk kategori ini.'}
          </div>
        )}
      </div>
    </div>
  );
}

export function VerifikasiPreview({ teams }: { teams: VerificationTeam[] }) {
  const [selectedCode, setSelectedCode] = useState(teams[0]?.code ?? '');
  const [filter, setFilter] = useState<Filter>('all');
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  const found = teams.find((team) => team.code === selectedCode) ?? teams[0];
  if (!found) return <main id="verifikasi" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[1440px] px-4 py-6"><p className="text-sm text-secondary-foreground">Antrean verifikasi kosong.</p></main>;
  const selected: VerificationTeam = found;

  const effective = (team: VerificationTeam): VerificationStatus => decisions[team.code]?.status ?? team.status;
  const status = effective(selected);
  const junior = isJuniorCategory(selected.category);
  const ages = selected.members.map((member) => member.birthDate ? ageOnEventDay(member.birthDate) : undefined);
  const overAge = junior && ages.some((age) => age !== undefined && age >= 19);
  const revisionNote = decisions[selected.code]?.reason ?? selected.revisionNote;
  const visible = teams.filter((team) => filter === 'all' || effective(team) === filter);
  const counts = {
    SUBMITTED: teams.filter((team) => effective(team) === 'SUBMITTED').length,
    REVISION_REQUIRED: teams.filter((team) => effective(team) === 'REVISION_REQUIRED').length,
    VERIFIED: teams.filter((team) => effective(team) === 'VERIFIED').length,
  };

  function recordDecision(target: VerificationTeam, next: VerificationStatus, note?: string) {
    setDecisions((current) => ({ ...current, [target.code]: { status: next, reason: note } }));
    setAudit((current) => [{ code: target.code, name: target.name, status: next, reason: note, at: new Date().toISOString() }, ...current]);
  }

  function openRevision() {
    setReason('');
    setReasonError(false);
    dialog.current?.showModal();
  }

  function submitRevision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const note = reason.trim();
    if (note.length < 10) { setReasonError(true); return; }
    recordDecision(selected, 'REVISION_REQUIRED', note);
    dialog.current?.close();
  }

  return (
    <main id="verifikasi" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[1440px] scroll-mt-16 space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 xl:scroll-mt-0">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="mb-2 text-sm font-semibold text-primary">Preview · Data simulasi</p>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Verifikasi Berkas</h1>
          <p className="mt-1 max-w-prose text-sm text-secondary-foreground">Tinjau kelengkapan pas foto dan identitas tim, validasi usia kategori Junior, lalu tetapkan keputusan lolos atau revisi.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1.5 text-xs font-semibold text-secondary-foreground"><LockKeyhole aria-hidden="true" className="size-3.5" /> Role VERIFICATOR</span>
      </header>

      <div className="flex gap-3 rounded-md border border-amber-200 bg-accent-soft p-4 text-sm text-amber-950">
        <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        <div>
          <h2 className="font-bold">Pratinjau alur verifikator</h2>
          <p className="mt-1">Keputusan di halaman ini hanya mengubah keadaan lokal browser dan tidak disimpan. Pada produksi, berkas dimuat dari bucket privat <code className="font-mono">mrc-documents</code> lewat Signed URL berdurasi 2 menit, akses dibatasi role SSO verifikator, dan setiap keputusan dicatat append-only di <code className="font-mono">mrc.audit_logs</code>.</p>
        </div>
      </div>

      <dl aria-label="Ringkasan antrean verifikasi" className="grid grid-cols-3 gap-3">
        {([
          ['SUBMITTED', 'Menunggu verifikasi', ClipboardCheck],
          ['REVISION_REQUIRED', 'Perlu revisi', FileWarning],
          ['VERIFIED', 'Terverifikasi', BadgeCheck],
        ] as const).map(([key, label, Icon]) => (
          <div key={key} className={`${panel} flex flex-col gap-2 p-3 sm:p-4`}>
            <dt className="flex items-start gap-2 text-xs font-medium text-secondary-foreground sm:text-sm"><Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />{label}</dt>
            <dd className={`text-lg font-bold tracking-tight sm:text-2xl ${numeric}`}>{counts[key]}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-5 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <section aria-labelledby="queue-heading" className={`${panel} h-fit p-4 sm:p-5`}>
          <h2 id="queue-heading" className="font-display text-lg font-bold">Antrean verifikasi</h2>
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter status antrean">
            {([['all', 'Semua'], ['SUBMITTED', 'Menunggu'], ['REVISION_REQUIRED', 'Revisi'], ['VERIFIED', 'Lolos']] as const).map(([value, label]) => (
              <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors motion-reduce:transition-none ${filter === value ? 'border-primary bg-primary text-primary-foreground' : 'border-border-strong bg-background text-secondary-foreground hover:bg-muted'}`}>{label}</button>
            ))}
          </div>
          <p role="status" className="mt-3 text-sm text-secondary-foreground">{visible.length} tim ditampilkan</p>
          <ul className="mt-2 divide-y divide-border">
            {visible.map((team) => {
              const current = team.code === selected.code;
              return (
                <li key={team.code}>
                  <button type="button" aria-current={current ? 'true' : undefined} onClick={() => setSelectedCode(team.code)} className={`w-full rounded-md px-2.5 py-3 text-left transition-colors motion-reduce:transition-none ${current ? 'bg-primary-soft' : 'hover:bg-muted'}`}>
                    <span className="flex items-start justify-between gap-2"><span className="min-w-0 text-sm font-semibold text-foreground">{team.name}</span><StatusBadge status={effective(team)} /></span>
                    <span className="mt-1 block text-xs text-secondary-foreground">{team.institution}</span>
                    <span className={`mt-1 block text-xs text-muted-foreground ${numeric}`}>{team.code} · Batch {team.batch}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {!visible.length && <p className="mt-3 text-sm text-secondary-foreground">Tidak ada tim pada filter ini.</p>}
        </section>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <section aria-labelledby="documents-heading" className="min-w-0 rounded-lg border border-border bg-surface p-4 sm:p-5">
            <h2 id="documents-heading" className="font-display text-lg font-bold">Berkas identitas</h2>
            <p className="mt-1 text-sm text-secondary-foreground">Panggung pratinjau netral. Pas foto 3:4, kartu identitas 16:10 dengan <code className="font-mono">object-contain</code> agar nomor di tepi kartu tidak terpotong.</p>
            <div className="mt-4 space-y-3">
              {selected.members.map((member) => <MemberDocuments key={member.name} member={member} junior={junior} />)}
            </div>
            <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">Berkas simulasi. Produksi memuat gambar asli via tag <code className="font-mono">&lt;img&gt;</code> native + Signed URL Supabase (TTL 2 menit); tanpa optimasi gambar Next.js.</p>
          </section>

          <div className="min-w-0 space-y-5">
            <section aria-labelledby="team-heading" className={`${panel} p-4 sm:p-5`}>
              <h2 id="team-heading" className="font-display text-lg font-bold">Data tim</h2>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div className="col-span-2"><dt className="text-secondary-foreground">Nama tim</dt><dd className="font-semibold">{selected.name}</dd></div>
                <div><dt className="text-secondary-foreground">Kode tim</dt><dd className={`text-xs ${numeric}`}>{selected.code}</dd></div>
                <div><dt className="text-secondary-foreground">Batch</dt><dd className={numeric}>{selected.batch}</dd></div>
                <div className="col-span-2"><dt className="text-secondary-foreground">Kategori / instansi</dt><dd>{selected.category} · {selected.institution}</dd></div>
                <div className="col-span-2"><dt className="text-secondary-foreground">Diajukan</dt><dd><time dateTime={selected.submittedAt}>{dateTime.format(new Date(selected.submittedAt))} WIB</time></dd></div>
                <div className="col-span-2"><dt className="text-secondary-foreground">Status berkas</dt><dd className="mt-1"><StatusBadge status={status} /></dd></div>
              </dl>

              <h3 className="mt-5 border-t border-border pt-4 text-sm font-semibold">Anggota &amp; validasi usia</h3>
              <p className="mt-1 text-xs text-secondary-foreground">
                {junior ? `Usia dihitung per ${eventDayLabel} (hari-H). Wajib di bawah 19 tahun; verifikasi memakai tanggal lahir + kartu pelajar, tanpa NIK/NISN/NIM (UU PDP).` : 'Kategori ini tidak mensyaratkan batas usia; pas foto tetap wajib untuk kokarde.'}
              </p>
              <ul className="mt-2 divide-y divide-border text-sm">
                {selected.members.map((member, index) => {
                  const age = ages[index];
                  const flagged = junior && age !== undefined && age >= 19;
                  return (
                    <li key={member.name} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <div className="min-w-0"><p className="font-medium">{member.name}</p><p className="text-xs text-secondary-foreground">{memberRoles[member.role]}{member.birthDate && ` · Lahir ${shortDate.format(new Date(`${member.birthDate}T00:00:00+07:00`))}`}</p></div>
                      {age !== undefined && junior ? (
                        <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs font-semibold ${flagged ? 'border-[#fecaca] bg-[#fee2e2] text-[#b91c1c]' : 'border-[#bbf7d0] bg-[#dcfce7] text-[#15803d]'}`}>{age} tahun · {flagged ? 'Melebihi batas' : 'Sesuai'}</span>
                      ) : <span className="text-xs text-muted-foreground">Usia tidak diverifikasi</span>}
                    </li>
                  );
                })}
              </ul>
              {junior && <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#15803d]"><CheckCircle2 aria-hidden="true" className="size-3.5" /> Izin orang tua/wali tercatat (Active Consent).</p>}
              {revisionNote && <p role="status" className="mt-3 rounded-md border border-amber-200 bg-accent-soft p-3 text-sm text-amber-950"><span className="font-semibold">Catatan revisi: </span>{revisionNote}</p>}
            </section>

            <section aria-labelledby="decision-heading" className={`${panel} p-4 sm:p-5`} aria-live="polite">
              <h2 id="decision-heading" className="font-display text-lg font-bold">Keputusan verifikasi</h2>
              {status === 'VERIFIED' ? (
                <p className="mt-3 flex items-start gap-2 rounded-md bg-[#dcfce7] p-3 text-sm font-medium text-[#15803d]"><BadgeCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0" />Berkas sudah diverifikasi. E-Tiket QR telah terbit untuk tim ini.</p>
              ) : (
                <>
                  <p className="mt-1 text-sm text-secondary-foreground">Satu tombol untuk satu keputusan. Alasan revisi wajib spesifik agar pembina dapat memperbaiki berkas.</p>
                  {overAge && <p role="alert" className="mt-3 flex items-start gap-2 rounded-md border border-[#fecaca] bg-[#fee2e2] p-3 text-sm text-[#b91c1c]"><AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />Tidak dapat meloloskan: ada anggota berusia 19 tahun atau lebih pada hari-H. Minta revisi atau klarifikasi berkas terlebih dahulu.</p>}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" className={buttonPrimary} disabled={overAge} onClick={() => recordDecision(selected, 'VERIFIED')}><CheckCircle2 aria-hidden="true" className="size-4" /> Setujui (VERIFIED)</button>
                    <button type="button" className={buttonOutline} onClick={openRevision}><FileWarning aria-hidden="true" className="size-4" /> Minta revisi</button>
                  </div>
                </>
              )}
            </section>

            <section aria-labelledby="audit-heading" className={`${panel} p-4 sm:p-5`}>
              <h2 id="audit-heading" className="font-display text-lg font-bold">Riwayat keputusan (sesi ini)</h2>
              {audit.length ? (
                <ol className="mt-3 divide-y divide-border text-sm">
                  {audit.map((entry, index) => (
                    <li key={`${entry.at}-${index}`} className="py-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">{entry.name}</span><StatusBadge status={entry.status} /></div>
                      <time dateTime={entry.at} className={`mt-0.5 block text-xs text-secondary-foreground ${numeric}`}>{dateTime.format(new Date(entry.at))} WIB</time>
                      {entry.reason && <p className="mt-1 text-xs text-secondary-foreground">Alasan: {entry.reason}</p>}
                    </li>
                  ))}
                </ol>
              ) : <p className="mt-2 text-sm text-secondary-foreground">Belum ada keputusan pada sesi ini.</p>}
              <p className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">Produksi: setiap verifikasi manual wajib tercatat append-only di <code className="font-mono">mrc.audit_logs</code> (NFR-AUD-001).</p>
            </section>
          </div>
        </div>
      </div>

      <dialog ref={dialog} aria-labelledby="revision-title" onClose={() => setReasonError(false)} onCancel={(event) => { event.preventDefault(); dialog.current?.close(); }} className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-xl border border-border bg-card text-foreground shadow-floating backdrop:bg-foreground/40">
        <form noValidate onSubmit={submitRevision}>
          <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-border bg-card p-4 sm:px-6">
            <div><h2 id="revision-title" className="font-display text-xl font-bold">Minta revisi berkas</h2><p className="mt-1 text-sm text-secondary-foreground">{selected.name} · <span className={numeric}>{selected.code}</span></p></div>
            <button type="button" aria-label="Tutup" className={`${buttonOutline} size-11 px-0`} onClick={() => dialog.current?.close()}><X aria-hidden="true" className="size-5" /></button>
          </div>
          <div className="space-y-4 p-4 sm:p-6">
            <p className="text-sm text-secondary-foreground">Tuliskan alasan yang spesifik. Contoh: <em>&ldquo;Foto Kartu Pelajar Anggota 2 buram, silakan unggah ulang dengan pencahayaan cukup.&rdquo;</em></p>
            <label htmlFor="revision-reason" className="block text-sm font-semibold">Alasan revisi <span className="font-normal text-muted-foreground">(minimal 10 karakter)</span></label>
            <textarea id="revision-reason" required minLength={10} rows={4} value={reason} onChange={(event) => { setReason(event.target.value); setReasonError(false); }} aria-invalid={reasonError || undefined} aria-describedby={reasonError ? 'revision-error' : undefined} className="min-h-28 w-full rounded-md border border-border-strong bg-background p-3 text-sm text-foreground" placeholder="Jelaskan berkas yang perlu diperbaiki…" />
            {reasonError && <p id="revision-error" role="alert" className="text-sm font-medium text-[#b91c1c]">Alasan revisi terlalu singkat. Jelaskan perbaikan yang diminta.</p>}
            <p className="text-xs text-secondary-foreground">Status tim menjadi <code className="font-mono">REVISION_REQUIRED</code> dan catatan dikirim ke portal pendaftar untuk diunggah ulang sebelum H-14.</p>
          </div>
          <div className="sticky bottom-0 flex flex-wrap justify-end gap-2 border-t border-border bg-card p-4 sm:px-6">
            <button type="button" className={buttonOutline} onClick={() => dialog.current?.close()}>Batal</button>
            <button type="submit" className={buttonPrimary}>Kirim catatan revisi</button>
          </div>
        </form>
      </dialog>
    </main>
  );
}
