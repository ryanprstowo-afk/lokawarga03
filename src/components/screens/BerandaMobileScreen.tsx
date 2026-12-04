import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Calendar,
  ChevronRight,
  Clock,
  Contact,
  FileText,
  Home,
  LayoutGrid,
  MapPin,
  Megaphone,
  MessageSquare,
  Send,
  ShieldCheck,
  Star,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type {
  AgendaKerja,
  AuthSession,
  GaleriSlide,
  IdentitasRT,
  Keluarga,
  NavRoute,
  PembayaranIuran,
  PengaduanWarga,
  PengumumanRT,
  SecretaryLogItem,
  TransaksiKas,
  UserRole,
} from '../../types/lokawarga';
import {
  BannerGotongRoyongArt,
  KerjaBaktiThumbnailSvg,
  LokawargaBrandMark,
} from '../compose/LokawargaArtwork';
import { ComposeSurfaceCard } from '../compose/Material3Primitives';
import { formatRupiah } from '../../utils/formatters';

interface BerandaMobileScreenProps {
  identitas: IdentitasRT;
  role: UserRole;
  session?: AuthSession | null;
  darkMode: boolean;
  keluargaList: Keluarga[];
  iuranList: PembayaranIuran[];
  transaksiList: TransaksiKas[];
  secretaryLogs: SecretaryLogItem[];
  agendaList: AgendaKerja[];
  pengumumanList: PengumumanRT[];
  pengaduanList: PengaduanWarga[];
  galeriSlides: GaleriSlide[];
  onNavigate: (route: NavRoute) => void;
  onOpenNotifications: () => void;
  onOpenProfileSheet: () => void;
  onOpenBlastWA: () => void;
  onOpenAsistenSheet: () => void;
  onToggleHadir: (agendaId: string) => void;
}

function getIndonesianGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) return 'Selamat pagi,';
  if (hour >= 11 && hour < 15) return 'Selamat siang,';
  if (hour >= 15 && hour < 18) return 'Selamat sore,';
  return 'Selamat malam,';
}

function getActiveResidentSubtitle(
  role: UserRole,
  identitas: IdentitasRT,
  session?: AuthSession | null
): string {
  if (session?.displayName) {
    return `${session.displayName} • ${
      session.userType === 'warga' ? 'Warga Terverifikasi' : `${role} Terverifikasi`
    }`;
  }
  switch (role) {
    case 'Ketua RT':
      return `Bapak ${identitas.ketuaRT.replace(/^H\.\s*/, '')} • Warga Terverifikasi`;
    case 'Bendahara':
      return `Ibu ${identitas.bendahara} • Warga Terverifikasi`;
    case 'Sekretaris':
      return `${identitas.sekretaris} • Warga Terverifikasi`;
    default:
      return `Warga RT ${identitas.rt} • Warga Terverifikasi`;
  }
}

