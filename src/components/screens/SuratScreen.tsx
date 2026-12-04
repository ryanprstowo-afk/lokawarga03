import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  Plus,
  Printer,
  ChevronRight,
} from 'lucide-react';
import type {
  IdentitasRT,
  JenisSurat,
  Keluarga,
  LayananSurat,
  StatusSurat,
} from '../../types/lokawarga';
import {
  ComposeFilterChipRow,
  ComposeModalBottomSheet,
  ComposeSurfaceCard,
  LokawargaCrest,
} from '../compose/Material3Primitives';
import { formatMonthYearCode, formatTanggalIndo, formatTanggalPanjang } from '../../utils/formatters';

interface SuratScreenProps {
  identitas: IdentitasRT;
  keluargaList: Keluarga[];
  suratList: LayananSurat[];
  onAddSurat: (surat: LayananSurat) => void;
  onUpdateStatus: (suratId: string, status: StatusSurat) => void;
}

const JENIS_SURAT_OPTIONS: JenisSurat[] = [
  'Pengantar KTP / KK',
  'Surat Keterangan Domisili',
  'Surat Keterangan Tidak Mampu (SKTM)',
  'Surat Keterangan Usaha',
  'Pengantar Nikah / Catatan Sipil',
];

export function SuratScreen({
  identitas,
  keluargaList,
  suratList,
  onAddSurat,
  onUpdateStatus,
}: SuratScreenProps) {
  const [filter, setFilter] = useState<'Semua' | StatusSurat>('Semua');
  const [selectedSurat, setSelectedSurat] = useState<LayananSurat | null>(null);
  const [openCreate, setOpenCreate] = useState(false);

  const [selectedKKId, setSelectedKKId] = useState(keluargaList[0]?.id ?? '');
  const [jenisSurat, setJenisSurat] = useState<JenisSurat>('Surat Keterangan Domisili');
  const [keperluan, setKeperluan] = useState('');

  const filtered = useMemo(() => {
    return suratList.filter((s) => (filter === 'Semua' ? true : s.status === filter));
  }, [suratList, filter]);

  const activeSurat = useMemo(() => {
    if (!selectedSurat) return null;
    return suratList.find((s) => s.id === selectedSurat.id) ?? selectedSurat;
  }, [suratList, selectedSurat]);

  function handleCreateSurat(e: React.FormEvent) {
    e.preventDefault();
    const kk = keluargaList.find((k) => k.id === selectedKKId) ?? keluargaList[0];
    if (!kk || !keperluan.trim()) return;

    const kepala = kk.anggota[0];
    const nextNum = String(suratList.length + 14).padStart(3, '0');
    const today = '2026-12-03';
    const newSurat: LayananSurat = {
      id: `srt-${Date.now()}`,
      nomorSurat: `${nextNum}/RT.${identitas.rt}/RW.${identitas.rw}/HM/${formatMonthYearCode(today)}`,
      keluargaId: kk.id,
      namaPemohon: kepala?.nama ?? kk.kepalaKeluarga,
      nikPemohon: kepala?.nik ?? kk.noKK,
      alamatPemohon: `Perumahan ${identitas.perumahan} ${kk.noRumah}, RT ${identitas.rt} / RW ${identitas.rw}`,
      jenisSurat,
      keperluan: keperluan.trim(),
      tanggalAjuan: today,
      status: 'Menunggu',
    };

    onAddSurat(newSurat);
    setKeperluan('');
    setOpenCreate(false);
    setSelectedSurat(newSurat);
  }

  function statusMeta(status: StatusSurat) {
    if (status === 'Selesai') {
      return {
        icon: <FileCheck2 className="w-3.5 h-3.5 shrink-0" />,
        color: 'text-[#059669] dark:text-[#6FA9F2]',
      };
    }
    if (status === 'Disetujui') {
      return {
        icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
        color: 'text-[#0B3568] dark:text-[#9FC2F5]',
      };
    }
    return {
      icon: <Clock className="w-3.5 h-3.5 shrink-0" />,
      color: 'text-[#9C5C14] dark:text-[#F6B737]',
    };
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0E1B2E] dark:text-[#ECF2FA]">
            Layanan Surat Pengantar
          </h1>
          <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-0.5">
            Register surat resmi RT {identitas.rt} / RW {identitas.rw} Harapan Mulya · Kel. {identitas.kelurahan}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpenCreate(true)}
          className="hidden md:inline-flex items-center gap-2 px-4 py-2.5 rounded-[14px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] text-sm font-semibold compose-pressable whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Pengajuan Surat</span>
        </button>
      </div>

      <ComposeFilterChipRow
        options={[
          { value: 'Semua', label: `Semua (${suratList.length})` },
          { value: 'Menunggu', label: 'Menunggu' },
          { value: 'Disetujui', label: 'Disetujui' },
          { value: 'Selesai', label: 'Selesai' },
        ]}
        value={filter}
        onChange={setFilter}
      />

      <ComposeSurfaceCard className="divide-y divide-[#E4EBF4] dark:divide-[#1E314A] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-semibold">Belum ada surat pada status ini</p>
          </div>
        ) : (
          filtered.map((srt) => {
            const meta = statusMeta(srt.status);
            return (
              <button
                key={srt.id}
                type="button"
                onClick={() => setSelectedSurat(srt)}
                className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F4F8FD] dark:hover:bg-[#152336] transition-colors compose-pressable"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-[12px] bg-[#E4EBF4] dark:bg-[#19283E] text-[#0B3568] dark:text-[#6FA9F2] flex items-center justify-center shrink-0 mt-0.5">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="font-mono-tabular text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
                      {srt.nomorSurat} · {formatTanggalIndo(srt.tanggalAjuan)}
                    </p>
                    <p className="text-sm font-bold text-[#0E1B2E] dark:text-[#ECF2FA] truncate">
                      {srt.jenisSurat} — {srt.namaPemohon}
                    </p>
                    <p className={`text-xs font-semibold inline-flex items-center gap-1 ${meta.color}`}>
                      {meta.icon}
                      <span>{srt.status}</span>
                      <span className="text-[#5B6E87] dark:text-[#9CB0C9] font-normal">
                        · {srt.keperluan}
                      </span>
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#64748B] shrink-0" />
              </button>
            );
          })
        )}
      </ComposeSurfaceCard>

      <button
        type="button"
        onClick={() => setOpenCreate(true)}
        className="md:hidden fixed bottom-20 right-4 z-30 h-14 px-4 rounded-[16px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] shadow-lg flex items-center gap-2 font-semibold text-sm compose-pressable"
      >
        <Plus className="w-5 h-5" />
        <span>Buat Surat</span>
      </button>

      {/* Official Letter Preview & Status Control BottomSheet */}
      <ComposeModalBottomSheet
        open={Boolean(activeSurat)}
        onClose={() => setSelectedSurat(null)}
        title={activeSurat?.jenisSurat ?? ''}
        subtitle={activeSurat?.nomorSurat}
        footer={
          activeSurat && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {activeSurat.status === 'Menunggu' && (
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(activeSurat.id, 'Disetujui')}
                    className="min-h-[42px] px-3.5 py-2 rounded-[12px] bg-[#D8E7FA] dark:bg-[#144B8E] text-[#062145] dark:text-[#D8E7FA] text-xs font-bold"
                  >
                    Setujui Ketua RT
                  </button>
                )}
                {activeSurat.status !== 'Selesai' && (
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(activeSurat.id, 'Selesai')}
                    className="min-h-[42px] px-3.5 py-2 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] text-xs font-semibold"
                  >
                    Tandai Selesai
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-[42px] px-4 py-2 rounded-[12px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak / PDF</span>
              </button>
            </div>
          )
        }
      >
        {activeSurat && (
          <div className="rounded-[18px] border border-[#DCE5F2] dark:border-[#1E314A] bg-[#FCFDFC] dark:bg-[#0D1624] p-5 space-y-4 text-xs sm:text-sm">
            {/* Kop Surat Resmi */}
            <div className="flex items-center gap-3 pb-3 border-b-2 border-[#0B3568] dark:border-[#6FA9F2]">
              <LokawargaCrest className="w-10 h-10 shrink-0" />
              <div className="text-center flex-1">
                <p className="text-[11px] font-bold tracking-wide text-[#5B6E87] dark:text-[#9CB0C9]">
                  PEMERINTAH {identitas.kota.toUpperCase()} · KECAMATAN {identitas.kecamatan.toUpperCase()}
                </p>
                <p className="text-sm font-bold text-[#0E1B2E] dark:text-[#ECF2FA]">
                  PENGURUS RT {identitas.rt} / RW {identitas.rw} {identitas.perumahan.toUpperCase()}
                </p>
                <p className="text-[11px] text-[#5B6E87] dark:text-[#9CB0C9]">
                  Kelurahan {identitas.kelurahan}, {identitas.kota} {identitas.kodePos}
                </p>
              </div>
            </div>

            <div className="text-center space-y-0.5">
              <p className="font-bold underline uppercase text-sm">{activeSurat.jenisSurat}</p>
              <p className="font-mono-tabular text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
                Nomor: {activeSurat.nomorSurat}
              </p>
            </div>

            <p className="text-xs leading-relaxed text-[#2D403D] dark:text-[#C5D8D4]">
              Yang bertanda tangan di bawah ini, Ketua RT {identitas.rt} / RW {identitas.rw} Perumahan {identitas.perumahan}, Kelurahan {identitas.kelurahan}, Kecamatan {identitas.kecamatan}, {identitas.kota}, menerangkan dengan sebenarnya bahwa:
            </p>

            <div className="rounded-[14px] bg-[#EEF3FA] dark:bg-[#101B2B] p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#5B6E87] dark:text-[#9CB0C9]">Nama Lengkap</span>
                <span className="font-bold text-right">{activeSurat.namaPemohon}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#5B6E87] dark:text-[#9CB0C9]">NIK</span>
                <span className="font-mono-tabular font-semibold text-right">{activeSurat.nikPemohon}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#5B6E87] dark:text-[#9CB0C9]">Alamat Domisili</span>
                <span className="font-medium text-right max-w-[65%]">{activeSurat.alamatPemohon}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#5B6E87] dark:text-[#9CB0C9]">Keperluan</span>
                <span className="font-medium text-right max-w-[65%]">{activeSurat.keperluan}</span>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#2D403D] dark:text-[#C5D8D4]">
              Demikian surat pengantar ini dibuat untuk dipergunakan sebagaimana mestinya.
            </p>

            <div className="flex justify-end pt-2">
              <div className="text-center text-xs space-y-6">
                <div>
                  <p>{identitas.kota}, {formatTanggalPanjang(activeSurat.tanggalAjuan)}</p>
                  <p className="font-semibold">Ketua RT {identitas.rt} / RW {identitas.rw}</p>
                </div>
                <div>
                  <p className="font-bold underline">{identitas.ketuaRT}</p>
                  <p className="text-[11px] text-[#5B6E87] dark:text-[#9CB0C9]">Status: {activeSurat.status}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </ComposeModalBottomSheet>

      {/* Buat Pengajuan Surat BottomSheet */}
      <ComposeModalBottomSheet
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        title="Buat Pengajuan Surat Pengantar"
        subtitle="Nomor register RT diterbitkan otomatis"
      >
        <form onSubmit={handleCreateSurat} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold mb-1">Pilih Warga / Kepala Keluarga *</label>
            <select
              value={selectedKKId}
              onChange={(e) => setSelectedKKId(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-white dark:bg-[#101B2B] text-sm"
            >
              {keluargaList.map((kk) => (
                <option key={kk.id} value={kk.id}>
                  {kk.kepalaKeluarga} ({kk.noRumah})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Jenis Surat *</label>
            <select
              value={jenisSurat}
              onChange={(e) => setJenisSurat(e.target.value as JenisSurat)}
              className="w-full min-h-[44px] px-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-white dark:bg-[#101B2B] text-sm"
            >
              {JENIS_SURAT_OPTIONS.map((j) => (
                <option key={j} value={j}>
                  {j}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Keperluan / Keterangan *</label>
            <textarea
              required
              rows={3}
              value={keperluan}
              onChange={(e) => setKeperluan(e.target.value)}
              placeholder="Contoh: Pengurusan perpanjangan KTP elektronik di Disdukcapil Kota Cirebon"
              className="w-full p-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-[14px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] font-semibold text-sm compose-pressable"
          >
            Terbitkan Pengajuan Surat
          </button>
        </form>
      </ComposeModalBottomSheet>
    </div>
  );
}
