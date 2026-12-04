import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  HeartPulse,
  Leaf,
  MapPin,
  Megaphone,
  Plus,
  RotateCcw,
  ShieldCheck,
  Store,
  Users,
  ChevronRight,
  Circle,
  Send,
  Sun,
  Moon,
  Coins,
} from 'lucide-react';
import type {
  AgendaKerja,
  IdentitasRT,
  PengumumanRT,
  PilarKesejahteraan,
  SimpanPinjamRecord,
} from '../../types/lokawarga';
import {
  ComposeFilterChipRow,
  ComposeModalBottomSheet,
  ComposeSegmentedRow,
  ComposeSurfaceCard,
} from '../compose/Material3Primitives';
import { formatRupiah, formatTanggalIndo } from '../../utils/formatters';

interface ProgramScreenProps {
  mode: 'pilar-simpan-pinjam' | 'pengumuman' | 'agenda' | 'pengaturan';
  identitas: IdentitasRT;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onResetData: () => void;
  pilarList: PilarKesejahteraan[];
  simpanPinjamList: SimpanPinjamRecord[];
  pengumumanList: PengumumanRT[];
  agendaList: AgendaKerja[];
  onToggleProgramItem: (pilarId: string, itemId: string) => void;
  onAddSimpanWajib: (id: string, amount: number) => void;
  onAddPengumuman: (p: PengumumanRT) => void;
  onToggleHadir: (agendaId: string) => void;
  onAddAgenda: (agenda: AgendaKerja) => void;
  onOpenBlastWA: () => void;
}

