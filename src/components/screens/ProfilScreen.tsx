import React from 'react';
import {
  Building2,
  ChevronRight,
  Eye,
  EyeOff,
  LogOut,
  Moon,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sun,
  UserCheck,
} from 'lucide-react';
import type { AuthSession, IdentitasRT, NavRoute, UserRole } from '../../types/lokawarga';
import { ComposeSurfaceCard } from '../compose/Material3Primitives';

interface ProfilScreenProps {
  identitas: IdentitasRT;
  role: UserRole;
  session: AuthSession | null;
  onChangeRole: (role: UserRole) => void;
  globalShowNik: boolean;
  onToggleGlobalNik: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onNavigate: (route: NavRoute) => void;
  onResetData: () => void;
  onLogout: () => void;
}

const ROLES: { value: UserRole; label: string; desc: string }[] = [
  { value: 'Sekretaris', label: 'Sekretaris · Ryan Prastowo', desc: 'Akses penuh e-Sekretaris & surat' },
  { value: 'Ketua RT', label: 'Ketua RT · H. Ahmad Fauzi', desc: 'Persetujuan surat & kepengurusan' },
  { value: 'Bendahara', label: 'Bendahara · Hj. Siti Aminah', desc: 'Iuran warga & buku kas umum' },
  { value: 'Warga', label: 'Warga · Pengamat', desc: 'Akses informasi & layanan warga' },
];

function getInitials(name: string): string {
  const parts = name.replace(/^(H\.|Hj\.)\s*/i, '').trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase() || 'LW';
}

export function ProfilScreen({
  identitas,
  role,
  session,
  onChangeRole,
  globalShowNik,
  onToggleGlobalNik,
  darkMode,
  onToggleDarkMode,
  onNavigate,
  onResetData,
  onLogout,
}: ProfilScreenProps) {
  const activeName = session?.displayName || identitas.sekretaris;
  const initials = getInitials(activeName);

  return (
    <div className="space-y-4">
      {/* Header Profile Card */}
      <div className="rounded-[24px] bg-gradient-to-br from-[#07264D] via-[#0E3F79] to-[#0B6B5C] text-white p-5 shadow-md">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-full bg-[#F6B737] text-[#07264D] font-extrabold text-lg flex items-center justify-center border-2 border-white/80 shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-extrabold truncate">{activeName}</h1>
              <span className="px-2 py-0.5 rounded-full bg-[#16B97A] text-white text-[10px] font-bold inline-flex items-center gap-1 whitespace-nowrap">
                <ShieldCheck className="w-3 h-3 text-white" />
                <span>Akun Terverifikasi</span>
              </span>
            </div>
            <p className="text-xs text-[#DCEBFF] mt-0.5">
              Peran Aktif: <span className="font-bold text-[#F6B737]">{role}</span> · RT {identitas.rt} / RW {identitas.rw} {identitas.perumahan}
            </p>
            <p className="text-[11px] text-[#B8D2F2] mt-0.5 truncate">
              Kel. {identitas.kelurahan}, Kec. {identitas.kecamatan}, {identitas.kota}
            </p>
          </div>
        </div>
      </div>

      {/* Role Switcher */}
      <ComposeSurfaceCard className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-[#0B3568] dark:text-[#7FB5F7]" />
          <h2 className="text-sm font-extrabold">Pilih Peran Akses Portal</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {ROLES.map((r) => {
            const active = role === r.value;
            return (
              <button
                key={r.value}
                type="button"
                onClick={() => onChangeRole(r.value)}
                className={`p-3 rounded-[14px] border text-left transition-colors compose-pressable ${
                  active
                    ? 'bg-[#0B3568] dark:bg-[#1E56A0] border-transparent text-white'
                    : 'border-[#DCE5F2] dark:border-[#1E314A] hover:bg-[#F2F6FC] dark:hover:bg-[#162438]'
                }`}
              >
                <p className="text-xs font-bold">{r.label}</p>
                <p
                  className={`text-[11px] mt-0.5 ${
                    active ? 'text-[#DCEBFF]' : 'text-[#5B6E87] dark:text-[#9CB0C9]'
                  }`}
                >
                  {r.desc}
                </p>
              </button>
            );
          })}
        </div>
      </ComposeSurfaceCard>

      {/* Preferensi & Privasi */}
      <ComposeSurfaceCard className="divide-y divide-[#E4EBF4] dark:divide-[#1E314A] overflow-hidden">
        <div className="p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold">Privasi NIK &amp; Nomor KK</p>
            <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
              {globalShowNik ? 'NIK/KK ditampilkan penuh di tabel warga' : 'NIK/KK disamarkan secara aman'}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleGlobalNik}
            className={`min-h-[40px] px-3.5 rounded-[12px] text-xs font-bold inline-flex items-center gap-1.5 border ${
              globalShowNik
                ? 'bg-[#0B3568] text-white border-transparent'
                : 'border-[#CBD5E1] dark:border-[#243954]'
            }`}
          >
            {globalShowNik ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{globalShowNik ? 'Sembunyikan' : 'Tampilkan'}</span>
          </button>
        </div>

        <div className="p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold">Mode Tampilan</p>
            <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
              {darkMode ? 'Tema Gelap aktif' : 'Tema Terang aktif'}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="min-h-[40px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] text-xs font-bold inline-flex items-center gap-1.5"
          >
            {darkMode ? <Sun className="w-4 h-4 text-[#F6B737]" /> : <Moon className="w-4 h-4" />}
            <span>{darkMode ? 'Mode Terang' : 'Mode Gelap'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('kepengurusan')}
          className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F4F8FD] dark:hover:bg-[#152336]"
        >
          <div className="flex items-center gap-3">
            <Building2 className="w-5 h-5 text-[#0B3568] dark:text-[#7FB5F7]" />
            <div>
              <p className="text-sm font-bold">Struktur Kepengurusan RT 03</p>
              <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
                Ketua: {identitas.ketuaRT} · Bendahara: {identitas.bendahara}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#7A8EA8]" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('pengaturan')}
          className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F4F8FD] dark:hover:bg-[#152336]"
        >
          <div className="flex items-center gap-3">
            <Settings className="w-5 h-5 text-[#0B3568] dark:text-[#7FB5F7]" />
            <div>
              <p className="text-sm font-bold">Pengaturan Sistem Portal</p>
              <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
                Identitas wilayah, domain {identitas.domain}, iuran standar
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#7A8EA8]" />
        </button>

        <div className="p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold">Reset Data Lokal</p>
            <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
              Kembalikan seluruh data ke kondisi bawaan RT 03 / RW 05
            </p>
          </div>
          <button
            type="button"
            onClick={onResetData}
            className="min-h-[40px] px-3.5 rounded-[12px] border border-[#FECACA] dark:border-[#5C2429] text-[#B91C1C] dark:text-[#FCA5A5] text-xs font-bold inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>

        <div className="p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold">Keluar / Ganti Akun</p>
            <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
              Kembali ke halaman Login Portal LOKAWARGA
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="min-h-[40px] px-3.5 rounded-[12px] bg-[#0B3568] dark:bg-[#1E56A0] text-white text-xs font-bold inline-flex items-center gap-1.5 compose-pressable"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </ComposeSurfaceCard>
    </div>
  );
}
