import type { Metadata } from 'next';
import Link from 'next/link';
import { PolicyDocument, readPublicPolicy } from '../policy-document';

export const metadata: Metadata = { title: 'Pengembalian Dana — MRC XI 2027' };

export default function RefundPage() {
  const terms = readPublicPolicy('syarat-dan-ketentuan.md');
  const refund = terms.match(/^## 4\. Pembatalan & Kebijakan Refund\n([\s\S]*?)(?=^## |(?![\s\S]))/m)?.[1];
  if (!refund) throw new Error('Bagian pengembalian dana tidak ditemukan di Syarat dan Ketentuan.');

  return (
    <>
      <h1>Pembatalan dan Pengembalian Dana</h1>
      <p className="my-4 rounded-lg bg-primary-soft px-4 py-3 text-sm text-primary">
        Draf MRC XI dari Syarat dan Ketentuan. Persentase masih menunggu pengesahan panitia.
      </p>
      <PolicyDocument source={refund.trim().replace(/\n---$/, '')} />
      <Link href="/syarat-dan-ketentuan" className="mt-4 inline-flex min-h-11 items-center font-semibold text-primary underline">
        Baca Syarat dan Ketentuan
      </Link>
    </>
  );
}
