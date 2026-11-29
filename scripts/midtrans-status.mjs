async function main() {
  const orderId = process.argv[2]?.trim();
  if (!orderId || orderId.length > 50) {
    throw new Error('Penggunaan: node --env-file=.env.local scripts/midtrans-status.mjs ORDER_ID');
  }

  const environment = process.env.MIDTRANS_ENVIRONMENT?.trim() || 'sandbox';
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  if (environment !== 'sandbox' && environment !== 'production') {
    throw new Error('MIDTRANS_ENVIRONMENT harus sandbox atau production.');
  }
  if (!serverKey?.startsWith(environment === 'sandbox' ? 'SB-Mid-server-' : 'Mid-server-')) {
    throw new Error('Isi MIDTRANS_SERVER_KEY dengan Server Key dari lingkungan Midtrans yang dipilih.');
  }

  const baseUrl = environment === 'production' ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com';

  // GET Status dan Basic Auth mengikuti contoh resmi Midtrans.
  // https://docs.midtrans.com/docs/get-status-api-requests
  const authString = Buffer.from(`${serverKey}:`).toString('base64');
  const response = await fetch(`${baseUrl}/v2/${encodeURIComponent(orderId)}/status`, {
    method: 'GET',
    redirect: 'error',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Basic ${authString}`,
    },
    signal: AbortSignal.timeout(10_000),
  }).catch(() => {
    throw new Error('Gagal menghubungi Core API Midtrans.');
  });

  if (!response.ok) {
    throw new Error(`Core API Midtrans mengembalikan HTTP ${response.status}.`);
  }

  const status = await response.json().catch(() => null);
  if (!status || !/^2\d\d$/.test(status.status_code) || typeof status.transaction_status !== 'string') {
    const code = /^\d{3}$/.test(status?.status_code) ? ` (kode ${status.status_code})` : '';
    throw new Error(`Status transaksi tidak tersedia dari Midtrans${code}.`);
  }

  console.log(JSON.stringify({
    order_id: status.order_id,
    transaction_status: status.transaction_status,
    fraud_status: status.fraud_status,
  }, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
