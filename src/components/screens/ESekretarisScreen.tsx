import React, { useMemo, useState } from 'react';
import {
  FileInput,
  FileOutput,
  FileCheck2,
  ClipboardList,
  Plus,
  Search,
  Printer,
  ChevronRight,
  Upload,
} from 'lucide-react';
import type {
  IdentitasRT,
  SecretaryDocType,
  SecretaryLogItem,
} from '../../types/lokawarga';
import {
  ComposeModalBottomSheet,
  ComposeSurfaceCard,
  LokawargaCrest,
} from '../compose/Material3Primitives';
import { formatTanggalIndo, formatTanggalPanjang } from '../../utils/formatters';

interface ESekretarisScreenProps {
  identitas: IdentitasRT;
  activeModule: SecretaryDocType;
  onChangeModule: (mod: SecretaryDocType) => void;
  logs: SecretaryLogItem[];
  onAddLog: (item: SecretaryLogItem) => void;
}

const MODULE_META: Record<
  SecretaryDocType,
  {
    title: string;
    desc: string;
    buttonLabel: string;
    icon: React.ReactNode;
    prefix: string;
  }
> = {
  'surat-masuk': {
    title: 'Surat Masuk',
    desc: 'Catat, unggah, dan simpan surat masuk.',
    buttonLabel: 'Catat Surat Masuk',
    icon: <FileInput className="w-4 h-4" />,
    prefix: 'SM',
  },
  'surat-keluar': {
    title: 'Surat Keluar',
    desc: 'Buat, beri nomor, cetak, dan simpan surat keluar.',
    buttonLabel: 'Buat Surat Keluar',
    icon: <FileOutput className="w-4 h-4" />,
    prefix: 'SEK-RT03',
  },
  'berita-acara': {
    title: 'Berita Acara',
    desc: 'Buat dan simpan berita acara.',
    buttonLabel: 'Buat Berita Acara',
    icon: <FileCheck2 className="w-4 h-4" />,
    prefix: 'BA',
  },
  'notulen-rapat': {
    title: 'Notulen Rapat',
    desc: 'Catat hasil pembahasan dan keputusan rapat.',
    buttonLabel: 'Buat Notulen Rapat',
    icon: <ClipboardList className="w-4 h-4" />,
    prefix: 'NOT',
  },
};