export function ProgramScreen({
  mode,
  identitas,
  darkMode,
  onToggleDarkMode,
  onResetData,
  pilarList,
  simpanPinjamList,
  pengumumanList,
  agendaList,
  onToggleProgramItem,
  onAddSimpanWajib,
  onAddPengumuman,
  onToggleHadir,
  onAddAgenda,
  onOpenBlastWA,
}: ProgramScreenProps) {
  const [pilarTab, setPilarTab] = useState<'pilar' | 'simpan-pinjam'>('pilar');
  const [selectedPilar, setSelectedPilar] = useState<PilarKesejahteraan | null>(null);
  const [agendaFilter, setAgendaFilter] = useState<'Semua' | 'Mendatang' | 'Terlaksana'>('Semua');
  const [openAddAgenda, setOpenAddAgenda] = useState(false);
  const [openAddPengumuman, setOpenAddPengumuman] = useState(false);

  // Add Agenda Form
  const [agJudul, setAgJudul] = useState('');
  const [agKategori, setAgKategori] = useState<AgendaKerja['kategori']>('Gotong Royong');
  const [agTanggal, setAgTanggal] = useState('2026-12-06');
  const [agWaktu, setAgWaktu] = useState('08:00 – 10:00 WIB');
  const [agLokasi, setAgLokasi] = useState('Balai Warga RT 03 Harapan Mulya');
  const [agPJ, setAgPJ] = useState(identitas.ketuaRT);
  const [agDesc, setAgDesc] = useState('');

  // Add Pengumuman Form
  const [annJudul, setAnnJudul] = useState('');
  const [annRingkasan, setAnnRingkasan] = useState('');
  const [annPrioritas, setAnnPrioritas] = useState<'Penting' | 'Informasi'>('Informasi');

  const activePilar = useMemo(() => {
    if (!selectedPilar) return null;
    return pilarList.find((p) => p.id === selectedPilar.id) ?? selectedPilar;
  }, [pilarList, selectedPilar]);

  const filteredAgenda = useMemo(() => {
    return [...agendaList]
      .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
      .filter((a) => (agendaFilter === 'Semua' ? true : a.status === agendaFilter));
  }, [agendaList, agendaFilter]);

  const totalSimpanan = simpanPinjamList.reduce(
    (s, r) => s + r.simpananPokok + r.simpananWajib,
    0
  );
  const totalPinjaman = simpanPinjamList.reduce((s, r) => s + r.pinjamanAktif, 0);

  function getPilarIcon(nomor: number) {
    switch (nomor) {
      case 1:
        return <HeartPulse className="w-5 h-5" />;
      case 2:
        return <BookOpen className="w-5 h-5" />;
      case 3:
        return <Store className="w-5 h-5" />;
      case 4:
        return <ShieldCheck className="w-5 h-5" />;
      case 5:
        return <Leaf className="w-5 h-5" />;
      default:
        return <Users className="w-5 h-5" />;
    }
  }

  function handleSaveAgenda(e: React.FormEvent) {
    e.preventDefault();
    if (!agJudul.trim()) return;
    onAddAgenda({
      id: `ag-${Date.now()}`,
      judul: agJudul.trim(),
      kategori: agKategori,
      tanggal: agTanggal,
      waktu: agWaktu.trim() || '08:00 WIB',
      lokasi: agLokasi.trim() || 'Balai Warga RT 03',
      penanggungJawab: agPJ.trim() || 'Pengurus RT 03',
      deskripsi: agDesc.trim() || 'Kegiatan warga RT 03 / RW 05 Harapan Mulya.',
      status: 'Mendatang',
      pesertaTercatat: 1,
      konfirmasiHadir: true,
    });
    setAgJudul('');
    setAgDesc('');
    setOpenAddAgenda(false);
  }

  function handleSavePengumuman(e: React.FormEvent) {
    e.preventDefault();
    if (!annJudul.trim() || !annRingkasan.trim()) return;
    onAddPengumuman({
      id: `ann-${Date.now()}`,
      judul: annJudul.trim(),
      ringkasan: annRingkasan.trim(),
      tanggal: '2026-11-25',
      penulis: `Sekretaris RT 03 · ${identitas.sekretaris}`,
      prioritas: annPrioritas,
    });
    setAnnJudul('');
    setAnnRingkasan('');
    setOpenAddPengumuman(false);
  }

  if (mode === 'pengumuman') {
    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0E1B2E] dark:text-[#ECF2FA]">
              Pengumuman Warga RT 03
            </h1>
            <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-0.5">
              Buletin informasi resmi & siaran WhatsApp warga Harapan Mulya
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenBlastWA}
              className="min-h-[40px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Blast WA</span>
            </button>
            <button
              type="button"
              onClick={() => setOpenAddPengumuman(true)}
              className="min-h-[40px] px-4 rounded-[12px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Pengumuman</span>
            </button>
          </div>
        </div>

        <ComposeSurfaceCard className="divide-y divide-[#E4EBF4] dark:divide-[#1E314A]">
          {pengumumanList.map((ann) => (
            <div key={ann.id} className="p-4 sm:p-5 space-y-1.5">
              <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] flex items-center gap-1.5">
                <Megaphone className="w-3.5 h-3.5 text-[#0B3568] dark:text-[#6FA9F2]" />
                <span className="font-semibold">{ann.prioritas}</span>
                <span>·</span>
                <span>{formatTanggalIndo(ann.tanggal)}</span>
                <span>·</span>
                <span>{ann.penulis}</span>
              </p>
              <h2 className="text-base font-bold text-[#0E1B2E] dark:text-[#ECF2FA]">
                {ann.judul}
              </h2>
              <p className="text-xs sm:text-sm text-[#475569] dark:text-[#9CB0C9] leading-relaxed">
                {ann.ringkasan}
              </p>
            </div>
          ))}
        </ComposeSurfaceCard>

        <ComposeModalBottomSheet
          open={openAddPengumuman}
          onClose={() => setOpenAddPengumuman(false)}
          title="Terbitkan Pengumuman Warga"
          subtitle="RT 03 / RW 05 Harapan Mulya"
        >
          <form onSubmit={handleSavePengumuman} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold mb-1">Prioritas</label>
              <select
                value={annPrioritas}
                onChange={(e) => setAnnPrioritas(e.target.value as 'Penting' | 'Informasi')}
                className="w-full min-h-[44px] px-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-white dark:bg-[#101B2B] text-sm"
              >
                <option value="Penting">Penting</option>
                <option value="Informasi">Informasi</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Judul Pengumuman *</label>
              <input
                required
                value={annJudul}
                onChange={(e) => setAnnJudul(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Isi Pengumuman *</label>
              <textarea
                required
                rows={3}
                value={annRingkasan}
                onChange={(e) => setAnnRingkasan(e.target.value)}
                className="w-full p-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full min-h-[48px] rounded-[14px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] font-semibold text-sm"
            >
              Terbitkan Pengumuman
            </button>
          </form>
        </ComposeModalBottomSheet>
      </div>
    );
  }

  if (mode === 'pengaturan') {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0E1B2E] dark:text-[#ECF2FA]">
            Pengaturan Sistem
          </h1>
          <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-0.5">
            Konfigurasi portal LOKAWARGA RT {identitas.rt} / RW {identitas.rw} {identitas.perumahan}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ComposeSurfaceCard className="p-5 space-y-3">
            <h2 className="text-sm font-bold">Identitas Wilayah</h2>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#5B6E87] dark:text-[#9CB0C9]">Portal</span>
                <span className="font-mono-tabular font-semibold">{identitas.domain}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B6E87] dark:text-[#9CB0C9]">Wilayah</span>
                <span className="font-semibold">RT {identitas.rt} / RW {identitas.rw} {identitas.perumahan}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B6E87] dark:text-[#9CB0C9]">Kelurahan / Kec.</span>
                <span className="font-semibold">Kel. {identitas.kelurahan}, Kec. {identitas.kecamatan}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B6E87] dark:text-[#9CB0C9]">Iuran Standar</span>
                <span className="font-mono-tabular font-bold">{formatRupiah(identitas.iuranBulananStandar)} / KK</span>
              </div>
            </div>
          </ComposeSurfaceCard>

          <ComposeSurfaceCard className="p-5 space-y-3">
            <h2 className="text-sm font-bold">Preferensi Tampilan & Data</h2>
            <div className="flex items-center justify-between py-2 border-b border-[#E4EBF4] dark:border-[#1E314A]">
              <div>
                <p className="text-sm font-semibold">Tema Tampilan</p>
                <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
                  {darkMode ? 'Mode Gelap aktif' : 'Mode Terang aktif'}
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleDarkMode}
                className="min-h-[40px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span>Ubah Tema</span>
              </button>
            </div>

            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-semibold">Kembalikan Data Awal</p>
                <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
                  Reset data lokal ke kondisi bawaan RT 03
                </p>
              </div>
              <button
                type="button"
                onClick={onResetData}
                className="min-h-[40px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset</span>
              </button>
            </div>
          </ComposeSurfaceCard>
        </div>
      </div>
    );
  }

  if (mode === 'agenda') {
    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0E1B2E] dark:text-[#ECF2FA]">
              Agenda Kegiatan RT 03
            </h1>
            <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-0.5">
              Jadwal kerja bakti, rapat pengurus, dan kegiatan warga Harapan Mulya
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpenAddAgenda(true)}
            className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-[14px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] text-xs font-semibold compose-pressable"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Agenda</span>
          </button>
        </div>

        <ComposeFilterChipRow
          options={[
            { value: 'Semua', label: `Semua (${agendaList.length})` },
            { value: 'Mendatang', label: 'Aktif / Mendatang' },
            { value: 'Terlaksana', label: 'Terlaksana' },
          ]}
          value={agendaFilter}
          onChange={setAgendaFilter}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {filteredAgenda.map((ag) => (
            <ComposeSurfaceCard key={ag.id} className="p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
                  <span className="font-semibold text-[#0B3568] dark:text-[#6FA9F2]">
                    {ag.kategori} · {ag.status}
                  </span>
                  <span className="font-mono-tabular">{formatTanggalIndo(ag.tanggal)}</span>
                </div>
                <h3 className="text-base font-bold">{ag.judul}</h3>
                <p className="text-xs text-[#475569] dark:text-[#9CB0C9] leading-relaxed">
                  {ag.deskripsi}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E4EBF4] dark:border-[#1E314A] flex items-center justify-between gap-3">
                <div className="min-w-0 text-xs text-[#5B6E87] dark:text-[#9CB0C9] space-y-0.5">
                  <p className="flex items-center gap-1 truncate">
                    <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                    <span>{ag.waktu}</span>
                  </p>
                  <p className="flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{ag.lokasi}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleHadir(ag.id)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-[12px] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 compose-pressable ${
                    ag.konfirmasiHadir
                      ? 'bg-[#D8E7FA] dark:bg-[#144B8E] text-[#062145] dark:text-[#D8E7FA]'
                      : 'border border-[#CBD5E1] dark:border-[#243954]'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{ag.konfirmasiHadir ? 'Hadir' : 'Ikut'} ({ag.pesertaTercatat})</span>
                </button>
              </div>
            </ComposeSurfaceCard>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setOpenAddAgenda(true)}
          className="md:hidden fixed bottom-20 right-4 z-30 h-14 px-4 rounded-[16px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] shadow-lg flex items-center gap-2 font-semibold text-sm compose-pressable"
        >
          <Plus className="w-5 h-5" />
          <span>Agenda</span>
        </button>

        <ComposeModalBottomSheet
          open={openAddAgenda}
          onClose={() => setOpenAddAgenda(false)}
          title="Tambah Agenda Kerja RT"
          subtitle="RT 03 / RW 05 Harapan Mulya"
        >
          <form onSubmit={handleSaveAgenda} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold mb-1">Nama Kegiatan *</label>
              <input
                required
                value={agJudul}
                onChange={(e) => setAgJudul(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Kategori</label>
                <select
                  value={agKategori}
                  onChange={(e) => setAgKategori(e.target.value as AgendaKerja['kategori'])}
                  className="w-full min-h-[44px] px-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-white dark:bg-[#101B2B] text-sm"
                >
                  <option value="Gotong Royong">Gotong Royong</option>
                  <option value="Rapat Pengurus">Rapat Pengurus</option>
                  <option value="Posyandu">Posyandu</option>
                  <option value="Siskamling">Siskamling</option>
                  <option value="PKK & Sosial">PKK & Sosial</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Tanggal</label>
                <input
                  type="date"
                  value={agTanggal}
                  onChange={(e) => setAgTanggal(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm font-mono-tabular"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Waktu</label>
                <input
                  value={agWaktu}
                  onChange={(e) => setAgWaktu(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Penanggung Jawab</label>
                <input
                  value={agPJ}
                  onChange={(e) => setAgPJ(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Lokasi</label>
              <input
                value={agLokasi}
                onChange={(e) => setAgLokasi(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Deskripsi</label>
              <textarea
                rows={2}
                value={agDesc}
                onChange={(e) => setAgDesc(e.target.value)}
                className="w-full p-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full min-h-[48px] rounded-[14px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] font-semibold text-sm"
            >
              Simpan Agenda
            </button>
          </form>
        </ComposeModalBottomSheet>
      </div>
    );
  }

  // Default: 6 Pilar & Simpan Pinjam
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0E1B2E] dark:text-[#ECF2FA]">
            6 Pilar & Simpan Pinjam
          </h1>
          <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-0.5">
            Indikator kesejahteraan warga & koperasi simpan pinjam RT 03 Harapan Mulya
          </p>
        </div>

        <ComposeSegmentedRow
          options={[
            { value: 'pilar', label: '6 Pilar Kesejahteraan' },
            { value: 'simpan-pinjam', label: 'Simpan Pinjam' },
          ]}
          value={pilarTab}
          onChange={setPilarTab}
        />
      </div>

      {pilarTab === 'pilar' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {pilarList.map((pilar) => {
            const doneCount = pilar.program.filter((i) => i.selesai).length;
            return (
              <ComposeSurfaceCard
                key={pilar.id}
                onClick={() => setSelectedPilar(pilar)}
                className="p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-[#0B3568]/40 dark:hover:border-[#6FA9F2]/40"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-11 h-11 rounded-[14px] bg-[#D8E7FA] dark:bg-[#144B8E] text-[#062145] dark:text-[#D8E7FA] flex items-center justify-center shrink-0">
                      {getPilarIcon(pilar.nomor)}
                    </div>
                    <span className="font-mono-tabular text-sm font-bold text-[#0B3568] dark:text-[#6FA9F2]">
                      {pilar.persentase}%
                    </span>
                  </div>

                  <div>
                    <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] font-medium">
                      Pilar 0{pilar.nomor} · {doneCount}/{pilar.program.length} Program Terlaksana
                    </p>
                    <h2 className="text-base font-bold mt-0.5">{pilar.nama}</h2>
                    <p className="text-xs text-[#475569] dark:text-[#9CB0C9] mt-1.5 leading-relaxed">
                      {pilar.ringkasan}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#E4EBF4] dark:border-[#1E314A]">
                  <div className="h-2 w-full rounded-full bg-[#E4EBF4] dark:bg-[#1E314A] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0B3568] dark:bg-[#6FA9F2] transition-all duration-300"
                      style={{ width: `${pilar.persentase}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold truncate">{pilar.nilaiCapaian}</span>
                    <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                  </div>
                </div>
              </ComposeSurfaceCard>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ComposeSurfaceCard tone="primary" className="p-4">
              <p className="text-xs text-[#D8E7FA]">Total Dana Simpanan Anggota</p>
              <p className="font-mono-tabular text-2xl font-bold text-white mt-1">
                {formatRupiah(totalSimpanan)}
              </p>
              <p className="text-xs text-[#D8E7FA] mt-1">
                {simpanPinjamList.length} KK Anggota Simpan Pinjam RT 03
              </p>
            </ComposeSurfaceCard>
            <ComposeSurfaceCard className="p-4">
              <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9]">Pinjaman Bergulir Aktif</p>
              <p className="font-mono-tabular text-2xl font-bold mt-1">
                {formatRupiah(totalPinjaman)}
              </p>
              <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-1">
                Tanpa agunan · Musyawarah pengurus RT 03
              </p>
            </ComposeSurfaceCard>
          </div>

          <ComposeSurfaceCard className="divide-y divide-[#E4EBF4] dark:divide-[#1E314A] overflow-hidden">
            {simpanPinjamList.map((sp) => (
              <div key={sp.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-sm font-bold">
                    {sp.namaAnggota} <span className="font-mono-tabular text-xs font-normal text-[#5B6E87] dark:text-[#9CB0C9]">({sp.noRumah})</span>
                  </p>
                  <p className="font-mono-tabular text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
                    Simpanan Pokok {formatRupiah(sp.simpananPokok)} · Wajib {formatRupiah(sp.simpananWajib)}
                  </p>
                  <p className="text-xs text-[#475569] dark:text-[#9CB0C9]">
                    {sp.pinjamanAktif > 0
                      ? `Pinjaman aktif ${formatRupiah(sp.pinjamanAktif)} · Angsuran ${sp.angsuranLunas}/${sp.totalTenor} bulan`
                      : 'Tidak ada pinjaman aktif · Status Lancar'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onAddSimpanWajib(sp.id, 50000)}
                  className="min-h-[40px] px-3.5 py-2 rounded-[12px] bg-[#D8E7FA] dark:bg-[#144B8E] text-[#062145] dark:text-[#D8E7FA] text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto compose-pressable"
                >
                  <Coins className="w-3.5 h-3.5" />
                  <span>+ Setor Wajib Rp 50rb</span>
                </button>
              </div>
            ))}
          </ComposeSurfaceCard>
        </div>
      )}

      {/* Detail 6 Pilar BottomSheet */}
      <ComposeModalBottomSheet
        open={Boolean(activePilar)}
        onClose={() => setSelectedPilar(null)}
        title={activePilar ? `Pilar 0${activePilar.nomor}: ${activePilar.nama}` : ''}
        subtitle={activePilar ? `Koordinator: ${activePilar.koordinator}` : ''}
      >
        {activePilar && (
          <div className="space-y-4">
            <div className="rounded-[18px] bg-[#EEF3FA] dark:bg-[#0D1624] p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
                  {activePilar.indikatorUtama}
                </p>
                <p className="text-base font-bold mt-0.5">{activePilar.nilaiCapaian}</p>
              </div>
              <span className="font-mono-tabular text-2xl font-bold text-[#0B3568] dark:text-[#6FA9F2]">
                {activePilar.persentase}%
              </span>
            </div>

            <div className="divide-y divide-[#E4EBF4] dark:divide-[#1E314A] rounded-[18px] border border-[#DCE5F2] dark:border-[#1E314A] overflow-hidden">
              {activePilar.program.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleProgramItem(activePilar.id, item.id)}
                  className="w-full p-3.5 flex items-start gap-3 text-left hover:bg-[#F4F8FD] dark:hover:bg-[#152336]"
                >
                  {item.selesai ? (
                    <CheckCircle2 className="w-5 h-5 text-[#059669] dark:text-[#6FA9F2] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#7A918D] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold ${item.selesai ? 'line-through text-[#64748B]' : ''}`}>
                      {item.judul}
                    </p>
                    <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-0.5">
                      Jadwal: {item.jadwal}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </ComposeModalBottomSheet>
    </div>
  );
}
