'use client';

import { useState, type FormEvent } from 'react';
import {
  AlertTriangle, BadgeCheck, Check, CircleAlert, FileWarning, Gavel, LockKeyhole,
  Paperclip, Printer, Scale, Search, ShieldCheck, X,
} from 'lucide-react';
import {
  baGates, canLock, committeeRoles, dueProcessSteps, emptyBaDraft, findTeam,
  MIN_COMMITTEE, MIN_REASON, nextBaNumber, PROTEST_WINDOW, teamStatuses,
  violationTiers, type BaDraft, type BeritaAcaraCase, type ConflictDeclaration,
  type DisqualificationTeam, type TeamStatus, type ViolationTier,
} from '@/lib/admin-diskualifikasi';

const panel = 'min-w-0 rounded-lg border border-border bg-card';
const control = 'min-h-11 w-full min-w-0 rounded-md border border-border-strong bg-background px-3 text-sm text-foreground';
const buttonBase = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:border-border-strong disabled:bg-background disabled:text-muted-foreground';
const buttonOutline = `${buttonBase} border-border-strong bg-background text-primary enabled:hover:bg-primary-soft`;
const buttonPrimary = `${buttonBase} border-primary bg-primary text-primary-foreground enabled:hover:bg-primary-hover`;
const numeric = 'font-mono tabular-nums';
const chip = 'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold';
const gateMet = 'flex items-start gap-2 rounded-md border border-[#bbf7d0] bg-[#dcfce7] px-2 py-1.5 text-xs font-semibold text-[#15803d]';
const gateIdle = 'flex items-start gap-2 rounded-md border border-border bg-surface px-2 py-1.5 text-xs font-medium text-secondary-foreground';
const statusStyles: Record<TeamStatus, string> = {
  DRAFT_BERKAS: 'border-[#cbd5e1] bg-[#f1f5f9] text-[#475569]',
  SUBMITTED: 'border-[#bae6fd] bg-[#e0f2fe] text-[#0369a1]',
  VERIFIED: 'border-[#bbf7d0] bg-[#dcfce7] text-[#15803d]',
  REVISION_REQUIRED: 'border-[#fde68a] bg-[#fef3c7] text-[#b45309]',
  DISQUALIFIED: 'border-[#fecaca] bg-[#fee2e2] text-[#b91c1c]',
};
const wibDate = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' });
const wibDateTime = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' });

