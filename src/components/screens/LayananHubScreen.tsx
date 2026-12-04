import React from 'react';
import {
  BookOpenCheck,
  Building2,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  Coins,
  FileCheck2,
  FileInput,
  FileOutput,
  FileText,
  Layers,
  Megaphone,
  MessageSquare,
  Send,
  Settings,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import type {
  AgendaKerja,
  NavRoute,
  PengaduanWarga,
  SecretaryLogItem,
} from '../../types/lokawarga';
import { ComposeSurfaceCard } from '../compose/Material3Primitives';

interface LayananHubScreenProps {
  secretaryLogs: SecretaryLogItem[];
  agendaList: AgendaKerja[];
  pengaduanList: PengaduanWarga[];
  unpaidCount: number;
  suratPendingCount: number;
  onNavigate: (route: NavRoute) => void;
  onOpenBlastWA: () => void;
  onOpenAsistenSheet: () => void;
}

export function LayananHubScreen({
  secretaryLogs,
  agendaList,
  pengaduanList,
  unpaidCount,
  suratPendingCount,
  onNavigate,
  onOpenBlastWA,
  onOpenAsistenSheet,
}: LayananHubScreenProps) {
  const countByType = (t: SecretaryLogItem['type']) =>
    secretaryLogs.filter((l) => l.type === t).length;
  const activeAgendaCount = agendaList.filter((a) => a.status === 'Mendatang').length;
  const activeAduanCount = pengaduanList.filter((p) => p.status !== 'Selesai').length;

  const layananUtamaItems: {
    route: NavRoute;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    bg: string;
    badge?: string;
  }[] = [
    {
      route: 'keluarga',
      title: 'Database Keluarga',
      subtitle: 'Kartu Keluarga, status hunian, dan anggota keluarga',
      icon: <Users className="w-5 h-5 text-white" />,
      bg: 'bg-[#117BF2]',
    },
    {
      route: 'warga',
      title: 'Data Warga',
      subtitle: 'Direktori individu warga & pencarian NIK',
      icon: <UserCheck className="w-5 h-5 text-white" />,
      bg: 'bg-[#0284C7]',
    },
    {
      route: 'kepengurusan',
      title: 'e-Ketua RT / Pengurus',
      subtitle: 'Struktur kepengurusan RT 03 & kontak WhatsApp',
      icon: <Building2 className="w-5 h-5 text-white" />,
      bg: 'bg-[#F8981D]',
    },
    {
      route: 'layanan-surat',
      title: 'Layanan Surat Pengantar',
      subtitle: 'Domisili, SKTM, Usaha, KTP/KK & cetak kop RT',
      icon: <FileText className="w-5 h-5 text-white" />,
      bg: 'bg-[#0B6B5C]',
      badge: suratPendingCount > 0 ? `${suratPendingCount} Ajuan` : undefined,
    },
    {
      route: 'iuran',
      title: 'KASPIN & Iuran Bulanan',
      subtitle: 'Tagihan iuran warga Rp 30.000/KK & pelunasan',
      icon: <Wallet className="w-5 h-5 text-white" />,
      bg: 'bg-[#0A3D7A]',
      badge: unpaidCount > 0 ? `${unpaidCount} Belum` : undefined,
    },
    {
      route: 'keuangan',
      title: 'Keuangan & Buku Kas RT',
      subtitle: 'Pemasukan, pengeluaran, & grafik kas bulanan',
      icon: <BookOpenCheck className="w-5 h-5 text-white" />,
      bg: 'bg-[#087E5E]',
    },
    {
      route: 'pilar-simpan-pinjam',
      title: 'Program 6 Pilar & Simpan Pinjam',
      subtitle: 'Kesehatan, pendidikan, ekonomi, keamanan & koperasi',
      icon: <Layers className="w-5 h-5 text-white" />,
      bg: 'bg-[#07A45C]',
    },
    {
      route: 'agenda',
      title: 'Agenda Kegiatan RT',
      subtitle: 'Kerja bakti, rapat pengurus & konfirmasi hadir',
      icon: <CalendarDays className="w-5 h-5 text-white" />,
      bg: 'bg-[#7A3CE2]',
      badge: activeAgendaCount > 0 ? `${activeAgendaCount} Aktif` : undefined,
    },
    {
      route: 'pengaduan',
      title: 'Pengaduan Warga',
      subtitle: 'Laporan kebersihan, PJU, keamanan & tindak lanjut',
      icon: <Megaphone className="w-5 h-5 text-white" />,
      bg: 'bg-[#F04444]',
      badge: activeAduanCount > 0 ? `${activeAduanCount} Aktif` : undefined,
    },
    {
      route: 'pengumuman',
      title: 'Pengumuman Resmi RT',
      subtitle: 'Buletin warga & informasi periode berjalan',
      icon: <Coins className="w-5 h-5 text-white" />,
      bg: 'bg-[#D97706]',
    },
  ];

  const eSekretarisItems: {
    route: NavRoute;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    count: number;
  }[] = [
    {
      route: 'surat-masuk',
      title: 'Surat Masuk',
      subtitle: 'Catat, unggah, dan simpan surat masuk.',
      icon: <FileInput className="w-5 h-5" />,
      count: countByType('surat-masuk'),
    },
    {
      route: 'surat-keluar',
      title: 'Surat Keluar',
      subtitle: 'Buat, beri nomor, cetak, dan simpan surat keluar.',
      icon: <FileOutput className="w-5 h-5" />,
      count: countByType('surat-keluar'),
    },
    {
      route: 'berita-acara',
      title: 'Berita Acara',
      subtitle: 'Buat dan simpan berita acara.',
      icon: <FileCheck2 className="w-5 h-5" />,
      count: countByType('berita-acara'),
    },
    {
      route: 'notulen-rapat',
      title: 'Notulen Rapat',
      subtitle: 'Catat hasil pembahasan dan keputusan rapat.',
      icon: <ClipboardList className="w-5 h-5" />,
      count: countByType('notulen-rapat'),
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0E1B2E] dark:text-[#ECF2FA]">
          Semua Layanan Portal RT 03
        </h1>
        <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-0.5">
          Direktori lengkap layanan warga, KASPIN, dan 4 modul e-Sekretaris RT 03
        </p>
      </div>

      {/* e-SEKRETARIS RT 03 (4 Modul) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1 h-5 rounded-full bg-[#08B685]" />
            <h2 className="text-sm sm:text-base font-extrabold text-[#0E1B2E] dark:text-[#ECF2FA]">
              e-SEKRETARIS RT 03
            </h2>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#E1F7F0] dark:bg-[#103831] text-[#066B52] dark:text-[#7CE0C3] text-[11px] font-bold">
            4 Modul · {secretaryLogs.length} Arsip
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {eSekretarisItems.map((item) => (
            <ComposeSurfaceCard
              key={item.route}
              onClick={() => onNavigate(item.route)}
              className="p-3.5 rounded-[18px] flex items-center justify-between gap-3 hover:border-[#08B685]/50"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-[14px] bg-[#08B685] text-white flex items-center justify-center shrink-0">
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0E1B2E] dark:text-[#ECF2FA] truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] truncate">
                    {item.subtitle}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="px-2 py-0.5 rounded-full bg-[#EEF3FA] dark:bg-[#1B2B40] text-[#0B3568] dark:text-[#9FC2F5] text-xs font-bold font-mono-tabular">
                  {item.count}
                </span>
                <ChevronRight className="w-4 h-4 text-[#7D91AB]" />
              </div>
            </ComposeSurfaceCard>
          ))}
        </div>
      </section>

      {/* Layanan Utama & Administrasi Warga */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2">
          <span className="w-1 h-5 rounded-full bg-[#F5A623]" />
          <h2 className="text-sm sm:text-base font-extrabold text-[#0E1B2E] dark:text-[#ECF2FA]">
            Layanan Warga &amp; Keuangan
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {layananUtamaItems.map((item) => (
            <ComposeSurfaceCard
              key={item.route}
              onClick={() => onNavigate(item.route)}
              className="p-3.5 rounded-[18px] flex items-center justify-between gap-3 hover:border-[#0E3F79]/40"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-11 h-11 rounded-[14px] ${item.bg} flex items-center justify-center shrink-0`}>
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0E1B2E] dark:text-[#ECF2FA] truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] truncate">
                    {item.subtitle}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {item.badge && (
                  <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] dark:bg-[#423010] text-[#92400E] dark:text-[#FCD34D] text-[10px] font-bold whitespace-nowrap">
                    {item.badge}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-[#7D91AB]" />
              </div>
            </ComposeSurfaceCard>
          ))}
        </div>
      </section>

      {/* Alat Portal */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2">
          <span className="w-1 h-5 rounded-full bg-[#0B3568] dark:bg-[#6FA9F2]" />
          <h2 className="text-sm sm:text-base font-extrabold text-[#0E1B2E] dark:text-[#ECF2FA]">
            Alat Portal &amp; Pengaturan
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <ComposeSurfaceCard
            onClick={onOpenAsistenSheet}
            className="p-3.5 rounded-[18px] flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-[12px] bg-[#0B3568] text-white flex items-center justify-center shrink-0">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">Asisten Portal RT 03</p>
                <p className="text-[11px] text-[#5B6E87] dark:text-[#9CB0C9] truncate">
                  AI + Lokal · Basis data RT
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#7D91AB] shrink-0" />
          </ComposeSurfaceCard>

          <ComposeSurfaceCard
            onClick={onOpenBlastWA}
            className="p-3.5 rounded-[18px] flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-[12px] bg-[#087E5E] text-white flex items-center justify-center shrink-0">
                <Send className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">Pusat Blast WA</p>
                <p className="text-[11px] text-[#5B6E87] dark:text-[#9CB0C9] truncate">
                  Siaran pengingat warga
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#7D91AB] shrink-0" />
          </ComposeSurfaceCard>

          <ComposeSurfaceCard
            onClick={() => onNavigate('pengaturan')}
            className="p-3.5 rounded-[18px] flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-[12px] bg-[#64748B] text-white flex items-center justify-center shrink-0">
                <Settings className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">Pengaturan Sistem</p>
                <p className="text-[11px] text-[#5B6E87] dark:text-[#9CB0C9] truncate">
                  Identitas RT &amp; tema
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#7D91AB] shrink-0" />
          </ComposeSurfaceCard>
        </div>
      </section>
    </div>
  );
}
