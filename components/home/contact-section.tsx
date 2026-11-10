import React from 'react';
import { Mail, MessageCircle, Phone, MapPin, Building2 } from 'lucide-react';

interface ContactPerson {
  name: string;
  role: string;
  whatsapp: string;
  whatsappLabel: string;
}

const contactPersons: ContactPerson[] = [
  {
    name: 'Ilham Kurnia Ilahi',
    role: 'Ketua Pelaksana MRC',
    whatsapp: '6283180692738',
    whatsappLabel: '+62 831 8069 2738',
  },
  {
    name: 'Gadiza Fauzi',
    role: 'Sekretariat & Pendaftaran',
    whatsapp: '6283182691238',
    whatsappLabel: '+62 831 8269 1238',
  },
];

export const ContactSection: React.FC = () => {
  return (
    <section id="kontak" className="py-16 md:py-24 bg-surface border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary-soft text-primary mb-3">
            <Phone className="w-3.5 h-3.5" />
            <span>Narahubung & Sekretariat</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground font-display">
            Hubungi Panitia Pelaksana
          </h2>
          <p className="mt-3 text-sm text-text-secondary leading-relaxed">
            Butuh konsultasi teknis seputar spesifikasi robot, surat tugas sekolah, atau bantuan kendala pendaftaran? Narahubung resmi panitia siap membantu.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card Kontak 1 & 2 */}
          {contactPersons.map((cp, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between p-6 rounded-xl border border-border bg-card shadow-xs"
            >
              <div className="flex items-start gap-4">
                <div className="size-12 rounded-lg bg-primary-soft text-primary flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-foreground">{cp.name}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{cp.role}</p>
                  <p className="text-xs font-mono font-medium text-foreground mt-2">
                    {cp.whatsappLabel}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-border">
                <a
                  href={`https://wa.me/${cp.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat WhatsApp</span>
                </a>
              </div>
            </div>
          ))}

          {/* Card Sekretariat & Kampus */}
          <div className="flex flex-col justify-between p-6 rounded-xl border border-border bg-card shadow-xs">
            <div className="flex items-start gap-4">
              <div className="size-12 rounded-lg bg-primary-soft text-primary flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-foreground">Sekretariat Resmi</h3>
                <p className="text-xs text-muted-foreground mt-0.5">UKM Robotik PNP</p>
                <div className="mt-2 text-xs text-text-secondary space-y-1">
                  <p>Gedung P Lantai 1</p>
                  <p>Kampus Politeknik Negeri Padang, Limau Manis, Kota Padang</p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-border flex items-center gap-2 text-xs text-muted-foreground">
              <Mail className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>infokomrobotikpnp2024@gmail.com</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