function StatusBadge({ status }: { status: TeamStatus }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyles[status]}`}>{teamStatuses[status]}</span>;
}

/** Lembar Berita Acara fisik untuk tanda tangan basah; hanya tampil saat dicetak dari browser. */
function BaSheet({ data }: { data: BeritaAcaraCase }) {
  const row = 'flex gap-2 border-b border-foreground py-1.5';
  const key = 'w-44 shrink-0 font-semibold';
  return (
    <section className="hidden print:block" aria-label="Berita Acara Diskualifikasi">
      <div className="border-b-2 border-foreground pb-2 text-center">
        <h1 className="font-display text-lg font-bold">BERITA ACARA DISKUALIFIKASI</h1>
        <p className="mt-1 text-sm">Minangkabau Robot Contest XI 2027 · UKM Robotik Politeknik Negeri Padang · Gedung PKM PNP</p>
      </div>
      <p className={`mt-3 text-xs ${numeric}`}>Nomor register: {data.number}</p>

      <div className="mt-3">
        <div className={row}><span className={key}>Tim</span><span>{data.teamName} ({data.teamCode})</span></div>
        <div className={row}><span className={key}>Kategori</span><span>{data.category}</span></div>
        <div className={row}><span className={key}>Instansi</span><span>{data.institution}</span></div>
        <div className={row}><span className={key}>Ketua / PJ tim</span><span>{data.leader}</span></div>
        <div className={row}><span className={key}>Klasifikasi pelanggaran</span><span>{violationTiers[data.tier].label} — {violationTiers[data.tier].sanction}</span></div>
      </div>

      <p className="mt-4 text-xs font-semibold">Pertimbangan &amp; alasan keputusan juri</p>
      <p className="mt-1 text-xs leading-relaxed">{data.reason}</p>

      <div className="mt-4">
        <div className={row}><span className={key}>Berkas bukti</span><span className={`${numeric} wrap-anywhere`}>{data.documentName}</span></div>
        <div className={row}><span className={key}>Hak klarifikasi</span><span>{data.clarification ? 'Diberikan sebelum putusan final' : 'Darurat keselamatan'}</span></div>
        <div className={row}><span className={key}>Konflik kepentingan</span><span>{data.conflict === 'recused' ? `Dicatat: ${data.conflictNote}` : 'Tidak ada konflik kepentingan'}</span></div>
        <div className={row}><span className={key}>Dieksekusi oleh</span><span>{data.decidedBy}</span></div>
        <div className={row}><span className={key}>Waktu putusan</span><span className={numeric}>{wibDateTime.format(new Date(data.createdAt))} WIB</span></div>
      </div>

      <p className="mt-4 text-xs font-semibold">Komite sanksi (minimal {MIN_COMMITTEE} orang)</p>
      <ul className="mt-1 grid grid-cols-2 gap-x-6 text-xs">
        {data.committee.map((role) => (
          <li key={role} className="flex justify-between gap-2 border-b border-foreground py-2"><span>{role}</span><span>________________</span></li>
        ))}
      </ul>

      <p className="mt-4 text-xs leading-relaxed">
        Keputusan: status tim dikunci <strong>DISQUALIFIED</strong> secara permanen. Sesuai S&amp;K MRC XI §5 dan BR-07, tim yang didiskualifikasi karena pelanggaran terbukti tidak berhak menerima refund dalam bentuk apa pun. Keberatan hari-H wajib diajukan tertulis maksimal {PROTEST_WINDOW} setelah laga selesai; putusan Juri bersifat final.
      </p>
      <p className="mt-3 text-xs">
        Ditetapkan di Gedung PKM PNP, <time dateTime={data.createdAt}>{wibDate.format(new Date(data.createdAt))}</time>. Dicetak dari pratinjau data simulasi, bukan arsip resmi.
      </p>

      <div className="mt-8 grid grid-cols-3 gap-8 text-center text-xs">
        {['Ketua Dewan Juri', 'Ketua Panitia', 'Perwakilan tim'].map((role) => (
          <p key={role}>{role}<br /><br />_______________________</p>
        ))}
      </div>
    </section>
  );
}

export function DiskualifikasiPreview({ teams, cases: initialCases }: { teams: DisqualificationTeam[]; cases: BeritaAcaraCase[] }) {
  const [cases, setCases] = useState<BeritaAcaraCase[]>(initialCases);
  const [query, setQuery] = useState('');
  const [activeCode, setActiveCode] = useState(teams[0]?.code ?? '');
  const [draft, setDraft] = useState<BaDraft>(emptyBaDraft);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const team = teams.find((row) => row.code === activeCode) ?? teams[0];
  if (!team) {
    return <main id="diskualifikasi" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[1440px] px-4 py-6"><p className="text-sm text-secondary-foreground">Daftar tim kosong.</p></main>;
  }

  const activeCase = cases.find((item) => item.teamCode === activeCode);
  const status: TeamStatus = activeCase ? 'DISQUALIFIED' : team.status;
  const gates = baGates(draft);
  const ready = canLock(draft);
  const tier = draft.tier;

  function patch(part: Partial<BaDraft>) {
    setDraft((current) => ({ ...current, ...part }));
    setError('');
  }

  function selectTeam(code: string) {
    setActiveCode(code);
    setDraft(emptyBaDraft);
    setError('');
    setNotice('');
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = findTeam(teams, query);
    if (!found) {
      setError('Kode tim tidak dikenali. Cari berdasarkan kode tim, nama tim, atau instansi.');
      setNotice('');
      return;
    }
    selectTeam(found.code);
    setNotice(`${found.name} (${found.code}) dimuat ke Form Berita Acara.`);
  }

  function toggleCommittee(role: string) {
    setDraft((current) => ({
      ...current,
      committee: current.committee.includes(role)
        ? current.committee.filter((item) => item !== role)
        : [...current.committee, role],
    }));
    setError('');
  }

  function openCase(code: string) {
    selectTeam(code);
    document.getElementById('ba-title')?.scrollIntoView({
      block: 'center',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }

  function lockDecision() {
    if (!ready) {
      setError('Putusan belum boleh dikunci. Lengkapi seluruh syarat sah Berita Acara terlebih dahulu.');
      setNotice('');
      return;
    }
    const record: BeritaAcaraCase = {
      number: nextBaNumber(cases.length + 1),
      teamCode: team.code, teamName: team.name, category: team.category,
      institution: team.institution, leader: team.leader,
      tier: tier as ViolationTier,
      reason: draft.reason.trim(),
      documentName: draft.documentName,
      decidedBy: 'Dewan Juri · Super Admin (pratinjau)',
      committee: draft.committee,
      clarification: draft.clarification,
      conflict: draft.conflict,
      conflictNote: draft.conflictNote.trim(),
      createdAt: new Date().toISOString(),
    };
    setCases((current) => [record, ...current]);
    setDraft(emptyBaDraft);
    setError('');
    setNotice(`Berita Acara ${record.number} diterbitkan. Status ${team.code} dikunci permanen (DISQUALIFIED) dan tidak berhak refund.`);
  }

  return (
    <main id="diskualifikasi" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[1440px] scroll-mt-16 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 xl:scroll-mt-0 print:p-0">
      <div className="space-y-5 print:hidden">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-balance sm:text-3xl">Diskualifikasi</h1>
            <p className="mt-1 max-w-prose text-sm text-secondary-foreground">
              Terbitkan Berita Acara Juri, catat pertimbangan dan bukti pelanggaran, lalu kunci status tim menjadi <strong className="font-semibold">DISQUALIFIED</strong>. Putusan bersifat permanen dan tanpa refund. Data pada halaman ini adalah simulasi.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={`${chip} border-border bg-muted text-secondary-foreground`}><ShieldCheck aria-hidden="true" className="size-3.5" /> Role SUPER_ADMIN</span>
            <span className={`${chip} border-[#bae6fd] bg-[#e0f2fe] text-[#0369a1]`}><CircleAlert aria-hidden="true" className="size-3.5" /> Preview · Data simulasi</span>
          </div>
        </header>

        {notice && <p role="status" className="flex gap-2 rounded-md border border-[#bbf7d0] bg-[#dcfce7] p-3 text-sm text-[#15803d]"><BadgeCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{notice}</p>}

        <section aria-labelledby="due-process-title" className={panel}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
            <h2 id="due-process-title" className="font-display text-lg font-bold">SOP &amp; batas wewenang</h2>
            <span className={`${chip} border-[#fde68a] bg-[#fef3c7] text-[#b45309]`}><AlertTriangle aria-hidden="true" className="size-3.5" /> Putusan permanen · tanpa refund</span>
          </div>
          <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
            <div>
              <p className="text-sm text-secondary-foreground">Keputusan sanksi berat berada di wewenang gabungan Dewan Juri dan Panitia Inti (<strong className="font-semibold text-foreground">BR-07</strong>). Ikuti urutan berikut sebelum status tim dikunci:</p>
              <ol className="mt-3 space-y-2 text-sm">
                {dueProcessSteps.map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span aria-hidden="true" className={`inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary ${numeric}`}>{index + 1}</span>
                    <span className="min-w-0">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="space-y-3">
              <p className="flex gap-2 rounded-md border border-[#fecaca] bg-[#fee2e2] p-3 text-sm text-[#b91c1c]">
                <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span>
                  <strong className="block font-bold">Tidak dapat dibatalkan</strong>
                  Status <span className="font-mono">DISQUALIFIED</span> mengunci tim secara permanen dan menggugurkan hak refund (S&amp;K §5). Status Lock Override khusus <span className="font-mono">SUPER_ADMIN</span> wajib tercatat di <span className="font-mono">mrc.audit_logs</span> dan tidak diaktifkan pada pratinjau.
                </span>
              </p>
              <p className="flex gap-2 rounded-md border border-[#bae6fd] bg-[#e0f2fe] p-3 text-sm text-[#0369a1]">
                <Scale aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span>Keberatan teknis hari-H diajukan tertulis oleh Pembina/PJ maksimal <strong>{PROTEST_WINDOW}</strong> setelah laga selesai. Putusan hasil peninjauan Juri bersifat final (POL-ENF §7).</span>
              </p>
            </div>
          </div>
        </section>

        <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(19rem,0.8fr)_minmax(0,1.2fr)]">
          <section aria-labelledby="daftar-tim-title" className={`${panel} flex flex-col`}>
            <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
              <h2 id="daftar-tim-title" className="font-display text-lg font-bold">Daftar tim</h2>
              <span className={`${chip} border-border bg-muted text-secondary-foreground ${numeric}`}>{teams.length} tim</span>
            </div>
            <form onSubmit={submitSearch} className="space-y-1.5 p-4 pb-3 sm:px-5">
              <label htmlFor="dq-search" className="text-sm font-semibold">Cari kode / nama tim / instansi</label>
              <div className="flex gap-2">
                <span className="relative min-w-0 flex-1">
                  <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input id="dq-search" type="search" className={`${control} pl-9 placeholder:text-muted-foreground`} placeholder="SC-008 atau Umpan Presisi" value={query} onChange={(event) => { setQuery(event.target.value); setError(''); }} />
                </span>
                <button type="submit" className={buttonOutline}>Cari</button>
              </div>
              {error && <p role="alert" className="flex gap-2 rounded-md border border-[#fecaca] bg-[#fee2e2] p-3 text-sm text-[#b91c1c]"><AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{error}</p>}
            </form>
            <ul className="min-h-0 flex-1 border-t border-border">
              {teams.map((item) => {
                const dq = cases.some((entry) => entry.teamCode === item.code);
                const current = item.code === activeCode;
                const rowStatus: TeamStatus = dq ? 'DISQUALIFIED' : item.status;
                return (
                  <li key={item.code} className="border-b border-border">
                    <button type="button" onClick={() => selectTeam(item.code)} aria-current={current ? 'true' : undefined} className={`flex w-full items-start justify-between gap-3 px-4 py-3 text-left sm:px-5 ${current ? 'bg-primary-soft' : 'hover:bg-muted'}`}>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-xs font-semibold ${numeric}`}>{item.code}</span>
                        <span className="mt-0.5 block text-sm font-semibold wrap-anywhere">{item.name}</span>
                        <span className="mt-0.5 block text-xs text-secondary-foreground wrap-anywhere">{item.institution} · {item.category}</span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1.5">
                        <span className={`inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-semibold ${statusStyles[rowStatus]}`}>{teamStatuses[rowStatus]}</span>
                        {dq && <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#b91c1c]"><LockKeyhole aria-hidden="true" className="size-3" /> Terkunci</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-5">Status mengikuti antrean verifikasi berkas; tim yang sudah ber-Berita Acara tampil terkunci.</p>
          </section>

          <section aria-labelledby="ba-title" className={`${panel} flex flex-col`}>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <h2 id="ba-title" className="font-display text-lg font-bold">Form Berita Acara</h2>
                <p className={`mt-0.5 text-xs text-secondary-foreground ${numeric}`}>{team.code}</p>
              </div>
              <StatusBadge status={status} />
            </div>

            {activeCase ? (
              <div className="flex-1 space-y-4 p-4 sm:p-5">
                <p role="status" className="flex gap-2 rounded-md border border-[#bbf7d0] bg-[#dcfce7] p-3 text-sm text-[#15803d]">
                  <BadgeCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <span><strong className="block font-bold">Status tim terkunci</strong>Berita Acara {activeCase.number} sudah diarsipkan. Tim {activeCase.teamCode} berstatus DISQUALIFIED permanen.</span>
                </p>
                <dl className="grid grid-cols-1 gap-x-4 gap-y-3 text-sm sm:grid-cols-2">
                  <div className="min-w-0"><dt className="text-xs font-medium text-muted-foreground">Nomor register</dt><dd className={`mt-0.5 font-semibold ${numeric}`}>{activeCase.number}</dd></div>
                  <div className="min-w-0"><dt className="text-xs font-medium text-muted-foreground">Klasifikasi</dt><dd className="mt-0.5">{violationTiers[activeCase.tier].label}</dd></div>
                  <div className="min-w-0"><dt className="text-xs font-medium text-muted-foreground">Berkas bukti</dt><dd className={`mt-0.5 ${numeric} wrap-anywhere`}>{activeCase.documentName}</dd></div>
                  <div className="min-w-0"><dt className="text-xs font-medium text-muted-foreground">Waktu putusan</dt><dd className={`mt-0.5 ${numeric}`}>{wibDateTime.format(new Date(activeCase.createdAt))} WIB</dd></div>
                  <div className="min-w-0 sm:col-span-2"><dt className="text-xs font-medium text-muted-foreground">Pertimbangan keputusan juri</dt><dd className="mt-0.5 leading-relaxed">{activeCase.reason}</dd></div>
                </dl>
                <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
                  <button type="button" className={buttonPrimary} onClick={() => window.print()}><Printer aria-hidden="true" className="size-4" /> Cetak lembar Berita Acara</button>
                  <p className="text-xs text-secondary-foreground">Lembar memuat komite sanksi dan kolom tanda tangan basah.</p>
                </div>
                <p className="flex items-start gap-2 text-xs text-muted-foreground">
                  <LockKeyhole aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                  Status Lock Override khusus <span className="font-mono">SUPER_ADMIN</span> (tercatat di <span className="font-mono">mrc.audit_logs</span>) tidak diaktifkan pada pratinjau.
                </p>
              </div>
            ) : (
              <form onSubmit={(event) => { event.preventDefault(); lockDecision(); }} className="flex flex-1 flex-col">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-3 border-b border-border px-4 py-4 text-sm sm:grid-cols-2 sm:px-5">
                  <div className="min-w-0"><dt className="text-xs font-medium text-muted-foreground">Nama tim</dt><dd className="mt-0.5 font-semibold wrap-anywhere">{team.name}</dd></div>
                  <div className="min-w-0"><dt className="text-xs font-medium text-muted-foreground">Kategori</dt><dd className="mt-0.5">{team.category}</dd></div>
                  <div className="min-w-0"><dt className="text-xs font-medium text-muted-foreground">Instansi</dt><dd className="mt-0.5 wrap-anywhere">{team.institution}</dd></div>
                  <div className="min-w-0"><dt className="text-xs font-medium text-muted-foreground">Ketua / PJ tim</dt><dd className="mt-0.5">{team.leader}</dd></div>
                </dl>

                <div className="space-y-4 px-4 py-4 sm:px-5">
                  <label htmlFor="ba-tier" className="grid gap-1.5 text-sm font-semibold">
                    Klasifikasi pelanggaran
                    <select id="ba-tier" className={control} value={draft.tier} onChange={(event) => patch({ tier: event.target.value as ViolationTier | '' })}>
                      <option value="">Pilih tingkat pelanggaran…</option>
                      {(Object.keys(violationTiers) as ViolationTier[]).map((value) => <option key={value} value={value}>{violationTiers[value].label}</option>)}
                    </select>
                  </label>
                  {tier && (
                    <p className="rounded-md bg-surface p-2.5 text-xs text-secondary-foreground">
                      <strong className="text-foreground">Contoh:</strong> {violationTiers[tier].examples}<br />
                      <strong className="text-foreground">Tindakan:</strong> {violationTiers[tier].sanction}
                    </p>
                  )}

                  <label htmlFor="ba-reason" className="grid gap-1.5 text-sm font-semibold">
                    <span className="flex flex-wrap items-baseline justify-between gap-2">
                      Pertimbangan &amp; alasan keputusan juri
                      <span className={`text-xs font-normal text-secondary-foreground ${numeric}`}>{draft.reason.trim().length} / {MIN_REASON}</span>
                    </span>
                    <textarea id="ba-reason" rows={3} className={`${control} min-h-24 resize-y py-2`} placeholder="Uraikan kronologi insiden, bukti, dan dasar aturan yang dilanggar…" value={draft.reason} onChange={(event) => patch({ reason: event.target.value })} />
                  </label>

                  <div className="grid gap-1.5">
                    <label htmlFor="ba-document" className="text-sm font-semibold">Unggah Berita Acara (PDF / foto bukti)</label>
                    <input id="ba-document" type="file" accept=".pdf,image/*" className={`${control} py-2 file:mr-3 file:rounded-sm file:border-0 file:bg-primary-soft file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-primary`} onChange={(event) => patch({ documentName: event.target.files?.[0]?.name ?? '' })} />
                    {draft.documentName && (
                      <p className="flex flex-wrap items-center gap-2 text-xs text-secondary-foreground">
                        <Paperclip aria-hidden="true" className="size-3.5" />
                        <span className={`${numeric} wrap-anywhere`}>{draft.documentName}</span>
                        <button type="button" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline" onClick={() => patch({ documentName: '' })}><X aria-hidden="true" className="size-3" /> Hapus</button>
                      </p>
                    )}
                  </div>

                  <fieldset className="grid gap-2">
                    <legend className="text-sm font-semibold">Komite sanksi <span className={`font-normal text-secondary-foreground ${numeric}`}>({draft.committee.length} / {MIN_COMMITTEE} orang)</span></legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {committeeRoles.map((role) => (
                        <label key={role} className="flex min-h-11 items-center gap-2.5 rounded-md border border-border px-3 text-sm">
                          <input type="checkbox" checked={draft.committee.includes(role)} onChange={() => toggleCommittee(role)} className="size-4 shrink-0 accent-primary" />
                          <span className="min-w-0">{role}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <label className="flex items-start gap-2.5 rounded-md border border-border px-3 py-2.5 text-sm">
                    <input type="checkbox" checked={draft.clarification} onChange={(event) => patch({ clarification: event.target.checked })} className="mt-0.5 size-4 shrink-0 accent-primary" />
                    <span>Pihak terlapor sudah diberi hak klarifikasi sebelum putusan final <span className="text-secondary-foreground">(kecuali darurat keselamatan, POL-ENF §6.3)</span>.</span>
                  </label>

                  <label htmlFor="ba-conflict" className="grid gap-1.5 text-sm font-semibold">
                    Deklarasi konflik kepentingan
                    <select id="ba-conflict" className={control} value={draft.conflict} onChange={(event) => patch({ conflict: event.target.value as ConflictDeclaration, conflictNote: '' })}>
                      <option value="">Belum dinyatakan…</option>
                      <option value="none">Tidak ada konflik kepentingan</option>
                      <option value="recused">Ada konflik — dicatat &amp; anggota mengundurkan diri</option>
                    </select>
                  </label>
                  {draft.conflict === 'recused' && (
                    <label htmlFor="ba-conflict-note" className="grid gap-1.5 text-sm font-semibold">
                      Catatan konflik kepentingan
                      <input id="ba-conflict-note" className={control} placeholder="Sebutkan pihak dan penanganannya…" value={draft.conflictNote} onChange={(event) => patch({ conflictNote: event.target.value })} />
                    </label>
                  )}

                  <label className="flex items-start gap-2.5 rounded-md border border-[#fecaca] bg-[#fee2e2] px-3 py-2.5 text-sm text-[#b91c1c]">
                    <input type="checkbox" checked={draft.acknowledged} onChange={(event) => patch({ acknowledged: event.target.checked })} className="mt-0.5 size-4 shrink-0 accent-[#b91c1c]" />
                    <span>Saya memahami putusan <strong>DISQUALIFIED</strong> bersifat permanen, mengunci status tim, dan <strong>tidak berhak atas refund</strong> (S&amp;K §5, BR-07).</span>
                  </label>
                </div>

                <div className="mt-auto border-t border-border px-4 py-4 sm:px-5">
                  <h3 className="font-display font-bold">Syarat sah putusan</h3>
                  <ul className="mt-2 grid gap-1.5 sm:grid-cols-2" aria-label="Syarat sah putusan">
                    {gates.map((gate) => (
                      <li key={gate.key} className={gate.met ? gateMet : gateIdle}>
                        {gate.met
                          ? <Check aria-hidden="true" className="mt-0.5 size-3 shrink-0" />
                          : <span aria-hidden="true" className="mt-1 size-1.5 shrink-0 rounded-full bg-current" />}
                        <span>{gate.label}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button type="submit" className={buttonPrimary} disabled={!ready} aria-describedby="ba-gate-hint"><Gavel aria-hidden="true" className="size-4" /> Kunci status DISQUALIFIED</button>
                    <p id="ba-gate-hint" className="text-xs text-secondary-foreground">
                      {ready ? `${gates.length} syarat terpenuhi. Putusan siap dikunci.` : `Lengkapi ${gates.length - gates.filter((gate) => gate.met).length} syarat lagi untuk mengunci putusan.`}
                    </p>
                  </div>
                  {error && <p role="alert" className="mt-3 flex gap-2 rounded-md border border-[#fecaca] bg-[#fee2e2] p-3 text-sm text-[#b91c1c]"><AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{error}</p>}
                </div>
              </form>
            )}
          </section>
        </div>

        <section aria-labelledby="arsip-title" className={panel}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
            <h2 id="arsip-title" className="font-display text-lg font-bold">Arsip Berita Acara</h2>
            <span className={`${chip} border-border bg-muted text-secondary-foreground ${numeric}`}>{cases.length} kasus</span>
          </div>
          <ul className="divide-y divide-border">
            {cases.map((item) => (
              <li key={item.number} className="grid gap-x-4 gap-y-2 px-4 py-3 text-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:px-5">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className={`text-xs font-semibold ${numeric}`}>{item.number}</span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#fecaca] bg-[#fee2e2] px-2 py-0.5 text-xs font-semibold text-[#b91c1c]"><LockKeyhole aria-hidden="true" className="size-3" /> Terkunci</span>
                  </p>
                  <p className="mt-1 font-semibold wrap-anywhere">{item.teamName} <span className={`font-normal text-secondary-foreground ${numeric}`}>({item.teamCode})</span></p>
                  <p className="mt-0.5 text-xs text-secondary-foreground">{violationTiers[item.tier].label} · {item.category}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-secondary-foreground">{item.reason}</p>
                </div>
                <div className="flex flex-row items-start gap-3 sm:flex-col sm:items-end">
                  <p className={`text-xs text-secondary-foreground ${numeric}`}>{wibDateTime.format(new Date(item.createdAt))} WIB</p>
                  <button type="button" className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-semibold text-primary hover:bg-primary-soft" onClick={() => openCase(item.teamCode)}><Printer aria-hidden="true" className="size-3.5" /> Buka &amp; cetak</button>
                </div>
              </li>
            ))}
          </ul>
          {cases.length === 0 && (
            <p className="flex items-center gap-2 p-4 text-sm text-secondary-foreground"><FileWarning aria-hidden="true" className="size-4" /> Belum ada Berita Acara. Terbitkan putusan pertama melalui form di atas.</p>
          )}
          <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-5">
            Produksi: SSO <span className="font-mono">SUPER_ADMIN</span>, RLS, signed URL <span className="font-mono">mrc-documents</span> (2 menit), dan jejak <span className="font-mono">mrc.audit_logs</span>. Unggahan sungguhan tidak tersedia pada pratinjau.
          </p>
        </section>
      </div>
      {activeCase && <BaSheet data={activeCase} />}
    </main>
  );
}
