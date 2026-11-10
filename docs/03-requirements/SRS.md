# Software Requirements Specification (SRS)
## Minangkabau Robot Contest XI (MRC XI)

- **Dokumen ID:** `SRS-MRCXI-2027-001`
- **Sistem:** Website Resmi & Platform Event-Commerce MRC XI
- **Referensi BRD:** `BRD-MRCXI-2027-001`
- **Kepatuhan:** WCAG 2.2 AA, UU PDP No. 27 Tahun 2022, Next.js 16 Strict TypeScript

---

## 1. Kebutuhan Fungsional (Functional Requirements)

### 1.1 Modul Publik & Arsip Kompetisi
- **FR-PUB-001:** Sistem wajib menampilkan informasi resmi edisi berjalan MRC XI (tema, timeline, kategori lomba, biaya, kuota, FAQ, dan kontak).
- **FR-PUB-002:** Sistem wajib menyediakan seksi **Hall of Fame** yang menampilkan daftar juara dan dokumentasi foto riil MRC X 2026.
- **FR-PUB-003:** Sistem wajib menyediakan unduhan Rulebook resmi (PDF) dengan penomoran versi eksplisit (misal: v1.1).

### 1.2 Modul Registrasi & Pengelolaan Tim (Event-Commerce)
- **FR-REG-001:** Sistem wajib mendukung keranjang belanja multi-tim (*Cart*), memungkinkan pendaftar mendaftarkan banyak tim lintas kategori dalam satu invoice Midtrans.
- **FR-REG-002:** Sistem wajib menerapkan reservasi kuota otomatis selama 1 jam (`expires_at = now() + interval '1 hour'`) saat tombol bayar ditekan.
- **FR-REG-003:** Sistem wajib menerapkan *Zero Guest Auth*; pendaftar mengakses portal mandiri via tautan token UUID v4 rahasia (`/portal/[token]`).
- **FR-REG-004:** Sistem wajib menyediakan fitur *Pencegahan Duplikasi Personel Kanonik*:
  - Mengisolasi data `persons` (nama resmi, gelar, NIK/NISN/NIM hash) dari data penugasan `team_members`.
  - Jika pembina atau siswa didaftarkan di tim kedua, sistem wajib mendeteksi dan menawarkan penautan ke data personel yang telah ada.
  - Memisahkan kolom nama siswa murni dengan gelar akademik pembina (mengizinkan tanda titik dan koma).
- **FR-REG-005:** Sistem wajib menampilkan peringatan klausul benturan jadwal dan mewajibkan centang persetujuan jika peserta didaftarkan pada lebih dari satu kategori.
- **FR-REG-006:** Sistem wajib menyediakan fitur pratinjau live tampilan sertifikat dan kokarde sebelum pembina mengajukan berkas (*Submit*).

### 1.3 Modul Aturan, Persetujuan, dan Penegakan
- **FR-CNS-001:** Setiap syarat, kebijakan privasi, kode etik, dan rulebook wajib memiliki ID, versi, tanggal berlaku, checksum SHA-256, status publikasi, serta ringkasan perubahan.
- **FR-CNS-002:** Sebelum checkout/submission, Pembina/PJ wajib membuka ringkasan aturan kritis, menjawab pertanyaan pemahaman, memberi checkbox terpisah per dokumen, dan memverifikasi OTP email/WhatsApp.
- **FR-CNS-003:** Peserta kategori junior atau peserta belum dewasa wajib memiliki persetujuan orang tua/wali melalui kontak dan OTP terpisah sebelum tim dapat berstatus `SUBMITTED`.
- **FR-CNS-004:** Bukti persetujuan wajib append-only dan memuat aktor/kapasitas, order/tim, versi/hash dokumen, timestamp UTC, hasil OTP, IP, user-agent, dan correlation ID tanpa menyimpan nilai OTP/token.
- **FR-CNS-005:** Perubahan dokumen material wajib membuat versi baru, mengirim notifikasi kepada pendaftar terdampak, dan memblokir kelanjutan proses sampai persetujuan ulang selesai; perubahan minor tetap dicatat tanpa persetujuan ulang.
- **FR-ENF-001:** Petugas wajib dapat membuat laporan pelanggaran berisi klausul dan versi, pihak, waktu/lokasi, kronologi, bukti, dan saksi.
- **FR-ENF-002:** Sanksi berat wajib diputus komite minimal tiga orang, merekam anggota/konflik kepentingan, fakta, bukti, pertimbangan, suara, tindakan, dan jalur keberatan.
- **FR-ENF-003:** Sistem wajib menerima keberatan maksimal 60 menit untuk putusan hari-H atau 1x24 jam untuk administratif, serta memastikan minimal satu peninjau bukan anggota komite pertama.

