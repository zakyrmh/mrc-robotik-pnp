# Rencana Audit Log dan Bukti Digital MRC XI

## Tujuan

Audit log membuktikan persetujuan aturan, integritas pembayaran/kuota, akses dokumen, keputusan panitia, dan penanganan sengketa tanpa menyimpan secret.

## Event wajib

- publikasi, penarikan, dan perubahan versi dokumen;
- pengiriman dan verifikasi OTP persetujuan (tanpa nilai OTP);
- persetujuan/penolakan Pembina/PJ dan wali;
- checkout, transisi pembayaran, webhook Midtrans, dan pelepasan kuota;
- penerbitan signed upload/read URL dan perubahan status verifikasi dokumen;
- perubahan data serta emergency change setelah H-14;
- login admin, perubahan role, ekspor data, dan akses bukti sensitif;
- check-in, penyerahan kokarde, koreksi, dan unggah lembar LPJ;
- laporan pelanggaran, tindakan sementara, putusan komite, dan keberatan.

## Skema minimum

Setiap event memuat `event_id`, `schema_version`, timestamp UTC, `correlation_id`, environment, actor pseudonymous ID dan role, action, result, target type/ID, document/rule version jika relevan, alasan/kode keputusan, serta metadata perubahan yang sudah dimasking. IP dan user-agent hanya disimpan pada bukti persetujuan/keamanan yang memerlukannya dan mengikuti retensi.

Jangan log access token portal, OTP, token Turnstile, signed URL, `snap_token`, secret Midtrans/Supabase, isi dokumen identitas, atau kontak mentah.

## Integritas dan ekspor bukti

Tabel audit bersifat append-only: role aplikasi tidak memiliki `UPDATE`/`DELETE`; koreksi ditulis sebagai event baru yang mereferensikan event sebelumnya. Ekspor sengketa dilakukan oleh Super Admin dengan persetujuan Ketua Pelaksana, diberi checksum SHA-256, dan dicatat dalam berita acara chain of custody.

Kemampuan log eksternal/WORM tidak boleh diklaim sampai layanan tersebut benar-benar tersedia dan diuji. Baseline minimum adalah trigger anti-perubahan, privilege database terbatas, backup terverifikasi, dan pencatatan setiap ekspor.
