import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Megaphone,
  MessageCircle,
  Plus,
  Wrench,
} from 'lucide-react';
import type { PengaduanWarga } from '../../types/lokawarga';
import {
  ComposeFilterChipRow,
  ComposeModalBottomSheet,
  ComposeSurfaceCard,
} from '../compose/Material3Primitives';
import { formatTanggalIndo } from '../../utils/formatters';

interface PengaduanScreenProps {
  pengaduanList: PengaduanWarga[];
  onAddPengaduan: (item: PengaduanWarga) => void;
  onUpdateStatus: (id: string, status: PengaduanWarga['status'], tanggapan?: string) => void;
}

export function PengaduanScreen({
  pengaduanList,
  onAddPengaduan,
  onUpdateStatus,
}: PengaduanScreenProps) {
  const [filter, setFilter] = useState<'Semua' | PengaduanWarga['status']>('Semua');
  const [openAdd, setOpenAdd] = useState(false);

  const [judul, setJudul] = useState('');
  const [kategori, setKategori] = useState<PengaduanWarga['kategori']>('Infrastruktur');
  const [lokasi, setLokasi] = useState('Gang Harapan 2 RT 03 RW 05');
  const [pelapor, setPelapor] = useState('Warga RT 03');
  const [deskripsi, setDeskripsi] = useState('');

  const filtered = useMemo(() => {
    if (filter === 'Semua') return pengaduanList;
    return pengaduanList.filter((p) => p.status === filter);
  }, [pengaduanList, filter]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!judul.trim() || !deskripsi.trim()) return;
    onAddPengaduan({
      id: `adu-${Date.now()}`,
      judul: judul.trim(),
      kategori,
      lokasi: lokasi.trim() || 'RT 03 RW 05 Harapan Mulya',
      pelapor: pelapor.trim() || 'Warga RT 03',
      tanggal: new Date().toISOString().slice(0, 10),
      deskripsi: deskripsi.trim(),
      status: 'Menunggu',
    });
    setJudul('');
    setDeskripsi('');
    setOpenAdd(false);
  }

  function getStatusBadge(status: PengaduanWarga['status']) {
    if (status === 'Selesai') {
      return (
        <span className="px-2.5 py-1 rounded-full bg-[#DCFCE7] dark:bg-[#133A26] text-[#166534] dark:text-[#86EFAC] text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Selesai</span>
        </span>
      );
    }
    if (status === 'Diproses') {
      return (
        <span className="px-2.5 py-1 rounded-full bg-[#E0F2FE] dark:bg-[#13324A] text-[#0369A1] dark:text-[#7DD3FC] text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap">
          <Wrench className="w-3.5 h-3.5" />
          <span>Diproses</span>
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full bg-[#FEF3C7] dark:bg-[#443110] text-[#92400E] dark:text-[#FCD34D] text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5" />
        <span>Menunggu</span>
      </span>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0E1B2E] dark:text-[#ECF2FA]">
            Pengaduan &amp; Aspirasi Warga
          </h1>
          <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-0.5">
            Pelaporan fasilitas lingkungan, kebersihan, keamanan, dan tindak lanjut pengurus RT 03
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpenAdd(true)}
          className="hidden md:inline-flex items-center gap-2 px-4 py-2.5 rounded-[14px] bg-[#0B3568] dark:bg-[#1E56A0] text-white text-xs font-bold compose-pressable"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Pengaduan</span>
        </button>
      </div>

      <ComposeFilterChipRow
        options={[
          { value: 'Semua', label: `Semua (${pengaduanList.length})` },
          { value: 'Menunggu', label: 'Menunggu' },
          { value: 'Diproses', label: 'Diproses' },
          { value: 'Selesai', label: 'Selesai' },
        ]}
        value={filter}
        onChange={setFilter}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {filtered.map((item) => (
          <ComposeSurfaceCard key={item.id} className="p-4 sm:p-5 flex flex-col justify-between gap-3.5">
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
                  <Megaphone className="w-3.5 h-3.5 text-[#EF4444]" />
                  <span className="font-bold text-[#0B3568] dark:text-[#7FB5F7]">{item.kategori}</span>
                  <span>·</span>
                  <span className="font-mono-tabular">{formatTanggalIndo(item.tanggal)}</span>
                </div>
                {getStatusBadge(item.status)}
              </div>

              <h2 className="text-base font-bold text-[#0E1B2E] dark:text-[#ECF2FA]">
                {item.judul}
              </h2>
              <p className="text-xs text-[#475569] dark:text-[#A3B6CE] leading-relaxed">
                {item.deskripsi}
              </p>

              <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#C2410C] shrink-0" />
                <span>{item.lokasi} · Pelapor: {item.pelapor}</span>
              </p>

              {item.tanggapanPengurus && (
                <div className="rounded-[12px] bg-[#F2F6FC] dark:bg-[#162438] p-3 text-xs text-[#233956] dark:text-[#C8DBF2] flex items-start gap-2">
                  <MessageCircle className="w-4 h-4 text-[#0B3568] dark:text-[#7FB5F7] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[11px] text-[#0B3568] dark:text-[#7FB5F7]">
                      Tanggapan Pengurus RT 03
                    </p>
                    <p className="mt-0.5">{item.tanggapanPengurus}</p>
                  </div>
                </div>
              )}
            </div>

            {item.status !== 'Selesai' && (
              <div className="pt-2 border-t border-[#E4EBF4] dark:border-[#1E314A] flex items-center gap-2">
                {item.status === 'Menunggu' && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateStatus(
                        item.id,
                        'Diproses',
                        'Laporan diterima dan sedang ditindaklanjuti pengurus RT 03.'
                      )
                    }
                    className="min-h-[38px] px-3 rounded-[10px] bg-[#E0F2FE] dark:bg-[#13324A] text-[#0369A1] dark:text-[#7DD3FC] text-xs font-bold compose-pressable"
                  >
                    Tandai Diproses
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    onUpdateStatus(
                      item.id,
                      'Selesai',
                      item.tanggapanPengurus || 'Sudah diselesaikan oleh tim RT 03.'
                    )
                  }
                  className="min-h-[38px] px-3 rounded-[10px] bg-[#DCFCE7] dark:bg-[#133A26] text-[#166534] dark:text-[#86EFAC] text-xs font-bold compose-pressable"
                >
                  Tandai Selesai
                </button>
              </div>
            )}
          </ComposeSurfaceCard>
        ))}
      </div>

      {/* Mobile FAB */}
      <button
        type="button"
        onClick={() => setOpenAdd(true)}
        className="md:hidden fixed bottom-20 right-4 z-30 h-14 px-4 rounded-[16px] bg-[#0B3568] dark:bg-[#1E56A0] text-white shadow-lg flex items-center gap-2 font-bold text-sm compose-pressable"
      >
        <Plus className="w-5 h-5" />
        <span>Pengaduan</span>
      </button>

      <ComposeModalBottomSheet
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        title="Buat Pengaduan Warga"
        subtitle="Sampaikan laporan atau usulan ke pengurus RT 03"
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold mb-1">Judul Laporan *</label>
            <input
              required
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Contoh: Lampu jalan gang redup"
              className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Kategori</label>
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value as PengaduanWarga['kategori'])}
                className="w-full min-h-[44px] px-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-white dark:bg-[#101B2B] text-sm"
              >
                <option value="Infrastruktur">Infrastruktur</option>
                <option value="Kebersihan">Kebersihan</option>
                <option value="Keamanan">Keamanan</option>
                <option value="Pelayanan">Pelayanan</option>
                <option value="Sosial">Sosial</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Pelapor</label>
              <input
                value={pelapor}
                onChange={(e) => setPelapor(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Lokasi</label>
            <input
              value={lokasi}
              onChange={(e) => setLokasi(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Detail Pengaduan *</label>
            <textarea
              required
              rows={3}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Jelaskan kondisi dan lokasi secara singkat..."
              className="w-full p-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[48px] rounded-[14px] bg-[#0B3568] dark:bg-[#1E56A0] text-white font-bold text-sm compose-pressable"
          >
            Kirim Pengaduan
          </button>
        </form>
      </ComposeModalBottomSheet>
    </div>
  );
}
