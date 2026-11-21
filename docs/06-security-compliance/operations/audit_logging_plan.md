# Rencana Audit Log dan Bukti Digital MRC XI

* **Dokumen ID:** `OPS-AUD-MRCXI-2027-001`
* **Target Environment:** Supabase PostgreSQL (`mrc` schema), Cloudflare Workers, Midtrans Webhooks

---

## 1. Tujuan Audit Logging

Audit log bertujuan memberikan bukti digital mutlak atas persetujuan transaksi, keabsahan pembayaran, integritas kuota, verifikasi berkas, presensi hari-H, serta jejak tindakan diskualifikasi tanpa menyimpan data kredensial rahasia.

---

## 2. Peristiwa (Events) Wajib Catat

Sistem mencatat secara otomatis peristiwa berikut:
1. **Persetujuan Hukum:** Pencatatan centang *Active Checkbox* syarat & ketentuan serta privasi pada saat checkout/portal (`mrc.consent_logs`).
2. **Transaksi Pembayaran:** Pembuatan order, penguncian kuota sementara, callback webhook Midtrans Core API (termasuk verifikasi signature SHA-512), dan transisi status order (`PENDING`, `PAID`, `EXPIRED`).
3. **Pengolahan Berkas & Portal:** Penerbitan *Signed Upload URL*, pengunggahan berkas pas foto/identitas, dan perubahan status verifikasi oleh panitia (`VERIFIED`, `REVISION_REQUIRED`).
4. **Data Freeze Override:** Perubahan data tim pasca H-14 yang dilakukan secara khusus oleh `super_admin` berdasarkan surat permohonan resmi.
5. **Presensi & Registrasi Ulang:** Pemindaian QR kokarde peserta di meja check-in dan pencatatan waktu penyerahan fisik kokarde.
6. **Tindakan Penegakan Sanksi:** Unggah Berita Acara Juri dan pembaruan status `DISQUALIFIED`.

---

## 3. Skema Minimum Record Audit Log

Setiap record audit memuat struktur standar:
* `log_id` (UUID v4)
* `created_at` (Timestamp UTC)
* `actor_id` & `actor_role` (`anon_user`, `pembina`, `verificator`, `checkin_desk`, `super_admin`)
* `event_type` (misal: `ORDER_PAID_WEBHOOK`, `CONSENT_GIVEN`, `TEAM_DISQUALIFIED`)
* `target_resource` (misal: `order_code`, `team_id`)
* `ip_address` & `user_agent` (khusus event persetujuan, pembayaran, dan tindakan admin)
* `payload_hash` (SHA-256)

---

## 4. Data Sensitive Redaction (Larangan Log)

Log **DILARANG HARAM** mencatat data sensitif berikut:
* Kredensial autentikasi (Password, Session Token, Cookie Sesi Admin).
* Midtrans Server Key / Client Key.
* Signature Key raw value.
* Nilai lengkap nomor identitas/kartu pelajar peserta.
* Raw Signed URL Storage yang masih aktif.

---

## 5. Integritas & Imutabilitas Log

* **Append-Only Policy:** Tabel log pada Supabase tidak memiliki izin `UPDATE` atau `DELETE` untuk role API umum.
* **Chain of Custody:** Ekspor log untuk penyelesaian sengketa hukum wajib dilakukan oleh `super_admin`, diberi checksum SHA-256 file ekspor, dan ditandatangani dalam Berita Acara Ekspor Data.