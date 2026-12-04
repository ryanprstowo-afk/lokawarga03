import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Plus,
  ChevronRight,
  Eye,
  EyeOff,
  Phone,
  UserPlus,
  Home,
  X,
} from 'lucide-react';
import type {
  AnggotaKeluarga,
  KategoriSosial,
  Keluarga,
  StatusHunian,
} from '../../types/lokawarga';
import {
  ComposeFilterChipRow,
  ComposeModalBottomSheet,
  ComposeSegmentedRow,
  ComposeSurfaceCard,
} from '../compose/Material3Primitives';
import { maskNumber } from '../../utils/formatters';

interface WargaScreenProps {
  mode: 'keluarga' | 'warga';
  onChangeMode: (m: 'keluarga' | 'warga') => void;
  globalShowNik: boolean;
  externalOpenAddSignal?: number;
  keluargaList: Keluarga[];
  onAddKeluarga: (keluarga: Keluarga) => void;
  onAddAnggota: (keluargaId: string, anggota: AnggotaKeluarga) => void;
  onSendWhatsApp: (phone: string, nama: string, text: string) => void;
}

type BlokFilter = 'Semua' | 'Blok A' | 'Blok B' | 'Blok C' | 'Tetap' | 'Kontrak';

export function WargaScreen({
  mode,
  onChangeMode,
  globalShowNik,
  externalOpenAddSignal = 0,
  keluargaList,
  onAddKeluarga,
  onAddAnggota,
  onSendWhatsApp,
}: WargaScreenProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<BlokFilter>('Semua');
  const [selectedKK, setSelectedKK] = useState<Keluarga | null>(null);
  const [localReveal, setLocalReveal] = useState(false);

  const [openAddKK, setOpenAddKK] = useState(false);
  const [openAddMember, setOpenAddMember] = useState(false);

  useEffect(() => {
    if (externalOpenAddSignal > 0) {
      setOpenAddKK(true);
    }
  }, [externalOpenAddSignal]);

  const revealIdentity = globalShowNik || localReveal;

  // Add KK Form State
  const [formKepala, setFormKepala] = useState('');
  const [formNoKK, setFormNoKK] = useState('');
  const [formNikKepala, setFormNikKepala] = useState('');
  const [formBlok, setFormBlok] = useState<'Blok A' | 'Blok B' | 'Blok C'>('Blok A');
  const [formNoRumah, setFormNoRumah] = useState('');
  const [formHunian, setFormHunian] = useState<StatusHunian>('Tetap');
  const [formKategori, setFormKategori] = useState<KategoriSosial>('Mandiri');
  const [formTelp, setFormTelp] = useState('');
  const [formUsia, setFormUsia] = useState('35');
  const [formPekerjaan, setFormPekerjaan] = useState('');

  // Add Member Form State
  const [memNama, setMemNama] = useState('');
  const [memNik, setMemNik] = useState('');
  const [memHubungan, setMemHubungan] = useState<AnggotaKeluarga['hubungan']>('Anak');
  const [memJK, setMemJK] = useState<'L' | 'P'>('L');
  const [memUsia, setMemUsia] = useState('18');
  const [memPekerjaan, setMemPekerjaan] = useState('');
  const [memPendidikan, setMemPendidikan] = useState('SMA');

  const filteredKK = useMemo(() => {
    const q = query.trim().toLowerCase();
    return keluargaList.filter((kk) => {
      if (filter === 'Blok A' || filter === 'Blok B' || filter === 'Blok C') {
        if (kk.blok !== filter) return false;
      } else if (filter === 'Tetap' || filter === 'Kontrak') {
        if (kk.statusHunian !== filter) return false;
      }
      if (!q) return true;
      const inMembers = kk.anggota.some(
        (a) => a.nama.toLowerCase().includes(q) || a.nik.includes(q)
      );
      return (
        kk.kepalaKeluarga.toLowerCase().includes(q) ||
        kk.noRumah.toLowerCase().includes(q) ||
        kk.noKK.includes(q) ||
        inMembers
      );
    });
  }, [keluargaList, query, filter]);

  const flatWarga = useMemo(() => {
    return filteredKK.flatMap((kk) =>
      kk.anggota.map((ag) => ({
        ...ag,
        kk,
      }))
    );
  }, [filteredKK]);

  const activeKK = useMemo(() => {
    if (!selectedKK) return null;
    return keluargaList.find((k) => k.id === selectedKK.id) ?? selectedKK;
  }, [keluargaList, selectedKK]);

  const totalJiwa = keluargaList.reduce((acc, kk) => acc + kk.anggota.length, 0);
  const totalTetap = keluargaList.filter((kk) => kk.statusHunian === 'Tetap').length;

  function handleSaveNewKK(e: React.FormEvent) {
    e.preventDefault();
    if (!formKepala.trim() || !formNoRumah.trim()) return;
    const newId = `kk-${Date.now()}`;
    const newKK: Keluarga = {
      id: newId,
      noKK: formNoKK.trim() || '3274030000000000',
      kepalaKeluarga: formKepala.trim(),
      blok: formBlok,
      noRumah: formNoRumah.trim().toUpperCase(),
      statusHunian: formHunian,
      kategoriSosial: formKategori,
      telepon: formTelp.trim() || '081200000000',
      anggota: [
        {
          id: `w-${Date.now()}`,
          nama: formKepala.trim(),
          nik: formNikKepala.trim() || '3274030000000001',
          hubungan: 'Kepala Keluarga',
          jenisKelamin: 'L',
          usia: Number(formUsia) || 35,
          pekerjaan: formPekerjaan.trim() || 'Wiraswasta',
          pendidikan: 'SMA',
        },
      ],
    };
    onAddKeluarga(newKK);
    setFormKepala('');
    setFormNoKK('');
    setFormNikKepala('');
    setFormNoRumah('');
    setFormTelp('');
    setFormPekerjaan('');
    setOpenAddKK(false);
  }

  function handleSaveMember(e: React.FormEvent) {
    e.preventDefault();
    if (!activeKK || !memNama.trim()) return;
    const anggota: AnggotaKeluarga = {
      id: `w-${Date.now()}`,
      nama: memNama.trim(),
      nik: memNik.trim() || '3274030000000009',
      hubungan: memHubungan,
      jenisKelamin: memJK,
      usia: Number(memUsia) || 18,
      pekerjaan: memPekerjaan.trim() || 'Pelajar / Mahasiswa',
      pendidikan: memPendidikan,
    };
    onAddAnggota(activeKK.id, anggota);
    setMemNama('');
    setMemNik('');
    setMemPekerjaan('');
    setOpenAddMember(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0E1B2E] dark:text-[#ECF2FA]">
            {mode === 'keluarga' ? 'Database Keluarga' : 'Data Warga RT 03'}
          </h1>
          <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-0.5 font-mono-tabular">
            {keluargaList.length} Kartu Keluarga · {totalJiwa} Jiwa · {totalTetap} KK Tetap
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ComposeSegmentedRow
            options={[
              { value: 'keluarga', label: 'Database Keluarga' },
              { value: 'warga', label: 'Data Warga' },
            ]}
            value={mode}
            onChange={onChangeMode}
          />

          <button
            type="button"
            onClick={() => setOpenAddKK(true)}
            className="hidden md:inline-flex items-center gap-2 px-4 py-2.5 rounded-[14px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] text-sm font-semibold compose-pressable whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Input KK & Warga</span>
          </button>
        </div>
      </div>

      {/* Material 3 SearchBar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#5A726E] dark:text-[#9CB0C9] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama kepala keluarga, anggota, NIK, blok/no. rumah, atau KK..."
          className="w-full min-h-[48px] pl-11 pr-10 rounded-full bg-white dark:bg-[#101B2B] border border-[#CBD5E1] dark:border-[#243954] text-sm text-[#0E1B2E] dark:text-[#ECF2FA] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#0B3568] dark:focus:ring-[#6FA9F2]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Hapus pencarian"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-[#5A726E] hover:bg-[#EEF3FA] dark:hover:bg-[#19283E]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <ComposeFilterChipRow
        options={[
          { value: 'Semua', label: `Semua (${keluargaList.length} KK)` },
          { value: 'Blok A', label: 'Blok A' },
          { value: 'Blok B', label: 'Blok B' },
          { value: 'Blok C', label: 'Blok C' },
          { value: 'Tetap', label: 'Tetap' },
          { value: 'Kontrak', label: 'Kontrak' },
        ]}
        value={filter}
        onChange={setFilter}
      />

      {mode === 'keluarga' ? (
        <ComposeSurfaceCard className="divide-y divide-[#E4EBF4] dark:divide-[#1E314A] overflow-hidden">
          {filteredKK.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <p className="text-sm font-semibold">Data keluarga tidak ditemukan</p>
            </div>
          ) : (
            filteredKK.map((kk) => {
              const initials = kk.kepalaKeluarga
                .replace(/^(H\.|Hj\.|Bpk\.|Bapak|Ibu)\s+/i, '')
                .slice(0, 2)
                .toUpperCase();

              return (
                <button
                  key={kk.id}
                  type="button"
                  onClick={() => {
                    setLocalReveal(false);
                    setSelectedKK(kk);
                  }}
                  className="w-full px-4 py-3.5 min-h-[68px] flex items-center justify-between gap-3 text-left hover:bg-[#F4F8FD] dark:hover:bg-[#152336] transition-colors compose-pressable"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-[#D8E7FA] dark:bg-[#144B8E] text-[#062145] dark:text-[#D8E7FA] font-bold text-sm flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0E1B2E] dark:text-[#ECF2FA] truncate">
                        {kk.kepalaKeluarga}
                      </p>
                      <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-0.5 truncate font-mono-tabular">
                        No. KK {revealIdentity ? kk.noKK : maskNumber(kk.noKK)} · Rumah {kk.noRumah} · {kk.anggota.length} Jiwa · {kk.statusHunian}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#64748B] shrink-0" />
                </button>
              );
            })
          )}
        </ComposeSurfaceCard>
      ) : (
        <ComposeSurfaceCard className="divide-y divide-[#E4EBF4] dark:divide-[#1E314A] overflow-hidden">
          {flatWarga.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setSelectedKK(w.kk)}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F4F8FD] dark:hover:bg-[#152336] transition-colors compose-pressable"
            >
              <div className="min-w-0 space-y-0.5">
                <p className="text-sm font-bold text-[#0E1B2E] dark:text-[#ECF2FA] truncate">
                  {w.nama} <span className="font-normal text-xs text-[#5B6E87] dark:text-[#9CB0C9]">({w.hubungan})</span>
                </p>
                <p className="font-mono-tabular text-xs text-[#5B6E87] dark:text-[#9CB0C9] truncate">
                  NIK: {revealIdentity ? w.nik : maskNumber(w.nik)} · Rumah {w.kk.noRumah} · {w.usia} thn · {w.pekerjaan}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
            </button>
          ))}
        </ComposeSurfaceCard>
      )}

      {/* Mobile Floating Action Button (FAB) */}
      <button
        type="button"
        onClick={() => setOpenAddKK(true)}
        className="md:hidden fixed bottom-20 right-4 z-30 h-14 px-4 rounded-[16px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] shadow-lg flex items-center gap-2 font-semibold text-sm compose-pressable"
      >
        <Plus className="w-5 h-5" />
        <span>Input KK</span>
      </button>

      {/* Detail Keluarga ModalBottomSheet */}
      <ComposeModalBottomSheet
        open={Boolean(activeKK)}
        onClose={() => setSelectedKK(null)}
        title={activeKK?.kepalaKeluarga ?? ''}
        subtitle={
          activeKK
            ? `${activeKK.blok} · No. ${activeKK.noRumah} · Hunian ${activeKK.statusHunian}`
            : ''
        }
        footer={
          activeKK && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  onSendWhatsApp(
                    activeKK.telepon,
                    activeKK.kepalaKeluarga,
                    `Assalamu'alaikum Bapak/Ibu ${activeKK.kepalaKeluarga} (${activeKK.noRumah}), informasi dari Pengurus RT 03 / RW 05 Harapan Mulya.`
                  )
                }
                className="min-h-[44px] px-4 py-2 rounded-[12px] border border-[#C6D3CE] dark:border-[#2C423E] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#EEF3FA] dark:hover:bg-[#19283E]"
              >
                <Phone className="w-4 h-4" />
                <span>Hubungi WA</span>
              </button>

              <button
                type="button"
                onClick={() => setOpenAddMember(true)}
                className="min-h-[44px] px-4 py-2 rounded-[12px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] text-sm font-semibold inline-flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>Tambah Anggota</span>
              </button>
            </div>
          )
        }
      >
        {activeKK && (
          <div className="space-y-4">
            <div className="rounded-[18px] bg-[#EEF3FA] dark:bg-[#0D1624] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#5B6E87] dark:text-[#9CB0C9]">
                  Nomor Kartu Keluarga
                </span>
                <button
                  type="button"
                  onClick={() => setLocalReveal((v) => !v)}
                  className="text-xs font-semibold text-[#0B3568] dark:text-[#6FA9F2] inline-flex items-center gap-1"
                >
                  {revealIdentity ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{revealIdentity ? 'Sembunyikan NIK/KK' : 'Tampilkan Penuh'}</span>
                </button>
              </div>
              <p className="font-mono-tabular text-sm font-bold">
                {revealIdentity ? activeKK.noKK : maskNumber(activeKK.noKK)}
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#DCE5F2] dark:border-[#1E314A] text-xs">
                <div>
                  <span className="text-[#5B6E87] dark:text-[#9CB0C9]">Nomor WhatsApp</span>
                  <p className="font-mono-tabular font-semibold mt-0.5">{activeKK.telepon}</p>
                </div>
                <div>
                  <span className="text-[#5B6E87] dark:text-[#9CB0C9]">Kategori Sosial</span>
                  <p className="font-semibold mt-0.5">{activeKK.kategoriSosial}</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold text-[#5B6E87] dark:text-[#9CB0C9]">
                Anggota Keluarga ({activeKK.anggota.length} Jiwa)
              </h3>
              <div className="divide-y divide-[#E4EBF4] dark:divide-[#1E314A] rounded-[18px] border border-[#DCE5F2] dark:border-[#1E314A]">
                {activeKK.anggota.map((ag) => (
                  <div key={ag.id} className="p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold">{ag.nama}</p>
                      <span className="text-xs font-medium text-[#5B6E87] dark:text-[#9CB0C9]">
                        {ag.hubungan}
                      </span>
                    </div>
                    <p className="font-mono-tabular text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
                      NIK: {revealIdentity ? ag.nik : maskNumber(ag.nik)}
                    </p>
                    <p className="text-xs text-[#475569] dark:text-[#9CB0C9]">
                      {ag.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'} · {ag.usia} thn · {ag.pekerjaan} · {ag.pendidikan}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </ComposeModalBottomSheet>

      {/* Tambah Kepala Keluarga BottomSheet */}
      <ComposeModalBottomSheet
        open={openAddKK}
        onClose={() => setOpenAddKK(false)}
        title="Input KK & Warga Baru"
        subtitle="RT 03 / RW 05 Harapan Mulya"
      >
        <form onSubmit={handleSaveNewKK} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold mb-1">Nama Lengkap Kepala Keluarga *</label>
            <input
              required
              value={formKepala}
              onChange={(e) => setFormKepala(e.target.value)}
              placeholder="Contoh: Bambang Suryanto"
              className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Blok Rumah</label>
              <select
                value={formBlok}
                onChange={(e) => setFormBlok(e.target.value as 'Blok A' | 'Blok B' | 'Blok C')}
                className="w-full min-h-[44px] px-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-white dark:bg-[#101B2B] text-sm"
              >
                <option value="Blok A">Blok A</option>
                <option value="Blok B">Blok B</option>
                <option value="Blok C">Blok C</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Nomor Rumah *</label>
              <input
                required
                value={formNoRumah}
                onChange={(e) => setFormNoRumah(e.target.value)}
                placeholder="Contoh: B-12"
                className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Nomor KK (16 digit)</label>
              <input
                value={formNoKK}
                onChange={(e) => setFormNoKK(e.target.value)}
                placeholder="327403..."
                className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">NIK Kepala Keluarga</label>
              <input
                value={formNikKepala}
                onChange={(e) => setFormNikKepala(e.target.value)}
                placeholder="327403..."
                className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm font-mono-tabular"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Status Hunian</label>
              <select
                value={formHunian}
                onChange={(e) => setFormHunian(e.target.value as StatusHunian)}
                className="w-full min-h-[44px] px-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-white dark:bg-[#101B2B] text-sm"
              >
                <option value="Tetap">Tetap</option>
                <option value="Kontrak">Kontrak</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Kategori Sosial</label>
              <select
                value={formKategori}
                onChange={(e) => setFormKategori(e.target.value as KategoriSosial)}
                className="w-full min-h-[44px] px-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-white dark:bg-[#101B2B] text-sm"
              >
                <option value="Mandiri">Mandiri</option>
                <option value="UMKM">UMKM</option>
                <option value="Lansia">Lansia</option>
                <option value="Bansos">Bansos</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-semibold mb-1">No. WhatsApp</label>
              <input
                value={formTelp}
                onChange={(e) => setFormTelp(e.target.value)}
                placeholder="0812..."
                className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Usia</label>
              <input
                type="number"
                value={formUsia}
                onChange={(e) => setFormUsia(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm font-mono-tabular"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Pekerjaan</label>
            <input
              value={formPekerjaan}
              onChange={(e) => setFormPekerjaan(e.target.value)}
              placeholder="Karyawan / Wiraswasta / ASN"
              className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-[14px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] font-semibold text-sm flex items-center justify-center gap-2 compose-pressable"
          >
            <Home className="w-4 h-4" />
            <span>Simpan Data Keluarga</span>
          </button>
        </form>
      </ComposeModalBottomSheet>

      {/* Tambah Anggota Keluarga BottomSheet */}
      <ComposeModalBottomSheet
        open={openAddMember}
        onClose={() => setOpenAddMember(false)}
        title="Tambah Anggota Keluarga"
        subtitle={activeKK ? `KK: ${activeKK.kepalaKeluarga} (${activeKK.noRumah})` : ''}
      >
        <form onSubmit={handleSaveMember} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold mb-1">Nama Lengkap *</label>
            <input
              required
              value={memNama}
              onChange={(e) => setMemNama(e.target.value)}
              placeholder="Nama sesuai KTP/KK"
              className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">NIK (16 digit)</label>
            <input
              value={memNik}
              onChange={(e) => setMemNik(e.target.value)}
              placeholder="327403..."
              className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm font-mono-tabular"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-semibold mb-1">Hubungan Keluarga</label>
              <select
                value={memHubungan}
                onChange={(e) => setMemHubungan(e.target.value as AnggotaKeluarga['hubungan'])}
                className="w-full min-h-[44px] px-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-white dark:bg-[#101B2B] text-sm"
              >
                <option value="Istri">Istri</option>
                <option value="Anak">Anak</option>
                <option value="Orang Tua">Orang Tua</option>
                <option value="Famili Lain">Famili Lain</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">L / P</label>
              <select
                value={memJK}
                onChange={(e) => setMemJK(e.target.value as 'L' | 'P')}
                className="w-full min-h-[44px] px-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-white dark:bg-[#101B2B] text-sm"
              >
                <option value="L">L</option>
                <option value="P">P</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Usia</label>
              <input
                type="number"
                value={memUsia}
                onChange={(e) => setMemUsia(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Pendidikan</label>
              <input
                value={memPendidikan}
                onChange={(e) => setMemPendidikan(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Pekerjaan</label>
            <input
              value={memPekerjaan}
              onChange={(e) => setMemPekerjaan(e.target.value)}
              placeholder="Pelajar / Karyawan / IRT"
              className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[48px] rounded-[14px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] font-semibold text-sm compose-pressable"
          >
            Simpan Anggota Keluarga
          </button>
        </form>
      </ComposeModalBottomSheet>
    </div>
  );
}
