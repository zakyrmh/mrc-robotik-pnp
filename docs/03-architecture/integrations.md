# Third-Party & System Integrations Specification

## Minangkabau Robot Contest XI (MRC XI)

* **Dokumen ID:** `INT-MRCXI-2027-001`
* **Integrasi:** Midtrans Core API, Resend, Upstash Redis, Supabase (Auth/Realtime/Storage), Cloudflare Edge Workers, Cross-Subdomain SSO.

---

## 1. Integrasi Pembayaran: Midtrans Core API

Sistem menggunakan **Midtrans Core API** untuk menangani pembayaran tanpa Snap popup. Seluruh transaksi diinisiasi dari Next.js Server Actions.

### Konfigurasi environment dan Dashboard Midtrans

- **Lokal:** isi `MIDTRANS_ENVIRONMENT=sandbox` dan `MIDTRANS_SERVER_KEY` di `.env.local` dari **Settings → Access Keys** pada lingkungan Sandbox.
- **Produksi:** setel `MIDTRANS_ENVIRONMENT=production` dan simpan `MIDTRANS_SERVER_KEY` dari lingkungan Production sebagai rahasia server. Gunakan pasangan lingkungan dan key yang sama. Merchant ID dan Client Key tersedia di Dashboard. Get Transaction Status hanya memerlukan Server Key.
- **Dashboard:** kelola aktivasi kanal di **+ Payment Method** dan URL notifikasi di **Settings → Payment**. Pasang URL notifikasi setelah handler webhook tersedia. Batas bayar adalah aturan checkout MRC yang diterapkan saat membuat tagihan dan reservasi kuota.

Rute `/admin/pembayaran` terbuka dan menyediakan tautan operasional ke Dashboard. Untuk membaca status langsung dari Core API, jalankan dari terminal operator dengan kredensial lingkungan yang sesuai.

```bash
node --env-file=.env.local scripts/midtrans-status.mjs ORDER_ID
```

Jika variabel sudah tersedia di environment terminal, jalankan `node scripts/midtrans-status.mjs ORDER_ID`. Perintah ini membaca status di Midtrans. Sinkronisasi ke order MRC menunggu implementasi penyimpanan order dan otorisasi panitia.