### 1.4 Modul Penegakan Batas Beku Data (Data Freeze H-14)
- **FR-FRZ-001:** Tepat pada H-14 pukul 23:59 WIB, sistem wajib secara otomatis mengunci seluruh form tim berstatus `SUBMITTED` atau `VERIFIED` menjadi read-only permanen.
- **FR-FRZ-002:** Perubahan pasca H-14 hanya dapat diproses melalui pengajuan darurat internal yang disetujui Super Admin dan dicatat ke log audit sistem.

### 1.5 Modul Ticketing Tribun Pengunjung
- **FR-TCK-001:** Sistem wajib menyediakan checkout paket tiket tribun + merchandise resmi untuk penonton umum non-peserta.
- **FR-TCK-002:** Setiap tiket tribun wajib menghasilkan kode QR tiket pengunjung unik untuk verifikasi pintu masuk tribun atas tanpa pembatasan kuota maksimal sistem.

### 1.6 Modul Presensi Hari-H & Rekonsiliasi (Check-in Desk)
- **FR-CHK-001:** Sistem wajib menyediakan modul scanner QR dan pencarian cepat tim di `/admin/checkin` dengan target respons pencarian p95 $\le 500\text{ ms}$.
- **FR-CHK-002:** Sistem wajib memisahkan pencatatan **Status Hadir Personel** (`attended`) dan **Status Serah Terima Kokarde** (`badge_delivered`).
- **FR-CHK-003:** Sistem wajib mengizinkan serah-terima kokarde diwakilkan oleh Ketua Tim atau Pembina tanpa menandai anggota yang bersangkutan telah hadir. Nama penerima perwakilan wajib dicatat.
- **FR-CHK-004:** Sistem wajib mampu mengekspor format lembar cetak presensi fisik resmi secara global per nomor urut antrean/meja pendaftaran (tanpa pemisahan sekat per kategori lomba) dengan kolom tanda tangan basah.
- **FR-CHK-005:** Sistem wajib menyediakan fitur unggah berkas hasil pindaian (*scan*) lembar presensi yang telah ditandatangani untuk rekonsiliasi arsip LPJ.

---

## 2. Kebutuhan Non-Fungsional (Non-Functional Requirements)

| ID NFR | Kategori | Spesifikasi & Metrik Keberhasilan |
| :--- | :--- | :--- |
| **NFR-PERF-001** | Kinerja Pencarian | Pencarian data pendaftar pada hari-H wajib merespons dalam $\le 500\text{ ms}$ pada p95 dengan 500 tim dan 5 sesi petugas simultan. |
| **NFR-PERF-002** | Optimasi Kuota Vercel | Berkas peserta dari Supabase Storage dilarang melewati Vercel Image Optimization; wajib memakai tag `<img>` native atau `<Image unoptimized />`. |
| **NFR-SEC-001** | Anti-IDOR Token | Endpoint lookup publik status pendaftaran dilarang menampilkan link `/portal/[token]`; tautan hanya dikirimkan ke Email/WhatsApp terdaftar via Magic Link. |
| **NFR-SEC-002** | Isolasi Dokumen Storage | Bucket `mrc-documents` wajib Private; pengunggahan dan pembacaan wajib menggunakan Signed URL dengan masa berlaku singkat ($\le 2\text{ menit}$). |
| **NFR-A11Y-001** | Aksesibilitas | Seluruh halaman publik mematuhi standar WCAG 2.2 Level AA pada Light Mode permanen dengan kontras warna minimal $4.5:1$. |
| **NFR-AUD-001** | Immutability Log | Setiap aksi pembatalan, perubahan data pendaftar, dan approval pembayaran manual wajib dicatat dalam tabel audit log yang tidak dapat diubah (*append-only*). |
| **NFR-AUD-002** | Bukti Persetujuan | Bukti persetujuan dan putusan tidak dapat diperbarui/dihapus oleh role aplikasi; koreksi dibuat sebagai event baru yang mereferensikan event lama. |
| **NFR-PRV-001** | Data Anak | Data dan persetujuan wali dipisahkan, diminimalkan, dibatasi aksesnya, serta mengikuti jadwal retensi dan pemusnahan terdokumentasi. |
