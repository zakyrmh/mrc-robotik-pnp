# Rencana Tanggap Insiden MRC XI

## Struktur minimum

| Peran | Penanggung jawab | Tugas |
| :--- | :--- | :--- |
| Incident Commander | Lead IT/Super Admin MRC | Triage, koordinasi, keputusan containment teknis |
| Technical Lead | Pengembang backend/infrastruktur | Preservasi bukti, patch, restore |
| Privacy/Legal Liaison | Sekretaris/Kestari yang ditunjuk | Penilaian data pribadi dan notifikasi |
| Decision Maker | Ketua Pelaksana, pengganti: Ketua UKM | Penghentian layanan dan komunikasi resmi |
| Spokesperson | Humas MRC | Satu pintu komunikasi peserta/publik |
| Scribe | Panitia yang ditunjuk | Timeline, bukti, checksum, berita acara |

Nama dan kontak orang yang menjabat harus diisi dalam runbook privat sebelum pendaftaran dibuka.

## Severity dan target awal

- **SEV-0:** kebocoran data anak/dokumen, service-role key, manipulasi pembayaran/hasil massal—respons 15 menit, containment 1 jam.
- **SEV-1:** takeover admin, akses dokumen tanpa hak, bypass persetujuan atau H-14—respons 30 menit, containment 2 jam.
- **SEV-2:** abuse kuota, DDoS ringan, defacement—respons 4 jam.
- **SEV-3:** error terisolasi tanpa kebocoran—hari kerja berikutnya.

## Prosedur

1. Catat waktu, pelapor, sistem, dan dampak; jangan menyebarkan bukti sensitif melalui grup umum.
2. Sebelum tindakan destruktif, ekspor log/snapshot yang tersedia, hitung SHA-256, dan catat penguasaan bukti.
3. Contain: cabut sesi/role, tutup endpoint atau policy, rotasi secret, hentikan checkout bila integritas pembayaran/kuota diragukan.
4. Tentukan data dan subjek terdampak. Bila terjadi kegagalan pelindungan data, Privacy Liaison menyiapkan notifikasi tertulis sesuai tenggat UU PDP yang berlaku.
5. Pulihkan dari migrasi/backup yang diverifikasi, uji RLS, pembayaran, persetujuan, dan alur utama sebelum dibuka.
6. Lakukan post-mortem maksimal H+7 tanpa menyalahkan individu; semua aksi memiliki PIC dan deadline.

Jangan mengikuti instruksi lama yang mengubah role korban ke role lain secara sembarang. Nonaktifkan akses secara eksplisit dan pertahankan bukti. Prosedur vendor harus diverifikasi terhadap dashboard dan paket layanan yang benar-benar digunakan saat insiden.
