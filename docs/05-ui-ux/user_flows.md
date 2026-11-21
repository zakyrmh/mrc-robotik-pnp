# User Flows Specification

## Minangkabau Robot Contest XI (MRC XI)

* **Dokumen ID:** `UFL-MRCXI-2027-001`
* **Target System:** Web Platform & Edge Backend

---

## 1. Flow 1: Multi-Team Registration & Midtrans Core API Dynamic Fee Checkout Flow

Diagram alir pendaftaran multi-tim dalam satu transaksi hingga penerbitan kode bayar Midtrans Core API.

```mermaid
sequenceDiagram
    autonumber
    actor P as Pembina / Pendaftar
    participant FE as Frontend Next.js (/keranjang)
    participant SA as Server Action (Checkout)
    participant DB as Supabase PostgreSQL (mrc)
    participant MT as Midtrans Core API

    P->>FE: Isi Form Pendaftar (Email & WA) + Tambah Tim Lomba
    FE->>FE: Hitung Subtotal & Biaya Layanan Dinamis (QRIS +0.7% / VA Rp 4.500)
    P->>FE: Pilih Metode Bayar (misal: Dynamic QRIS / Mandiri VA) & Klik Bayar
    FE->>SA: Invoke checkoutCart(payload)
    SA->>DB: Execute mrc.fn_checkout_cart() via RPC
    note over DB: Locking FOR UPDATE pada mrc.batch_configs<br/>Cek sisa kuota (allocated - reserved - paid)
    alt Kuota Habis
        DB-->>SA: Exception "Kuota Habis"
        SA-->>FE: HTTP 400 (Tampilkan Error Toast)
    else Kuota Tersedia
        DB-->>SA: Reservasi Kuota 60 menit + Return Order ID & Code
        SA->>MT: Call Charge API (/v2/charge) dengan Payload Spesifik Metode Bayar
        MT-->>SA: Return Charge Response (QR URL / VA Number)
        SA->>DB: Update order midtrans_transaction_id
        SA-->>FE: Return Success Response & Portal Token
        FE->>P: Redirect ke /pembayaran/[order_code]
    end
```

---

## 2. Flow 2: Realtime Payment Verification & Portal Token Handoff Flow

Diagram alir verifikasi pembayaran dari callback webhook Midtrans Core API, listener Supabase Realtime, serta tombol polling manual.

```mermaid
sequenceDiagram
    autonumber
    actor P as Pendaftar (Browser)
    participant FE as Frontend UI (/pembayaran/[order_code])
    participant MT as Midtrans System
    participant WH as API Webhook (/api/v1/webhooks/midtrans)
    participant DB as Supabase PostgreSQL (mrc)
    participant RS as Resend Email API

    P->>FE: Buka Halaman Instruksi Bayar
    FE->>DB: Subscribe Realtime Channel (mrc.orders WHERE order_code)
    
    par Jalur Otomatis (Webhook)
        MT->>WH: POST Notification Body (settlement / expire)
        WH->>WH: Verifikasi Signature Key SHA-512
        alt Signature Valid
            WH->>DB: Update order status = 'PAID', update teams status = 'DRAFT_BERKAS'
            WH->>DB: Update quota_reserved - 1, quota_paid + 1 di mrc.batch_configs
            WH->>RS: Trigger Send Magic Link Email (Portal Token)
            WH-->>MT: Return HTTP 200 OK
            DB-->>FE: Realtime Event Broadcast (Status Changed to PAID)
            FE->>FE: Tampilkan Animation Success & Auto-Redirect ke /portal/[token]
        else Signature Invalid
            WH-->>MT: Return HTTP 403 Forbidden
        end
    or Jalur Manual (Polling Fallback)
        P->>FE: Klik Tombol "Cek Status Pembayaran"
        FE->>DB: Query Direct Order Status
        alt Status Sudah PAID
            FE->>P: Redirect ke /portal/[token]
        else Status Masih PENDING
            FE->>P: Tampilkan Alert "Pembayaran Belum Terdeteksi"
        end
    end
```