[Get Transaction Status](https://docs.midtrans.com/docs/get-status-api-requests) · [Access Keys](https://docs.midtrans.com/docs/midtrans-dashboard-usage) · [Aktivasi kanal](https://docs.midtrans.com/docs/payment-methods) · [Pengaturan notifikasi](https://docs.midtrans.com/docs/payment-settings)

### 1.1 Konfigurasi Payload Charge Berdasarkan Metode Pembayaran

#### A. Virtual Account Standar (BNI, BRI, Permata, BSI, CIMB Niaga)
Endpoint: `POST https://api.midtrans.com/v2/charge`
* **BNI / BRI / BSI / CIMB Niaga:**
```json
{
  "payment_type": "bank_transfer",
  "transaction_details": {
    "order_id": "MRC11-20270215-XYZ12",
    "gross_amount": 154500
  },
  "bank_transfer": {
    "bank": "bni" // Values: "bni", "bri", "bsi", "cimb"
  },
  "item_details": [
    { "id": "REG-LF-JUN", "price": 150000, "quantity": 1, "name": "Pendaftaran LF Junior" },
    { "id": "FEE-SERVICE", "price": 4500, "quantity": 1, "name": "Biaya Layanan VA" }
  ]
}
```
* **Permata Bank:** `payment_type = "permata"` (Payload khusus tanpa array `bank_transfer`).

#### B. Mandiri Virtual Account (E-Channel)
```json
{
  "payment_type": "echannel",
  "transaction_details": {
    "order_id": "MRC11-20270215-XYZ12",
    "gross_amount": 154500
  },
  "echannel": {
    "bill_info1": "Pembayaran MRC XI",
    "bill_info2": "Kode Order"
  }
}
```

#### C. QRIS (Dynamic QR) & E-Wallet GoPay
```json
{
  "payment_type": "qris",
  "transaction_details": {
    "order_id": "MRC11-20270215-XYZ12",
    "gross_amount": 151058 // Gross-Up calculated: Math.ceil(150000 / (1 - 0.007))
  },
  "qris": {
    "acquirer": "gopay"
  }
}
```

### 1.2 Verifikasi Keabsahan Webhook Signature (SHA-512)
Backend wajib memverifikasi header callback Midtrans menggunakan algoritma berikut sebelum memperbarui status transaksi:

$$\text{signature} = \text{SHA-512}\left(\text{order\_id} + \text{status\_code} + \text{gross\_amount} + \text{ServerKey}\right)$$

---

## 2. Integrasi Layanan Email Transaksional: Resend API

Sistem menggunakan **Resend API** (HTTP SDK) untuk pengiriman cepat tanpa batas SMTP.

### 2.1 Pengiriman Magic Link Portal (`/portal/[token]`)
* **Trigger:** Checkout berhasil atau permintaan ulang link portal.
* **Payload Request:**
```json
{
  "from": "MRC XI PNP <no-reply@robotik-pnp.com>",
  "to": ["pembina@sekolah.sch.id"],
  "subject": "Akses Portal Pendaftaran MRC XI - Order #MRC11-20270215-XYZ12",
  "html": "<p>Klik tautan berikut untuk mengelola data tim Anda: <a href='https://mrc.robotik-pnp.com/portal/a1b2c3d4...'>Buka Portal Tim</a></p>"
}
```

---

## 3. Integrasi Limiter Komputasi: Upstash Redis

Memanfaatkan `@upstash/ratelimit` di Next.js Edge Runtime / Server Actions.

```typescript
import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export const checkoutRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, '1 m'),
  analytics: true,
});
```

---

## 4. Integrasi Database & Storage: Supabase

Lihat [panduan environment Supabase](./supabase-environment.md) untuk konfigurasi client dasar dan uji koneksi.

### 4.1 Supabase Realtime pada Halaman Pembayaran
Di halaman `/pembayaran/[order_code]`, client mendengarkan event update pada tabel `mrc.orders`:

```typescript
const channel = supabase
  .channel('order-status')
  .on(
    'postgres_changes',
    {
      event: 'UPDATE',
      schema: 'mrc',
      table: 'orders',
      filter: `order_code=eq.${orderCode}`,
    },
    (payload) => {
      if (payload.new.status === 'PAID') {
        window.location.href = `/portal/${payload.new.portal_token}?status=success`;
      }
    }
  )
  .subscribe();
```

### 4.2 Supabase Private Storage (`mrc-documents`)
Bucket `mrc-documents` dikonfigurasi **Private**. Akses pembacaan berkas menggunakan Signed URL:
* **Masa Berlaku Signed URL:** 120 detik ($2\text{ menit}$).
* **Struktur Folder Bucket:**
  * `/pass-photos/` : Pas foto resmi peserta dan pembina.
  * `/identity-cards/` : Kartu pelajar / identitas peserta LF Junior.
  * `/lpj-scans/` : Pindaian lembar presensi fisik hari-H.
  * `/disqualifications/` : Unggahan berita acara diskualifikasi.

---

## 5. Integrasi Autentikasi SSO Lintas Subdomain (`.robotik-pnp.com`)

### 5.1 Skema Pembacaan Cookie Sesi Lintas Subdomain
1. Login administrator terjadi di domain induk `https://robotik-pnp.com/login?next=https://mrc.robotik-pnp.com/admin/dashboard`.
2. Setelah login sukses, cookie sesi Supabase (`sb-access-token`) ditulis dengan opsi domain broad: `Domain=.robotik-pnp.com`.
3. Saat mengakses `mrc.robotik-pnp.com/admin/*`, `proxy.ts` membaca cookie sesi domain induk dan memverifikasi profil di `mrc.admin_profiles`.

```typescript
// proxy.ts (Middleware Next.js 16)
import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, { ...options, domain: '.robotik-pnp.com' })
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (!user && request.nextUrl.pathname.startsWith('/admin')) {
    const loginUrl = new URL('https://robotik-pnp.com/login');
    loginUrl.searchParams.set('next', request.url);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}
```