export function ESekretarisScreen({
  identitas,
  activeModule,
  onChangeModule,
  logs,
  onAddLog,
}: ESekretarisScreenProps) {
  const [query, setQuery] = useState('');
  const [selectedDoc, setSelectedDoc] = useState<SecretaryLogItem | null>(null);
  const [openCreate, setOpenCreate] = useState(false);

  // Create form state
  const [formNomor, setFormNomor] = useState('');
  const [formTanggal, setFormTanggal] = useState('2026-11-25');
  const [formJudul, setFormJudul] = useState('');
  const [formPihak, setFormPihak] = useState('');
  const [formRingkasan, setFormRingkasan] = useState('');
  const [formDetail, setFormDetail] = useState('');
  const [formLampiran, setFormLampiran] = useState('');
  const [formPemimpin, setFormPemimpin] = useState(identitas.ketuaRT);
  const [formHadir, setFormHadir] = useState('8');
  const [formKeputusan, setFormKeputusan] = useState('');

  const meta = MODULE_META[activeModule];

  const moduleLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs
      .filter((l) => l.type === activeModule)
      .filter((l) =>
        !q
          ? true
          : l.judul.toLowerCase().includes(q) ||
            l.nomor.toLowerCase().includes(q) ||
            l.pihakTerkait.toLowerCase().includes(q)
      );
  }, [logs, activeModule, query]);

  function openNewModal() {
    const nextIdx = String(logs.filter((l) => l.type === activeModule).length + 12).padStart(3, '0');
    setFormNomor(`${meta.prefix}-${nextIdx}/RT03/RW05/HM/XI/2026`);
    setFormJudul('');
    setFormPihak('');
    setFormRingkasan('');
    setFormDetail('');
    setFormLampiran('');
    setFormKeputusan('');
    setOpenCreate(true);
  }

  function handleSaveDoc(e: React.FormEvent) {
    e.preventDefault();
    if (!formJudul.trim()) return;

    const keputusanList = formKeputusan
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const newItem: SecretaryLogItem = {
      id: `sec-${Date.now()}`,
      type: activeModule,
      nomor: formNomor.trim(),
      tanggal: formTanggal,
      judul: formJudul.trim(),
      pihakTerkait: formPihak.trim() || 'Pengurus & Warga RT 03',
      ringkasan: formRingkasan.trim() || formJudul.trim(),
      detail: formDetail.trim() || formRingkasan.trim() || formJudul.trim(),
      status:
        activeModule === 'surat-masuk'
          ? 'Didisposisi'
          : activeModule === 'surat-keluar'
          ? 'Terkirim'
          : 'Selesai',
      lampiranNama: formLampiran || undefined,
      pemimpinRapat: activeModule === 'notulen-rapat' ? formPemimpin : undefined,
      jumlahHadir: activeModule === 'notulen-rapat' ? Number(formHadir) || 5 : undefined,
      keputusan: activeModule === 'notulen-rapat' && keputusanList.length > 0 ? keputusanList : undefined,
      dicatatOleh: identitas.sekretaris,
    };

    onAddLog(newItem);
    setOpenCreate(false);
    setSelectedDoc(newItem);
  }

  return (
    <div className="space-y-4">
      {/* Header e-SEKRETARIS RT 03 */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[#0B3568] dark:text-[#6FA9F2]">
            e-SEKRETARIS RT 03 · 4 Modul Administrasi
          </p>
          <h1 className="font-display text-2xl font-bold text-[#0E1B2E] dark:text-[#ECF2FA]">
            {meta.title}
          </h1>
          <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-0.5">
            {meta.desc} Tersinkronisasi langsung dengan <span className="font-mono-tabular">secretaryLogs</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewModal}
          className="hidden md:inline-flex items-center gap-2 px-4 py-2.5 rounded-[14px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] text-sm font-semibold compose-pressable whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{meta.buttonLabel}</span>
        </button>
      </div>

      {/* 4 Modul Jetpack Compose Tab Chips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(Object.keys(MODULE_META) as SecretaryDocType[]).map((key) => {
          const item = MODULE_META[key];
          const count = logs.filter((l) => l.type === key).length;
          const active = activeModule === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChangeModule(key)}
              className={`min-h-[48px] px-3.5 py-2.5 rounded-[16px] text-left flex items-center justify-between gap-2 transition-colors compose-pressable ${
                active
                  ? 'bg-[#0B3568] dark:bg-[#144B8E] text-white'
                  : 'bg-white dark:bg-[#101B2B] border border-[#DCE5F2] dark:border-[#1E314A] text-[#0E1B2E] dark:text-[#ECF2FA]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="shrink-0">{item.icon}</span>
                <span className="text-xs font-bold truncate">{item.title}</span>
              </div>
              <span
                className={`font-mono-tabular text-xs font-bold px-2 py-0.5 rounded-full ${
                  active ? 'bg-white/20 text-white' : 'bg-[#EEF3FA] dark:bg-[#19283E]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#5A726E] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Cari nomor atau perihal ${meta.title.toLowerCase()}...`}
          className="w-full min-h-[46px] pl-11 pr-4 rounded-full bg-white dark:bg-[#101B2B] border border-[#CBD5E1] dark:border-[#243954] text-sm"
        />
      </div>

      {/* Document List */}
      <ComposeSurfaceCard className="divide-y divide-[#E4EBF4] dark:divide-[#1E314A] overflow-hidden">
        {moduleLogs.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-semibold">Belum ada arsip {meta.title}</p>
            <button
              type="button"
              onClick={openNewModal}
              className="text-xs font-bold text-[#0B3568] dark:text-[#6FA9F2] underline"
            >
              + {meta.buttonLabel} pertama
            </button>
          </div>
        ) : (
          moduleLogs.map((doc) => (
            <button
              key={doc.id}
              type="button"
              onClick={() => setSelectedDoc(doc)}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F4F8FD] dark:hover:bg-[#152336] transition-colors compose-pressable"
            >
              <div className="min-w-0 space-y-1">
                <p className="font-mono-tabular text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
                  {doc.nomor} · {formatTanggalIndo(doc.tanggal)} · {doc.status}
                </p>
                <h3 className="text-sm font-bold text-[#0E1B2E] dark:text-[#ECF2FA]">
                  {doc.judul}
                </h3>
                <p className="text-xs text-[#475569] dark:text-[#9CB0C9] line-clamp-2">
                  {doc.pihakTerkait} — {doc.ringkasan}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-[#64748B] shrink-0" />
            </button>
          ))
        )}
      </ComposeSurfaceCard>

      {/* Mobile FAB */}
      <button
        type="button"
        onClick={openNewModal}
        className="md:hidden fixed bottom-20 right-4 z-30 h-14 px-4 rounded-[16px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] shadow-lg flex items-center gap-2 font-semibold text-sm compose-pressable"
      >
        <Plus className="w-5 h-5" />
        <span>{meta.title}</span>
      </button>

      {/* Document Preview & Print BottomSheet */}
      <ComposeModalBottomSheet
        open={Boolean(selectedDoc)}
        onClose={() => setSelectedDoc(null)}
        title={selectedDoc?.judul ?? ''}
        subtitle={selectedDoc?.nomor}
        footer={
          <button
            type="button"
            onClick={() => window.print()}
            className="w-full min-h-[44px] rounded-[12px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak / Simpan PDF</span>
          </button>
        }
      >
        {selectedDoc && (
          <div className="rounded-[18px] border border-[#DCE5F2] dark:border-[#1E314A] bg-[#FCFDFC] dark:bg-[#0D1624] p-5 space-y-4 text-xs">
            <div className="flex items-center gap-3 pb-3 border-b-2 border-[#0B3568] dark:border-[#6FA9F2]">
              <LokawargaCrest className="w-9 h-9 shrink-0" />
              <div>
                <p className="font-bold text-sm">
                  e-SEKRETARIS RT {identitas.rt} / RW {identitas.rw} {identitas.perumahan.toUpperCase()}
                </p>
                <p className="text-[#5B6E87] dark:text-[#9CB0C9]">
                  Kel. {identitas.kelurahan} · Kec. {identitas.kecamatan} · {identitas.kota}
                </p>
              </div>
            </div>

            <div className="space-y-1">
              <p className="font-bold text-sm uppercase">{MODULE_META[selectedDoc.type].title}</p>
              <p className="font-mono-tabular text-[#5B6E87] dark:text-[#9CB0C9]">
                Nomor: {selectedDoc.nomor} · {formatTanggalPanjang(selectedDoc.tanggal)}
              </p>
            </div>

            <div className="rounded-[14px] bg-[#EEF3FA] dark:bg-[#101B2B] p-3.5 space-y-1.5">
              <p>
                <span className="text-[#5B6E87] dark:text-[#9CB0C9]">Pihak Terkait: </span>
                <span className="font-semibold">{selectedDoc.pihakTerkait}</span>
              </p>
              {selectedDoc.pemimpinRapat && (
                <p>
                  <span className="text-[#5B6E87] dark:text-[#9CB0C9]">Pemimpin Rapat: </span>
                  <span className="font-semibold">{selectedDoc.pemimpinRapat} ({selectedDoc.jumlahHadir} hadir)</span>
                </p>
              )}
              {selectedDoc.lampiranNama && (
                <p>
                  <span className="text-[#5B6E87] dark:text-[#9CB0C9]">Lampiran: </span>
                  <span className="font-mono-tabular font-semibold">{selectedDoc.lampiranNama}</span>
                </p>
              )}
            </div>

            <p className="leading-relaxed text-sm text-[#2D403D] dark:text-[#C5D8D4]">
              {selectedDoc.detail}
            </p>

            {selectedDoc.keputusan && selectedDoc.keputusan.length > 0 && (
              <div className="space-y-1.5">
                <p className="font-bold">Keputusan Rapat:</p>
                <ol className="list-decimal pl-4 space-y-1 text-[#2D403D] dark:text-[#C5D8D4]">
                  {selectedDoc.keputusan.map((k, idx) => (
                    <li key={idx}>{k}</li>
                  ))}
                </ol>
              </div>
            )}

            <div className="flex justify-between pt-3 border-t border-[#E4EBF4] dark:border-[#1E314A] text-[11px] text-[#5B6E87] dark:text-[#9CB0C9]">
              <span>Dicatat oleh: {selectedDoc.dicatatOleh}</span>
              <span>Status: {selectedDoc.status}</span>
            </div>
          </div>
        )}
      </ComposeModalBottomSheet>

      {/* Create e-Sekretaris Document BottomSheet */}
      <ComposeModalBottomSheet
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        title={meta.buttonLabel}
        subtitle={`e-SEKRETARIS RT ${identitas.rt} / RW ${identitas.rw}`}
      >
        <form onSubmit={handleSaveDoc} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Nomor Dokumen</label>
              <input
                value={formNomor}
                onChange={(e) => setFormNomor(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-xs font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Tanggal</label>
              <input
                type="date"
                value={formTanggal}
                onChange={(e) => setFormTanggal(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm font-mono-tabular"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Perihal / Judul Dokumen *</label>
            <input
              required
              value={formJudul}
              onChange={(e) => setFormJudul(e.target.value)}
              placeholder={`Judul ${meta.title.toLowerCase()}...`}
              className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              {activeModule === 'surat-masuk' ? 'Pengirim / Instansi' : activeModule === 'surat-keluar' ? 'Tujuan Surat' : 'Pihak Terkait / Peserta'}
            </label>
            <input
              value={formPihak}
              onChange={(e) => setFormPihak(e.target.value)}
              placeholder="Contoh: Kelurahan Drajat / Warga Blok A-B"
              className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
          </div>

          {activeModule === 'notulen-rapat' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Pemimpin Rapat</label>
                <input
                  value={formPemimpin}
                  onChange={(e) => setFormPemimpin(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Jumlah Hadir</label>
                <input
                  type="number"
                  value={formHadir}
                  onChange={(e) => setFormHadir(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm font-mono-tabular"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold mb-1">Isi / Pembahasan Lengkap *</label>
            <textarea
              required
              rows={3}
              value={formDetail}
              onChange={(e) => {
                setFormDetail(e.target.value);
                setFormRingkasan(e.target.value.slice(0, 120));
              }}
              placeholder="Tuliskan isi ringkasan atau uraian lengkap dokumen..."
              className="w-full p-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
          </div>

          {activeModule === 'notulen-rapat' && (
            <div>
              <label className="block text-xs font-semibold mb-1">Keputusan Rapat (pisahkan per baris)</label>
              <textarea
                rows={2}
                value={formKeputusan}
                onChange={(e) => setFormKeputusan(e.target.value)}
                placeholder="1. Keputusan pertama&#10;2. Keputusan kedua"
                className="w-full p-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
              />
            </div>
          )}

          {activeModule === 'surat-masuk' && (
            <div>
              <label className="block text-xs font-semibold mb-1">Unggah Berkas Scan / PDF (opsional)</label>
              <label className="min-h-[44px] px-3.5 rounded-[12px] border border-dashed border-[#0B3568]/40 dark:border-[#6FA9F2]/40 flex items-center gap-2 text-xs font-medium cursor-pointer hover:bg-[#EEF3FA] dark:hover:bg-[#19283E]">
                <Upload className="w-4 h-4 shrink-0" />
                <span className="truncate">{formLampiran || 'Pilih file PDF / Foto surat...'}</span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => setFormLampiran(e.target.files?.[0]?.name ?? '')}
                />
              </label>
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-[14px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] font-semibold text-sm compose-pressable"
          >
            Simpan ke e-Sekretaris & secretaryLogs
          </button>
        </form>
      </ComposeModalBottomSheet>
    </div>
  );
}