---

## 3. Flow 3: Team Data Completion, Document Upload & Active Checkbox Consent Flow

Proses pengisian berkas anggota, kompresi foto di browser, persetujuan aturan (Active Checkbox), dan penguncian H-14.

```mermaid
flowchart TD
    Start([Pembina Akses /portal/token]) --> CheckFreeze{Apakah Hari Ini > H-14 Data Freeze?}
    
    CheckFreeze -- Ya (Locked) --> RenderReadOnly[Render Portal Mode READ-ONLY<br/>Form Input & Upload Disabled<br/>Tampilkan Status Verification & Download ID Card]
    RenderReadOnly --> End([Selesai])
    
    CheckFreeze -- Tidak (Editable) --> RenderForm[Render Workspace Editor Tim]
    RenderForm --> InputMember[Input Data Ketua & Anggota<br/>Nama, Tgl Lahir, Instansi]
    
    InputMember --> CheckAge{Kategori LF Junior?}
    CheckAge -- Ya --> ValidateAge{Usia <= 18 Tahun?}
    ValidateAge -- Tidak --> ShowAgeErr[Tampilkan Validasi Error: Usia Melebihi Batas] --> InputMember
    ValidateAge -- Ya --> UploadIDCard[Unggah Kartu Pelajar / Identitas]
    CheckAge -- Tidak --> UploadPhoto[Unggah Pas Foto]
    UploadIDCard --> UploadPhoto
    
    UploadPhoto --> ClientCompress[Exec Client-Side Image Compression<br/>browser-image-compression max 500KB]
    ClientCompress --> GetSignedURL[Request Supabase Storage Signed Upload URL]
    GetSignedURL --> DirectUpload[Upload Direct dari Browser ke Bucket mrc-documents]
    
    DirectUpload --> ActiveConsent[Centang Active Checkbox Consent:<br/>1. Syarat & Ketentuan Rulebook<br/>2. Pernyataan Orang Tua/Wali]
    ActiveConsent --> ClickSubmit[Klik Submit Berkas Tim]
    
    ClickSubmit --> SaveConsent[Rekam Log ke mrc.consent_logs<br/>IP, User-Agent, Version, Timestamp]
    SaveConsent --> UpdateStatus[Update Status Tim = SUBMITTED]
    UpdateStatus --> ShowSuccess[Tampilkan Status: Menunggu Verifikasi Panitia]
    ShowSuccess --> End
```

---

## 4. Flow 4: On-Site Hybrid Check-in & Badge Delivery Flow

Proses alur presensi hari-H di meja registrasi ulang menggunakan QR Scanner client-side.

```mermaid
flowchart TD
    Start([Peserta / Pembina Tiba di Venue]) --> ScanQR[Petugas Meja Registrasi Scan QR pada ID Card]
    ScanQR --> CallAPI[POST /api/v1/admin/checkin/scan]
    
    CallAPI --> CheckValid{Payload QR Valid?}
    CheckValid -- Tidak --> ErrToast[Tampilkan Error Toast: Kode QR Tidak Dikenali] --> Start
    
    CheckValid -- Ya --> FetchTeam[Tarik Data Tim & Anggota dari DB]
    FetchTeam --> VerifyStatus{Status Tim == VERIFIED?}
    
    VerifyStatus -- Tidak (Misal: DISQUALIFIED / DRAFT) --> BlockCheckin[Tolak Check-in: Tampilkan Peringatan Status Tim]
    
    VerifyStatus -- Ya --> DisplayMembers[Tampilkan Daftar Anggota & Status Presensi]
    DisplayMembers --> ActionType{Jenis Tindakan?}
    
    ActionType -- Presensi Kehadiran --> MarkAttended[Update attended_at = NOW()]
    ActionType -- Penyerahan Kokarde --> MarkBadge[Update badge_delivered_at = NOW()<br/>Input Nama Penerima]
    
    MarkAttended --> RenderSuccess[Tampilkan Indikator Hijau pada Nama Anggota]
    MarkBadge --> RenderSuccess
    RenderSuccess --> PrintLPJCheck{Perlu Cetak Lembar Presensi Physical LPJ?}
    
    PrintLPJCheck -- Ya --> ExecClientPDF[Generate PDF Lembar Presensi Per Hari x Kategori<br/>Client-Side via jsPDF]
    ExecClientPDF --> PrintPhysical[Cetak ke Printer Desk & Minta Tanda Tangan Basah]
    PrintPhysical --> UploadScanLPJ[Unggah Scan TTD ke mrc-documents/lpj-scans/]
    UploadScanLPJ --> End([Selesai])
    
    PrintLPJCheck -- Tidak --> End
```

