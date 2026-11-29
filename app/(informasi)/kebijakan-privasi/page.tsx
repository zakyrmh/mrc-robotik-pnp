import type { Metadata } from 'next';
import { PolicyDocument, readPublicPolicy } from '../policy-document';

export const metadata: Metadata = { title: 'Kebijakan Privasi — MRC XI 2027' };

export default function PrivacyPage() {
  return <PolicyDocument source={readPublicPolicy('kebijakan-privasi.md')} />;
}