export function BerandaMobileScreen({
  identitas,
  role,
  session,
  keluargaList,
  iuranList,
  transaksiList,
  secretaryLogs,
  agendaList,
  pengumumanList,
  pengaduanList,
  galeriSlides,
  onNavigate,
  onOpenNotifications,
  onOpenProfileSheet,
  onOpenBlastWA,
  onOpenAsistenSheet,
  onToggleHadir,
}: BerandaMobileScreenProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [showIuranToast, setShowIuranToast] = useState(true);

  useEffect(() => {
    if (galeriSlides.length <= 1) return;
    const t = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % galeriSlides.length);
    }, 5000);
    return () => window.clearInterval(t);
  }, [galeriSlides.length]);

  const totalKK = keluargaList.length;
  const totalJiwa = keluargaList.reduce((sum, kk) => sum + kk.anggota.length, 0);
  const totalMasuk = transaksiList
    .filter((t) => t.jenis === 'Pemasukan')
    .reduce((sum, t) => sum + t.nominal, 0);
  const totalKeluar = transaksiList
    .filter((t) => t.jenis === 'Pengeluaran')
    .reduce((sum, t) => sum + t.nominal, 0);
  const saldoKas = identitas.saldoAwalTahun + totalMasuk - totalKeluar;

  const iuranNovPaid = iuranList.filter((p) => p.bulan === '11' && p.tahun === 2026);
  const unpaidKK = keluargaList.filter(
    (kk) => !iuranNovPaid.some((p) => p.keluargaId === kk.id)
  );
  const notifCount = unpaidKK.length + pengumumanList.length;

  const agendaTerdekat = agendaList.find((a) => a.status === 'Mendatang') ?? agendaList[0];
  const currentSlide = galeriSlides[slideIdx] ?? galeriSlides[0];
  const greeting = getIndonesianGreeting();
  const residentSubline = getActiveResidentSubtitle(role, identitas, session);

  const layananUtama: {
    label: string;
    route: NavRoute;
    icon: React.ReactNode;
    bg: string;
  }[] = [
    {
      label: 'Data Warga',
      route: 'keluarga',
      icon: <Users className="w-6 h-6 text-white" />,
      bg: 'bg-[#117BF2]',
    },
    {
      label: 'e-Sekretaris',
      route: 'surat-masuk',
      icon: <FileText className="w-6 h-6 text-white" />,
      bg: 'bg-[#05B685]',
    },
    {
      label: 'e-Ketua RT',
      route: 'kepengurusan',
      icon: <Contact className="w-6 h-6 text-white" />,
      bg: 'bg-[#F8981D]',
    },
    {
      label: 'KASPIN',
      route: 'iuran',
      icon: <Wallet className="w-6 h-6 text-white" />,
      bg: 'bg-[#072B59]',
    },
    {
      label: 'Program 6 Pilar',
      route: 'pilar-simpan-pinjam',
      icon: (
        <span className="w-7 h-7 rounded-full border-2 border-white/90 flex items-center justify-center">
          <Star className="w-4 h-4 text-white fill-white" />
        </span>
      ),
      bg: 'bg-[#07A45C]',
    },
    {
      label: 'Agenda RT',
      route: 'agenda',
      icon: <Calendar className="w-6 h-6 text-white" />,
      bg: 'bg-[#7A3CE2]',
    },
    {
      label: 'Pengaduan',
      route: 'pengaduan',
      icon: <Megaphone className="w-6 h-6 text-white" />,
      bg: 'bg-[#F04444]',
    },
    {
      label: 'Lainnya',
      route: 'layanan',
      icon: <LayoutGrid className="w-6 h-6 text-white" />,
      bg: 'bg-[#7D97B8]',
    },
  ];

  return (
    <div className="space-y-5">
      {/* HERO SECTION: Deep Royal Navy Header + Overlapping Verification Bar */}
      <div className="relative -mx-3.5 sm:mx-0 overflow-visible">
        <div className="relative overflow-hidden sm:rounded-[28px] bg-gradient-to-br from-[#062348] via-[#0B3568] to-[#0D3C75] text-white px-4 pt-4 pb-12 sm:px-7 sm:pt-6 sm:pb-14 shadow-lg">
          {/* Architectural Mosque / Neighborhood Silhouette Backdrop */}
          <svg
            viewBox="0 0 400 180"
            className="absolute right-0 bottom-0 w-60 sm:w-80 opacity-20 pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M235 180V116L255 102V84L268 62L281 84V102L302 116V180H235ZM172 180V132L200 112L228 132V180H172ZM312 180V120L346 96L380 120V180H312ZM355 96V64L365 44L375 64V96H355Z"
              fill="#7FB5F7"
            />
          </svg>
          {/* Curved Gold Horizon Accent */}
          <svg
            viewBox="0 0 320 42"
            className="absolute bottom-1 right-0 w-56 sm:w-72 pointer-events-none opacity-85"
            aria-hidden="true"
          >
            <path
              d="M16 32C110 8 225 6 320 14"
              stroke="#F6B737"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
          </svg>

          {/* Brand Row: LOKAWARGA + Notification + Gold Avatar */}
          <div className="relative z-10 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <LokawargaBrandMark className="w-10 h-9 sm:w-11 sm:h-10 shrink-0" />
              <div className="min-w-0">
                <p className="text-lg sm:text-xl font-extrabold tracking-tight leading-none">
                  <span className="text-white">LOKA</span>
                  <span className="text-[#F6B737]">WARGA</span>
                </p>
                <p className="text-[11px] text-[#C6DCF7] mt-1 truncate">
                  RT {identitas.rt} • RW {identitas.rw} • {identitas.perumahan}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenNotifications}
                aria-label="Notifikasi RT 03"
                className="relative w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors compose-pressable"
              >
                <Bell className="w-5 h-5 text-white fill-white/15" />
                {notifCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold font-mono-tabular flex items-center justify-center border border-[#07264D]">
                    {notifCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenProfileSheet}
                aria-label="Profil Pengguna"
                className="w-11 h-11 rounded-full bg-[#F6B737] text-[#07264D] flex items-center justify-center border-2 border-white shadow-sm compose-pressable"
              >
                <User className="w-5 h-5 fill-[#07264D]" />
              </button>
            </div>
          </div>

          {/* Greeting Row with Moon/Stars Icon & Verified Citizen Subline */}
          <div className="relative z-10 mt-4 sm:mt-5 flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 36 36" className="w-9 h-9" aria-hidden="true">
                <path
                  d="M23.5 23.2C18.5 23.2 14.5 19.2 14.5 14.2C14.5 11.4 15.8 8.9 17.8 7.3C12.3 7.7 8 12.3 8 17.9C8 23.8 12.8 28.6 18.7 28.6C22.6 28.6 26.1 26.5 27.9 23.3C26.6 23.2 25.1 23.2 23.5 23.2Z"
                  fill="#F6B737"
                />
                <circle cx="25" cy="11" r="1.4" fill="#F6B737" />
                <circle cx="29" cy="16" r="1.1" fill="#F6B737" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm text-[#DCEBFF] leading-snug">
                {greeting}
              </p>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-tight">
                Warga RT {identitas.rt} <span aria-hidden="true">👋</span>
              </h1>
              <p className="text-[11px] sm:text-xs text-[#B6D2F5] mt-0.5 truncate">
                {residentSubline}
              </p>
            </div>
          </div>
        </div>

        {/* Overlapping RT 03 • RW 05 Glassmorphic Identity Card */}
        <div className="relative z-20 -mt-7 mx-3.5 sm:mx-6">
          <button
            type="button"
            onClick={() => onNavigate('kepengurusan')}
            className="w-full text-left rounded-[20px] bg-[#0B2E59] dark:bg-[#0D294D] border border-white/20 shadow-lg px-3 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-2.5 text-white compose-pressable"
          >
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-10 h-10 rounded-[12px] bg-white text-[#07264D] flex items-center justify-center shrink-0 shadow-xs">
                <Home className="w-5 h-5 fill-[#07264D]" />
              </div>
              <div className="h-8 w-px bg-white/20 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-extrabold tracking-tight truncate">
                  RT {identitas.rt} • RW {identitas.rw}
                </p>
                <p className="text-[11px] text-[#C6DCF7] truncate">
                  Kel. {identitas.kelurahan}, Kec. {identitas.kecamatan}, {identitas.kota}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="px-2.5 sm:px-3 py-1.5 rounded-full bg-[#16B97A] text-white text-[10px] sm:text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shadow-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-white shrink-0" />
                <span>Akun Terverifikasi</span>
              </span>
              <ChevronRight className="w-4 h-4 text-white/80 shrink-0" />
            </div>
          </button>
        </div>
      </div>

      {/* BANNER CAROUSEL: Slide 1 "Pelayanan Warga Lebih Mudah" + e-RT 03 ONLINE */}
      <section className="space-y-2.5">
        <div className="relative rounded-[22px] overflow-hidden shadow-md border border-[#DCE5F2] dark:border-[#1E314A] bg-white dark:bg-[#101B2B]">
          {slideIdx === 0 ? (
            <button
              type="button"
              onClick={() => onNavigate('layanan-surat')}
              className="relative w-full text-left min-h-[154px] sm:min-h-[188px] bg-gradient-to-br from-[#072B5E] via-[#0F578F] to-[#1DB88E] text-white p-4 sm:p-7 flex items-center justify-between gap-3 overflow-hidden"
            >
              {/* Soft Translucent Circle Motifs */}
              <div className="absolute -right-8 -top-10 w-44 h-44 rounded-full bg-white/10 pointer-events-none" />
              <div className="absolute right-20 -bottom-16 w-48 h-48 rounded-full bg-[#2EE5A8]/20 pointer-events-none" />

              <div className="relative z-10 min-w-0 flex-1 space-y-1.5 sm:space-y-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F6B737] text-[#07264D] text-[10px] sm:text-xs font-extrabold tracking-wide">
                  {currentSlide.kategori}
                </span>
                <h2 className="text-lg sm:text-2xl font-extrabold leading-tight max-w-md text-balance">
                  {currentSlide.judul}
                </h2>
                <p className="text-[11px] sm:text-sm text-[#E2F3FA] leading-snug max-w-md">
                  {currentSlide.subjudul}
                </p>
              </div>

              <div className="relative z-10 shrink-0 w-24 h-20 sm:w-32 sm:h-24 rounded-[18px] border-2 border-white/75 bg-[#082D5C]/80 backdrop-blur-xs flex flex-col items-center justify-center text-center shadow-inner">
                <span className="text-xs sm:text-sm font-extrabold tracking-tight text-white">
                  e-RT {identitas.rt}
                </span>
                <span className="text-[11px] sm:text-xs font-bold tracking-wider text-[#DCEBFF]">
                  ONLINE
                </span>
              </div>
            </button>
          ) : slideIdx === 1 ? (
            <div className="relative h-40 sm:h-48 w-full">
              <BannerGotongRoyongArt />
              <div className="absolute inset-0 flex flex-col justify-center px-5 sm:px-8 max-w-[64%] sm:max-w-[55%] pointer-events-none">
                <h2 className="font-display text-xl sm:text-3xl font-extrabold leading-[1.1] text-[#082E5C] drop-shadow-[0_1px_1px_rgba(255,255,255,0.85)]">
                  Bersama Membangun Lingkungan
                </h2>
              </div>
            </div>
          ) : (
            <div
              className={`relative min-h-[154px] sm:min-h-[188px] w-full bg-gradient-to-r ${currentSlide.accentGradient} text-white p-5 sm:p-8 flex flex-col justify-center`}
            >
              <span className="inline-block w-fit px-3 py-0.5 rounded-full bg-[#F6B737] text-[#07264D] text-[10px] font-extrabold tracking-wider mb-2">
                {currentSlide.kategori}
              </span>
              <h2 className="font-display text-xl sm:text-3xl font-bold leading-tight max-w-xl">
                {currentSlide.judul}
              </h2>
              <p className="text-xs sm:text-sm text-[#D8EDE9] mt-1 max-w-xl">
                {currentSlide.subjudul}
              </p>
            </div>
          )}
        </div>

        {/* Carousel Dots Indicator (elongated pill for active slide) */}
        <div className="flex items-center justify-center gap-1.5">
          {galeriSlides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setSlideIdx(idx)}
              className={`h-1.5 rounded-full transition-all ${
                idx === slideIdx
                  ? 'w-6 bg-[#0B3568] dark:bg-[#6FA9F2]'
                  : 'w-1.5 bg-[#CBD5E1] dark:bg-[#2A3B52]'
              }`}
            />
          ))}
        </div>
      </section>

      {/* LAYANAN UTAMA: 8 Clean App Icon Tiles matching mobile reference */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1 h-4 rounded-full bg-[#F5A623]" />
            <h2 className="text-base sm:text-lg font-extrabold text-[#0E1B2E] dark:text-[#ECF2FA]">
              Layanan Utama
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('layanan')}
            className="min-h-[36px] text-xs sm:text-sm font-bold text-[#0E3F79] dark:text-[#6FA9F2] inline-flex items-center gap-0.5 hover:underline"
          >
            <span>Lihat Semua</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 lg:grid-cols-8 gap-y-4 gap-x-2 sm:gap-x-4 pt-0.5">
          {layananUtama.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigate(item.route)}
              className="min-h-[82px] flex flex-col items-center justify-start gap-2 text-center compose-pressable group"
            >
              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-[16px] ${item.bg} flex items-center justify-center shadow-sm group-hover:scale-[1.03] transition-transform`}
              >
                {item.icon}
              </div>
              <span className="text-[11px] sm:text-xs font-semibold text-[#1E293B] dark:text-[#DCEBFF] leading-tight line-clamp-2 px-0.5">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* INFORMASI & KEGIATAN + RINGKASAN PORTAL */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1 h-4 rounded-full bg-[#F5A623]" />
            <h2 className="text-base sm:text-lg font-extrabold text-[#0E1B2E] dark:text-[#ECF2FA]">
              Informasi &amp; Kegiatan
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('agenda')}
            className="min-h-[36px] text-xs sm:text-sm font-bold text-[#0E3F79] dark:text-[#6FA9F2] inline-flex items-center gap-0.5 hover:underline"
          >
            <span>Lihat Semua</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {agendaTerdekat && (
            <ComposeSurfaceCard className="p-3 sm:p-4 rounded-[20px] border border-[#E2E8F0] dark:border-[#1E314A] bg-white dark:bg-[#101B2B] shadow-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-20 h-16 sm:w-24 sm:h-[74px] rounded-[14px] overflow-hidden shrink-0">
                  <KerjaBaktiThumbnailSvg />
                </div>
                <div className="min-w-0 space-y-1">
                  <h3 className="text-sm sm:text-base font-extrabold text-[#0E1B2E] dark:text-[#ECF2FA] truncate">
                    {agendaTerdekat.judul}
                  </h3>
                  <p className="text-xs text-[#475569] dark:text-[#9CB0C9] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
                    <span className="truncate">{agendaTerdekat.waktu}</span>
                  </p>
                  <p className="text-xs text-[#475569] dark:text-[#9CB0C9] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#C2410C] shrink-0" />
                    <span className="truncate">{agendaTerdekat.lokasi}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleHadir(agendaTerdekat.id)}
                className="px-2.5 py-1.5 rounded-full bg-[#FEF3C7] dark:bg-[#493614] border border-[#FCD34D]/60 text-[#92400E] dark:text-[#FCD34D] text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 compose-pressable"
              >
                <Clock className="w-3 h-3" />
                <span>{agendaTerdekat.konfirmasiHadir ? 'Akan datang' : 'Ikut'}</span>
              </button>
            </ComposeSurfaceCard>
          )}

          {/* Ringkasan Cepat Portal & Asisten + Blast WA */}
          <ComposeSurfaceCard className="p-3.5 rounded-[20px] border border-[#E2E8F0] dark:border-[#1E314A] bg-white dark:bg-[#101B2B] flex flex-col justify-between gap-3">
            <div className="grid grid-cols-4 gap-2 text-center">
              <button
                type="button"
                onClick={() => onNavigate('keluarga')}
                className="rounded-[12px] bg-[#F2F6FC] dark:bg-[#162438] p-2 compose-pressable"
              >
                <p className="font-mono-tabular text-sm font-extrabold text-[#0B3568] dark:text-[#7FB5F7]">
                  {totalKK} KK
                </p>
                <p className="text-[10px] text-[#5B6E87] dark:text-[#9CB0C9]">{totalJiwa} Jiwa</p>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('keuangan')}
                className="rounded-[12px] bg-[#EEF8F5] dark:bg-[#122B27] p-2 compose-pressable"
              >
                <p className="font-mono-tabular text-xs font-extrabold text-[#086B58] dark:text-[#7BD3C7] truncate">
                  {formatRupiah(saldoKas)}
                </p>
                <p className="text-[10px] text-[#5B6E87] dark:text-[#9CB0C9]">Saldo Kas</p>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('surat-masuk')}
                className="rounded-[12px] bg-[#F4F1FC] dark:bg-[#231D38] p-2 compose-pressable"
              >
                <p className="font-mono-tabular text-sm font-extrabold text-[#5B21B6] dark:text-[#C4B5FD]">
                  {secretaryLogs.length}
                </p>
                <p className="text-[10px] text-[#5B6E87] dark:text-[#9CB0C9]">e-Sekretaris</p>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('pengaduan')}
                className="rounded-[12px] bg-[#FEF2F2] dark:bg-[#331B1E] p-2 compose-pressable"
              >
                <p className="font-mono-tabular text-sm font-extrabold text-[#B91C1C] dark:text-[#FCA5A5]">
                  {pengaduanList.length}
                </p>
                <p className="text-[10px] text-[#5B6E87] dark:text-[#9CB0C9]">Pengaduan</p>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenAsistenSheet}
                className="flex-1 min-h-[42px] px-3 rounded-[12px] bg-[#0B3568] dark:bg-[#1E56A0] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 compose-pressable"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Asisten Portal RT 03</span>
              </button>
              <button
                type="button"
                onClick={onOpenBlastWA}
                className="min-h-[42px] px-3.5 rounded-[12px] bg-[#087E5E] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 compose-pressable"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Blast WA</span>
              </button>
            </div>
          </ComposeSurfaceCard>
        </div>
      </section>

      {/* Pengingat Iuran Ringkas */}
      {showIuranToast && unpaidKK.length > 0 && (
        <div className="rounded-[18px] bg-[#FFFBEB] dark:bg-[#2E220D] border border-[#FCD34D] dark:border-[#6B4B14] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertCircle className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#78350F] dark:text-[#FDE68A]">
                Pengingat Iuran November 2026 · {unpaidKK.length} KK Belum Lunas
              </p>
              <p className="text-[11px] text-[#92400E] dark:text-[#FCD34D] truncate">
                {unpaidKK[0].kepalaKeluarga} ({formatRupiah(identitas.iuranBulananStandar)})
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('iuran')}
              className="min-h-[36px] px-3 py-1.5 rounded-[10px] bg-[#0B3568] text-white text-[11px] font-bold"
            >
              Bayar
            </button>
            <button
              type="button"
              onClick={() => setShowIuranToast(false)}
              aria-label="Tutup pengingat"
              className="p-1.5 text-[#92400E] dark:text-[#FCD34D]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
