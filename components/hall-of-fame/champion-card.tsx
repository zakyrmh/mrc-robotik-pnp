import Image from 'next/image';
import { Award, MapPin, Medal, School, Trophy, Users } from 'lucide-react';
import type { ChampionRecord } from '@/types/hall-of-fame';

interface ChampionCardProps {
  champion: ChampionRecord;
}

function getRankBadge(rank: ChampionRecord['rank'], rankTitle: string) {
  switch (rank) {
    case 'JUARA_1':
      return { icon: Trophy, label: 'Juara 1', className: 'bg-accent-soft text-accent-strong' };
    case 'JUARA_2':
      return { icon: Medal, label: 'Juara 2', className: 'bg-muted text-secondary-foreground' };
    case 'JUARA_3':
      return { icon: Award, label: 'Juara 3', className: 'bg-accent-soft text-accent-strong' };
    default:
      return { icon: Award, label: rankTitle, className: 'bg-primary-soft text-primary' };
  }
}

export function ChampionCard({ champion }: ChampionCardProps) {
  const badge = getRankBadge(champion.rank, champion.rankTitle);
  const RankIcon = badge.icon;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs transition-shadow hover:shadow-soft">
      <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-secondary">
        {champion.podiumPhotoUrl ? (
          <Image
            src={champion.podiumPhotoUrl}
            alt={`Penyerahan penghargaan ${champion.rankTitle} kepada tim ${champion.teamName}`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 bg-muted p-4 text-center text-muted-foreground">
            <Trophy aria-hidden="true" className="size-9 text-secondary-foreground/60" />
            <span className="text-sm font-medium">Foto podium belum tersedia</span>
          </div>
        )}

        <span className={`absolute left-3 top-3 inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-background/95 px-3 text-sm font-semibold shadow-xs ${badge.className}`}>
          <RankIcon aria-hidden="true" className="size-4" />
          {badge.label}
        </span>
        <span className="absolute right-3 top-3 max-w-[65%] rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow-xs">
          {champion.categoryName}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 font-display text-lg font-bold tracking-tight text-foreground">
          {champion.teamName}
        </h3>

        {(champion.institutionName || champion.originCity || champion.advisorName) && (
          <dl className="mt-3 space-y-2 text-sm text-secondary-foreground">
            {champion.institutionName && (
              <div className="flex items-start gap-2">
                <School aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <dd className="font-medium">{champion.institutionName}</dd>
              </div>
            )}
            {champion.originCity && (
              <div className="flex items-start gap-2">
                <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <dd>{champion.originCity}</dd>
              </div>
            )}
            {champion.advisorName && (
              <div className="flex items-start gap-2">
                <dt className="shrink-0 text-muted-foreground">Pembina</dt>
                <dd className="font-medium text-foreground">{champion.advisorName}</dd>
              </div>
            )}
          </dl>
        )}

        {champion.members && champion.members.length > 0 && (
          <div className="mt-4 border-t border-border pt-3">
            <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
              <Users aria-hidden="true" className="size-4 text-primary" />
              Anggota tim
            </h4>
            <ul className="flex flex-wrap gap-2">
              {champion.members.map((member) => (
                <li key={member.name} className="rounded-md bg-secondary px-2.5 py-1 text-sm text-foreground">
                  {member.name}{member.role === 'LEADER' ? ' · Ketua' : ''}
                </li>
              ))}
            </ul>
          </div>
        )}

        {champion.notes && (
          <p className="mt-4 rounded-md border border-accent-brand/30 bg-accent-soft p-3 text-sm font-medium leading-relaxed text-accent-strong">
            {champion.notes}
          </p>
        )}
      </div>
    </article>
  );
}
