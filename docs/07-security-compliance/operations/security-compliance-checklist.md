# Checklist Keamanan dan Kepatuhan MRC XI

## Sebelum pendaftaran dibuka

- [ ] Syarat, privasi, rulebook, kode etik, refund, sanksi, dan keberatan memiliki versi, tanggal, hash, serta approver.
- [ ] Ringkasan wajib baca dan pertanyaan pemahaman telah diuji dengan Pembina/PJ nyata.
- [ ] OTP Pembina/PJ dan persetujuan wali peserta junior lulus uji sukses, gagal, kedaluwarsa, retry, dan anti-replay.
- [ ] DPIA data anak, identitas, foto, canonical matching, pembayaran, dan vendor disetujui.
- [ ] RLS deny-by-default, signed upload/read, ownership check, rate limit, Turnstile, dan anti-IDOR diuji.
- [ ] Tidak ada data produksi di local/staging; secret scan dan dependency audit bersih dari High/Critical yang dapat dieksploitasi.
- [ ] Hak admin musiman, MFA, pengganti PIC insiden, dan jalur komunikasi sudah ditetapkan.
- [ ] Backup database dan Storage yang benar-benar tersedia diuji restore; RPO/RTO dicatat dari hasil, bukan asumsi.

## Saat pendaftaran dan acara

- [ ] Versi aturan tidak berubah material tanpa notifikasi dan persetujuan ulang.
- [ ] Bukti persetujuan, webhook pembayaran, perubahan H-14, dan akses dokumen sensitif tercatat.
- [ ] Tidak ada token/OTP/signed URL/PII mentah pada log dan analytics.
- [ ] Komite sanksi minimal tiga orang dan peninjau keberatan tersedia; konflik kepentingan dicatat.
- [ ] Tindakan sementara keselamatan dibedakan dari putusan akhir.
- [ ] Ekspor data dan bukti sengketa memiliki otorisasi serta checksum.

## Setelah acara

- [ ] Hak panitia musiman dicabut paling lambat 14 hari setelah tugas selesai.
- [ ] Sengketa/keberatan ditutup dan legal hold diidentifikasi.
- [ ] Jadwal retensi dijalankan untuk order gagal, dokumen identitas, kontak, log, dan arsip LPJ.
- [ ] Pemusnahan database, Storage, dan ekspor dicatat dalam berita acara.
- [ ] Tabletop insiden dan post-event review menghasilkan tindakan perbaikan untuk edisi berikutnya.

Checklist hanya boleh ditandai selesai jika ada artefak: hasil test, konfigurasi, log, screenshot yang sudah disensor, berita acara, atau persetujuan tertulis.
