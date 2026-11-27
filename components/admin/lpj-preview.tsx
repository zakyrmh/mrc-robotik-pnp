'use client';

import { useState } from 'react';
import {
  AlertTriangle, BadgeCheck, CircleAlert, Download, FileSpreadsheet, Info, Printer, ShieldCheck,
} from 'lucide-react';
import { memberRoles } from '@/lib/admin-verifikasi';
import { formatRegistrationCsv } from '@/lib/admin-registrants';
import {
  getLpjReport, lpjDays, lpjPeople, lpjRegister, sumLpjRows, type LpjPerson,
} from '@/lib/admin-lpj';
import type { CheckinDay, CheckinTeam } from '@/lib/admin-checkin';

const panel = 'min-w-0 rounded-lg border border-border bg-card';
const control = 'min-h-11 w-full min-w-0 rounded-md border border-border-strong bg-background px-3 text-sm text-foreground';
const buttonBase = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:border-border-strong disabled:bg-background disabled:text-muted-foreground';
const buttonOutline = `${buttonBase} border-border-strong bg-background text-primary enabled:hover:bg-primary-soft`;
const buttonPrimary = `${buttonBase} border-primary bg-primary text-primary-foreground enabled:hover:bg-primary-hover`;
const numeric = 'font-mono tabular-nums';
const chip = 'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold';
const th = 'whitespace-nowrap border-b border-border px-3 py-2 text-left text-xs font-semibold text-secondary-foreground';
const td = 'whitespace-nowrap border-b border-border px-3 py-2.5 text-sm';
const tdNum = `${td} ${numeric}`;
const wibDate = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' });

function dayLabel(date: string) {
  return wibDate.format(new Date(`${date}T00:00:00+07:00`));
}

/** Lembar tanda tangan basah per Jadwal × Kategori; selalu mounted agar window.print() tidak balap state. */
function LpjSheet({ people, day, category, register, date }: {
  people: LpjPerson[];
  day: CheckinDay;
  category: string;
  register: string;
  date: string;
}) {
  const cell = 'border border-foreground px-2 py-2';
  return (
    <section className="hidden print:block" aria-label="Lembar presensi fisik LPJ">
      <div className="border-b-2 border-foreground pb-2 text-center">
        <h1 className="font-display text-lg font-bold">LEMBAR PRESENSI FISIK — LPJ MRC XI 2027</h1>
        <p className="mt-1 text-sm">
          Hari {day} · <time dateTime={date}>{dayLabel(date)}</time> · {category} · Meja Registrasi Gedung PKM PNP
        </p>
      </div>
      <p className={`mt-3 text-xs ${numeric}`}>Nomor register: {register}</p>

      <table className="mt-3 w-full border-collapse text-left text-xs">
        <thead>
          <tr>{[
            'No', 'Kode tim', 'Nama tim', 'Kategori', 'Nama personil', 'Peran', 'Hadir',
            'Kokarde', 'Stiker merah', 'Jatah konsumsi', 'Tanda tangan basah',
          ].map((label) => <th key={label} scope="col" className={`${cell} py-1.5 font-semibold`}>{label}</th>)}</tr>
        </thead>
        <tbody>
          {people.map(({ team, member, allocatedAt }, index) => (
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
              <td className={cell}>{allocatedAt ? `Duplikat — sudah di ${allocatedAt}` : '1 jatah'}</td>
              <td className={`${cell} py-4`} />
            </tr>
          ))}
          {people.length === 0 && <tr><td colSpan={11} className={cell}>Tidak ada personil pada kombinasi ini.</td></tr>}
        </tbody>
      </table>

      <p className="mt-3 text-xs leading-relaxed">
        Satu identitas fisik = satu jatah konsumsi dan satu kokarde (BG-03). Baris bertanda <strong>Duplikat</strong> tidak menerima jatah tambahan. Dicetak dari pratinjau data simulasi, bukan arsip resmi.
      </p>
      <div className="mt-6 flex justify-between gap-8 text-xs">
        <p>Petugas meja registrasi<br /><br />_______________________</p>
        <p>Mengetahui, Ketua Panitia<br /><br />_______________________</p>
      </div>
    </section>
  );
}

