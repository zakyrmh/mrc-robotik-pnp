import { permanentRedirect } from 'next/navigation';

export default function LegacyAdminKategoriPage() {
  permanentRedirect('/admin/pengaturan#kategori-lomba');
}
