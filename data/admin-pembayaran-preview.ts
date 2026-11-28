export type PaymentEnvironment = 'sandbox' | 'production';

export type PaymentChannelKind = 'QRIS' | 'E-Wallet' | 'Virtual Account' | 'Bill Payment';

export interface PaymentChannel {
  id: string;
  name: string;
  kind: PaymentChannelKind;
  provider: string;
  /** Biaya layanan yang ditampilkan; produksi mengikuti konfigurasi Midtrans. */
  fee: string;
  enabled: boolean;
}

export interface PaymentOrder {
  code: string;
  team: string;
  category: string;
  amount: number;
  method: string;
  status: 'PAID' | 'PENDING' | 'EXPIRED';
  syncedAt: string;
}

/** Simulasi; kanal mengikuti DESIGN §8.3 (QRIS + GoPay + 6 Virtual Account). */
export const paymentChannelsPreview: PaymentChannel[] = [
  { id: 'qris', name: 'QRIS', kind: 'QRIS', provider: 'GoPay, ShopeePay, BCA, dll.', fee: '0,7% (gross-up)', enabled: true },
  { id: 'gopay', name: 'GoPay', kind: 'E-Wallet', provider: 'Deep link / QRIS', fee: '2%', enabled: true },
  { id: 'bsi-va', name: 'BSI Virtual Account', kind: 'Virtual Account', provider: 'Bank Syariah Indonesia', fee: 'Rp 4.500', enabled: true },
  { id: 'bni-va', name: 'BNI Virtual Account', kind: 'Virtual Account', provider: 'Bank Negara Indonesia', fee: 'Rp 4.500', enabled: true },
  { id: 'bri-va', name: 'BRI Virtual Account', kind: 'Virtual Account', provider: 'Bank Rakyat Indonesia', fee: 'Rp 4.500', enabled: true },
  { id: 'cimb-va', name: 'CIMB Niaga Virtual Account', kind: 'Virtual Account', provider: 'CIMB Niaga', fee: 'Rp 4.500', enabled: false },
  { id: 'mandiri-bill', name: 'Mandiri Bill Payment', kind: 'Bill Payment', provider: 'Company Code + Bill Key', fee: 'Rp 4.000', enabled: true },
  { id: 'permata-va', name: 'Permata Virtual Account', kind: 'Virtual Account', provider: 'Bank Permata', fee: 'Rp 4.000', enabled: true },
];

/** Nomor demo untuk tombol sinkronisasi manual (PRD §4.7). */
export const paymentOrdersPreview: PaymentOrder[] = [
  {
    code: 'MRC11-20270215-XYZ12',
    team: 'GARUDA ROBOTIK',
    category: 'Line Follower Junior',
    amount: 154_558,
    method: 'QRIS',
    status: 'PAID',
    syncedAt: '28 Nov 2026 · 14:32 WIB',
  },
  {
    code: 'MRC11-20270214-KL7Q2',
    team: 'MINANG CYBER',
    category: 'SoccerBot',
    amount: 204_500,
    method: 'BNI Virtual Account',
    status: 'PENDING',
    syncedAt: '28 Nov 2026 · 14:33 WIB',
  },
];

export const paymentDefaultsPreview = {
  environment: 'sandbox' as PaymentEnvironment,
  merchantId: 'G123456789',
  clientKey: 'SB-Mid-client-DEMO-PREVIEW-8c1f',
  serverKey: 'SB-Mid-server-DEMO-PREVIEW-4d2a',
  notificationUrl: 'https://mrc.robotik-pnp.com/api/webhooks/midtrans',
  expiryMinutes: 60,
};
