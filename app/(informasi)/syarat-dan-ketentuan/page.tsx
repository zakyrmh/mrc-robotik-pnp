import type { Metadata } from 'next';
import Link from 'next/link';
import { PolicyDocument, readPublicPolicy } from '../policy-document';

export const metadata: Metadata = { title: 'Syarat dan Ketentuan — MRC XI 2027' };

export default function TermsPage() {
  return (
    <>
      <PolicyDocument source={readPublicPolicy('syarat-dan-ketentuan.md')} />
      <Link href="/pengembalian-dana" className="mt-4 inline-flex min-h-11 items-center font-semibold text-primary underline">
        Buka halaman pengembalian dana
      </Link>
    </>
  );
}
