import { Building2, Mail, MessageCircle, Phone } from 'lucide-react';

const contactPersons = [
  {
    name: 'Ilham Kurnia Ilahi',
    role: 'Ketua Pelaksana MRC',
    whatsapp: '6283180692738',
    whatsappLabel: '+62 831 8069 2738',
  },
  {
    name: 'Gadiza Fauzi',
    role: 'Sekretariat dan pendaftaran',
    whatsapp: '6283182691238',
    whatsappLabel: '+62 831 8269 1238',
  },
];

export function ContactSection() {
  return (
    <section id="kontak" className="border-b border-border bg-secondary py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl sm:mb-12">
          <p className="mb-3 inline-flex items-center gap-2 rounded-md bg-primary-soft px-3 py-1.5 text-sm font-semibold text-primary">
            <Phone aria-hidden="true" className="size-4" />
            Kontak
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
            Kanal kontak
          </h2>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-secondary-foreground">
            Nomor berikut tercantum pada rulebook MRC X. Narahubung khusus MRC XI akan diumumkan melalui kanal resmi panitia.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
          {contactPersons.map((person) => (
            <article key={person.whatsapp} className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6">
              <div className="flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <Phone aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-foreground">{person.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">Narahubung pada arsip MRC X</p>
                  <p className="mt-2 font-mono text-sm font-medium tabular-nums text-foreground">{person.whatsappLabel}</p>
                </div>
              </div>
              <div className="mt-6 border-t border-border pt-4">
                <a
                  href={`https://wa.me/${person.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
                >
                  <MessageCircle aria-hidden="true" className="size-4" />
                  Chat dengan {person.name.split(' ')[0]}
                  <span className="sr-only"> (membuka tab baru)</span>
                </a>
              </div>
            </article>
          ))}

          <article className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <Building2 aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold text-foreground">Sekretariat UKM Robotik</h3>
                <p className="mt-1 text-sm text-muted-foreground">Politeknik Negeri Padang</p>
                <p className="mt-2 text-sm leading-relaxed text-secondary-foreground">Kampus Limau Manis, Kota Padang, Sumatera Barat</p>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-sm text-secondary-foreground">
              <Mail aria-hidden="true" className="size-4 shrink-0 text-primary" />
              <a className="rounded-sm underline-offset-4 hover:text-primary hover:underline" href="mailto:infokomrobotikpnp2024@gmail.com">
                infokomrobotikpnp2024@gmail.com
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
