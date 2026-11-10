import React from 'react';
import Image from 'next/image';
import { Trophy, Medal, Award, MapPin, School, Users, ExternalLink } from 'lucide-react';
import { ChampionRecord } from '@/types/hall-of-fame';

interface ChampionCardProps {
  champion: ChampionRecord;
}

export const ChampionCard: React.FC<ChampionCardProps> = ({ champion }) => {
  // Pemetaan lencana & warna peringkat sesuai desain prestisius
  const getRankBadge = (rank: ChampionRecord['rank']) => {
    switch (rank) {
      case 'JUARA_1':
        return {
          icon: <Trophy className="w-4 h-4 text-amber-600" />,
          label: 'Juara 1',
          borderClass: 'border-amber-400 bg-amber-50 text-amber-900',
          pinnacleBadge: 'bg-amber-500 text-white',
        };
      case 'JUARA_2':
        return {
          icon: <Medal className="w-4 h-4 text-slate-500" />,
          label: 'Juara 2',
          borderClass: 'border-slate-300 bg-slate-100 text-slate-800',
          pinnacleBadge: 'bg-slate-400 text-white',
        };
      case 'JUARA_3':
        return {
          icon: <Award className="w-4 h-4 text-amber-700" />,
          label: 'Juara 3',
          borderClass: 'border-amber-700/30 bg-amber-100/50 text-amber-900',
          pinnacleBadge: 'bg-amber-700 text-white',
        };
      default:
        return {
          icon: <Award className="w-4 h-4 text-[#3b5b84]" />,
          label: champion.rankTitle,
          borderClass: 'border-blue-200 bg-blue-50 text-blue-900',
          pinnacleBadge: 'bg-[#3b5b84] text-white',
        };
    }
  };

  const badge = getRankBadge(champion.rank);

  return (
    <div className="flex flex-col bg-card rounded-xl border border-border shadow-xs hover:shadow-soft transition-all duration-200 overflow-hidden group">
      {/* Visual Podium / Foto Juara */}
      <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden border-b border-border">
        {champion.podiumPhotoUrl ? (
          <Image
            src={champion.podiumPhotoUrl}
            alt={`Penyerahan Penghargaan ${champion.rankTitle} - ${champion.teamName}`}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-muted-foreground p-4 text-center">
            <Trophy className="w-10 h-10 text-slate-300 mb-2 stroke-[1.5]" />
            <span className="text-xs font-medium">Dokumentasi Podium Resmi</span>
          </div>
        )}

        {/* Badge Peringkat Melayang di Atas Foto */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold shadow-xs bg-white/95 backdrop-blur-xs border border-slate-200">
          {badge.icon}
          <span>{badge.label}</span>
        </div>

        {/* Badge Kategori di Pojok Kanan Atas */}
        <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#3b5b84] text-white shadow-xs">
          {champion.categoryName}
        </div>
      </div>

      {/* Rincian Tim & Penghargaan */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors tracking-tight line-clamp-1">
            {champion.teamName}
          </h3>

          <div className="mt-2 space-y-1.5 text-xs text-text-secondary">
            <div className="flex items-center gap-2">
              <School className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <span className="font-medium truncate">{champion.institutionName}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <span className="truncate">{champion.originCity}</span>
            </div>
            {champion.advisorName && (
              <div className="flex items-center gap-2 pt-0.5 text-muted-foreground">
                <span className="text-[11px]">Pembina:</span>
                <span className="font-medium text-foreground truncate">{champion.advisorName}</span>
              </div>
            )}
          </div>

          {/* Personil Tim */}
          <div className="mt-4 pt-3 border-t border-border/60">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">
              <Users className="w-3 h-3" />
              <span>Anggota Tim:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {champion.members.map((m, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-secondary text-foreground font-medium"
                >
                  {m.name} {m.role === 'LEADER' && <span className="text-[10px] text-muted-foreground ml-1">(Ketua)</span>}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Catatan Teknis / Prestasi Khusus */}
        {champion.notes && (
          <div className="mt-4 p-2.5 rounded-md bg-accent-soft border border-amber-200/60 text-xs text-accent-strong font-medium">
            {champion.notes}
          </div>
        )}
      </div>
    </div>
  );
};