export function LpjPreview({ teams }: { teams: CheckinTeam[] }) {
  const [day, setDay] = useState<CheckinDay>(1);
  const [category, setCategory] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState(false);

  const days = lpjDays(teams);
  const active = days.find((entry) => entry.day === day) ?? days[0];
  const categories = active.rows.map((row) => row.category);
  const selectedCategory = categories.includes(category) ? category : (categories[0] ?? '');
  const eventTotals = sumLpjRows(days.flatMap((entry) => entry.rows));
  const duplicates = lpjPeople(teams, day).filter((person) => person.allocatedAt);
  const register = lpjRegister(day, selectedCategory);
  const sheetPeople = lpjPeople(teams, day).filter((person) => person.team.category === selectedCategory);

  function selectDay(value: CheckinDay) {
    setDay(value);
    setCategory('');
  }

  async function exportReport(format: 'csv' | 'xlsx') {
    setExportError(false);
    setExporting(true);
    try {
      const rows = getLpjReport(days);
      if (format === 'xlsx') {
        const { default: writeXlsx } = await import('write-excel-file/browser');
        await writeXlsx(rows).toFile('mrc-xi-lpj-rekap-simulasi.xlsx');
      } else {
        const url = URL.createObjectURL(new Blob([formatRegistrationCsv(rows)], { type: 'text/csv;charset=utf-8' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'mrc-xi-lpj-rekap-simulasi.csv';
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch {
      setExportError(true);
    } finally {
      setExporting(false);
    }
  }

  return (
    <main id="lpj" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[1440px] scroll-mt-16 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 xl:scroll-mt-0 print:p-0">
      <div className="space-y-5 print:hidden">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-balance sm:text-3xl">Rekap LPJ</h1>
            <p className="mt-1 max-w-prose text-sm text-secondary-foreground">
              Rekap presensi dan konsumsi per Jadwal × Kategori, cetak lembar presensi tanda tangan basah bernomor register, dan ekspor seluruh baris LPJ. Satu identitas fisik hanya memperoleh satu jatah. Data pada halaman ini adalah simulasi.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={`${chip} border-border bg-muted text-secondary-foreground`}><ShieldCheck aria-hidden="true" className="size-3.5" /> Role SUPER_ADMIN</span>
            <span className={`${chip} border-[#bae6fd] bg-[#e0f2fe] text-[#0369a1]`}><CircleAlert aria-hidden="true" className="size-3.5" /> Preview · Data simulasi</span>
          </div>
        </header>

        <dl aria-label="Ringkasan LPJ kedua hari lomba" className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
          {[
            { label: 'Tim terdaftar', value: String(eventTotals.teams) },
            { label: 'Personil (baris tim)', value: String(eventTotals.personnel) },
            { label: 'Identitas kanonik', value: String(eventTotals.canonical) },
            { label: 'Duplikasi dicegah', value: String(eventTotals.duplicates), highlight: true },
          ].map((stat) => (
            <div key={stat.label} className={`min-w-0 p-3 ${stat.highlight ? 'bg-[#dcfce7]' : 'bg-card'}`}>
              <dt className={`text-xs font-medium ${stat.highlight ? 'text-[#15803d]' : 'text-secondary-foreground'}`}>{stat.label}</dt>
              <dd className={`mt-0.5 text-xl font-bold ${numeric} ${stat.highlight ? 'text-[#15803d]' : 'text-foreground'}`}>{stat.value}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="presensi-title" className={panel}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
            <div className="min-w-0">
              <h2 id="presensi-title" className="font-display text-lg font-bold">Rekap presensi · Jadwal × Kategori</h2>
              <p className="mt-0.5 text-xs text-secondary-foreground"><time dateTime={active.date}>{dayLabel(active.date)}</time> · {active.schedule}</p>
            </div>
            <div role="group" aria-label="Pilih hari lomba" className="inline-flex rounded-md border border-border bg-muted p-0.5">
              {days.map((entry) => (
                <button key={entry.day} type="button" aria-pressed={entry.day === day} onClick={() => selectDay(entry.day)} className={`min-h-9 rounded-sm px-3 text-sm font-semibold ${entry.day === day ? 'bg-card text-primary shadow-xs' : 'text-secondary-foreground hover:text-primary'}`}>
                  Hari {entry.day}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] border-collapse text-left">
              <caption className="sr-only">Rekap presensi Hari {day} per kategori</caption>
              <thead className="bg-muted">
                <tr>{['Kategori', 'Tim', 'Tim hadir', 'Personil', 'Hadir', 'Kokarde', 'Stiker merah'].map((label) => <th key={label} scope="col" className={th}>{label}</th>)}</tr>
              </thead>
              <tbody>
                {active.rows.map((row) => (
                  <tr key={row.category}>
                    <th scope="row" className={`${td} font-semibold`}>{row.category}</th>
                    <td className={tdNum}>{row.teams}</td>
                    <td className={tdNum}>{row.teamsPresent}</td>
                    <td className={tdNum}>{row.personnel}</td>
                    <td className={tdNum}>{row.attended}</td>
                    <td className={tdNum}>{row.badges}</td>
                    <td className={tdNum}>{row.optOut}</td>
                  </tr>
                ))}
                <tr className="bg-surface font-semibold">
                  <th scope="row" className={`${td} font-bold`}>Total Hari {day}</th>
                  <td className={tdNum}>{active.total.teams}</td>
                  <td className={tdNum}>{active.total.teamsPresent}</td>
                  <td className={tdNum}>{active.total.personnel}</td>
                  <td className={tdNum}>{active.total.attended}</td>
                  <td className={tdNum}>{active.total.badges}</td>
                  <td className={tdNum}>{active.total.optOut}</td>
                </tr>
              </tbody>
            </table>
          </div>
          {active.rows.length === 0 && <p className="p-4 text-sm text-secondary-foreground">Belum ada jadwal kategori pada hari ini.</p>}
        </section>

        <section aria-labelledby="konsumsi-title" className={panel}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
            <h2 id="konsumsi-title" className="font-display text-lg font-bold">Rekap Konsumsi LO</h2>
            <span className={`${chip} border-border bg-muted text-secondary-foreground`}>Hari {day} · {active.schedule}</span>
          </div>
          <div className="space-y-4 p-4 sm:p-5">
            <p className="text-sm text-secondary-foreground">
              Jatah dihitung dari <strong className="font-semibold text-foreground">identitas kanonik</strong>, bukan dari baris tim. Pembina atau personil yang terdaftar pada beberapa tim tetap menerima satu jatah konsumsi dan satu kokarde per hari (BG-03, TC-PER-002).
            </p>
            <div className="overflow-x-auto rounded-md border border-border">
              <table className="w-full min-w-[40rem] border-collapse text-left">
                <caption className="sr-only">Rekap Konsumsi LO Hari {day} per kategori</caption>
                <thead className="bg-muted">
                  <tr>{['Kategori', 'Baris personil', 'Identitas kanonik', 'Duplikasi dicegah', 'Jatah konsumsi', 'Jatah kokarde'].map((label) => <th key={label} scope="col" className={th}>{label}</th>)}</tr>
                </thead>
                <tbody>
                  {active.rows.map((row) => (
                    <tr key={row.category}>
                      <th scope="row" className={`${td} font-semibold`}>{row.category}</th>
                      <td className={tdNum}>{row.personnel}</td>
                      <td className={tdNum}>{row.canonical}</td>
                      <td className={`${tdNum} ${row.duplicates > 0 ? 'font-bold text-[#15803d]' : ''}`}>{row.duplicates}</td>
                      <td className={tdNum}>{row.consumption}</td>
                      <td className={tdNum}>{row.badgeRations}</td>
                    </tr>
                  ))}
                  <tr className="bg-surface font-semibold">
                    <th scope="row" className={`${td} font-bold`}>Total Hari {day}</th>
                    <td className={tdNum}>{active.total.personnel}</td>
                    <td className={tdNum}>{active.total.canonical}</td>
                    <td className={`${tdNum} ${active.total.duplicates > 0 ? 'font-bold text-[#15803d]' : ''}`}>{active.total.duplicates}</td>
                    <td className={tdNum}>{active.total.consumption}</td>
                    <td className={tdNum}>{active.total.badgeRations}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            {duplicates.length > 0 ? (
              <p role="status" className="flex gap-2 rounded-md border border-[#bbf7d0] bg-[#dcfce7] p-3 text-sm text-[#15803d]">
                <BadgeCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span>
                  <strong className="block font-bold">{duplicates.length} jatah ganda dicegah pada Hari {day}.</strong>
                  {duplicates.map((person) => `${person.member.name} sudah dialokasikan di ${person.allocatedAt}, bukan di ${person.team.name} (${person.team.code})`).join('; ')}.
                </span>
              </p>
            ) : (
              <p className="flex gap-2 rounded-md border border-border bg-surface p-3 text-sm text-secondary-foreground">
                <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" /> Tidak ada duplikasi identitas pada Hari {day}; seluruh baris personil adalah identitas kanonik.
              </p>
            )}
          </div>
        </section>

        <section aria-labelledby="generator-title" className={panel}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
            <h2 id="generator-title" className="font-display text-lg font-bold">Generator lembar &amp; ekspor LPJ</h2>
            <span className={`${chip} border-[#bae6fd] bg-[#e0f2fe] text-[#0369a1]`}>Jadwal × Kategori</span>
          </div>
          <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div className="space-y-3">
              <p className="text-sm text-secondary-foreground">Pilih kombinasi jadwal dan kategori, lalu cetak lembar presensi bernomor register. Ulangi untuk setiap kombinasi guna menyusun bundel arsip LPJ.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <label htmlFor="lpj-day" className="grid gap-1.5 text-sm font-semibold">
                  Jadwal
                  <select id="lpj-day" className={control} value={day} onChange={(event) => selectDay(Number(event.target.value) as CheckinDay)}>
                    {days.map((entry) => <option key={entry.day} value={entry.day}>Hari {entry.day} · {dayLabel(entry.date)}</option>)}
                  </select>
                </label>
                <label htmlFor="lpj-category" className="grid gap-1.5 text-sm font-semibold">
                  Kategori
                  <select id="lpj-category" className={control} value={selectedCategory} onChange={(event) => setCategory(event.target.value)} disabled={categories.length === 0}>
                    {categories.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </label>
              </div>
              <p className={`text-xs text-secondary-foreground ${numeric}`}>Lembar aktif: {register}</p>
              <p className="flex gap-2 text-xs text-secondary-foreground">
                <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                <span>Pratinjau memakai dialog cetak browser (<span className="font-mono">window.print()</span>); pilih “Simpan sebagai PDF” bila berkas PDF diperlukan. Berkas .pdf tidak dibuat langsung dan pustaka jsPDF tidak ditambahkan.</span>
              </p>
            </div>
            <div role="group" aria-label="Cetak dan ekspor LPJ" className="flex flex-col justify-end gap-2 sm:flex-row lg:flex-col">
              <button type="button" className={buttonPrimary} onClick={() => window.print()}><Printer aria-hidden="true" className="size-4" /> Cetak lembar presensi</button>
              <button type="button" className={buttonOutline} disabled={exporting} onClick={() => void exportReport('csv')}><Download aria-hidden="true" className="size-4" /> Unduh CSV</button>
              <button type="button" className={buttonOutline} disabled={exporting} onClick={() => void exportReport('xlsx')}><FileSpreadsheet aria-hidden="true" className="size-4" /> Unduh Excel</button>
            </div>
          </div>
          {exporting && <p role="status" className="px-4 pb-3 text-sm text-secondary-foreground sm:px-5">Menyiapkan unduhan…</p>}
          {exportError && <p role="alert" className="mx-4 mb-3 flex gap-2 rounded-md border border-[#fecaca] bg-[#fee2e2] p-3 text-sm text-[#b91c1c] sm:mx-5"><AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />Laporan gagal dibuat. Coba unduh kembali.</p>}
          <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-5">
            Ekspor mencakup seluruh baris rekap kedua hari. Produksi: SSO <span className="font-mono">SUPER_ADMIN</span>, RLS, signed URL <span className="font-mono">checkin_physical_sheets</span> untuk pindaian lembar basah, dan nomor register yang cocok dengan data digital (TC-CHK-004).
          </p>
        </section>
      </div>
      <LpjSheet people={sheetPeople} day={day} category={selectedCategory} register={register} date={active.date} />
    </main>
  );
}