---

## 5. Flow 5: Administrative Verification & Disqualification Audit Flow

Proses verifikasi berkas pendaftaran oleh panitia serta mekanisme diskualifikasi berdasar Berita Acara Juri.

```mermaid
stateDiagram-v2
    [*] --> DRAFT_BERKAS: Tim Dibuat (Order PAID)
    DRAFT_BERKAS --> SUBMITTED: Pembina Submit Form & Consent (Portal)
    
    state SUBMITTED {
        [*] --> InReview: Verifikator Buka Form Verifikasi
        InReview --> BerkasSesuai: Foto & Identitas Valid
        InReview --> BerkasSalah: Foto Blur / Identitas Salah
    }
    
    BerkasSalah --> REVISION_REQUIRED: Verifikator Catat Alasan Rejeki
    REVISION_REQUIRED --> SUBMITTED: Pembina Re-upload Berkas (Sebelum H-14)
    
    BerkasSesuai --> VERIFIED: Verifikator Approve Berkas
    
    VERIFIED --> DISQUALIFIED: Juri Terbitkan Berita Acara Pelanggaran
    REVISION_REQUIRED --> DISQUALIFIED: Juri Terbitkan Berita Acara Pelanggaran
    SUBMITTED --> DISQUALIFIED: Juri Terbitkan Berita Acara Pelanggaran
    
    state DISQUALIFIED {
        [*] --> RecordBA: Unggah PDF Berita Acara Juri ke mrc-documents
        RecordBA --> LockTeam: Kunci Status Tim & Rekam mrc.disqualifications
    }
```

---

## 6. Flow 6: Cross-Subdomain SSO Admin Authentication Flow

Proses otentikasi panitia dari domain utama `robotik-pnp.com` ke sub-domain `mrc.robotik-pnp.com`.

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Panitia / Admin
    participant Edge as proxy.ts (Middleware mrc.robotik-pnp.com)
    participant Auth as Auth Server (robotik-pnp.com/login)
    participant DB as Supabase PostgreSQL (mrc.admin_profiles)
    participant AdminUI as Dashboard Admin (/admin/dashboard)

    Admin->>Edge: Akses mrc.robotik-pnp.com/admin/dashboard
    Edge->>Edge: Cek Cookie sb-access-token (Domain=.robotik-pnp.com)
    alt Cookie Sesi Tidak Ada
        Edge-->>Admin: HTTP 302 Redirect ke https://robotik-pnp.com/login?next=https://mrc.robotik-pnp.com/admin/dashboard
        Admin->>Auth: Input Email & Password / SSO SSO UKM
        Auth->>Auth: Authenticate User
        Auth-->>Admin: Set Cookie sb-access-token (Domain=.robotik-pnp.com) + Redirect back to ?next=
    end
    
    Admin->>Edge: Request Ulang dengan Cookie Sesi
    Edge->>DB: Query mrc.admin_profiles WHERE user_id = auth.uid()
    alt Profile Admin Valid & Active
        Edge-->>AdminUI: Render Admin Dashboard
    else Profile Admin Tidak Ditemukan / Inactive
        Edge-->>Admin: HTTP 403 Render Access Denied Page
    end
```