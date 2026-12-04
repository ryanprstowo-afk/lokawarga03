import React, { useState } from 'react';
import { Phone, Plus, Shield } from 'lucide-react';
import type { IdentitasRT, PengurusRT } from '../../types/lokawarga';
import { ComposeModalBottomSheet, ComposeSurfaceCard } from '../compose/Material3Primitives';

interface KepengurusanScreenProps {
  identitas: IdentitasRT;
  pengurusList: PengurusRT[];
  onAddPengurus: (p: PengurusRT) => void;
  onSendWhatsApp: (phone: string, nama: string, text: string) => void;
}

export function KepengurusanScreen({
  identitas,
  pengurusList,
  onAddPengurus,
  onSendWhatsApp,
}: KepengurusanScreenProps) {
  const [openAdd, setOpenAdd] = useState(false);
  const [jabatan, setJabatan] = useState('');
  const [nama, setNama] = useState('');
  const [blok, setBlok] = useState('Blok A');
  const [telepon, setTelepon] = useState('');
  const [tugasPokok, setTugasPokok] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!jabatan.trim() || !nama.trim()) return;
    onAddPengurus({
      id: `peng-${Date.now()}`,
      jabatan: jabatan.trim(),
      nama: nama.trim(),
      periode: '2024 – 2029',
      telepon: telepon.trim() || '081200000000',
      blok: blok.trim(),
      tugasPokok: tugasPokok.trim() || 'Membantu koordinasi warga RT 03 / RW 05 Harapan Mulya.',
    });
    setJabatan('');
    setNama('');
    setTelepon('');
    setTugasPokok('');
    setOpenAdd(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0E1B2E] dark:text-[#ECF2FA]">
            Kepengurusan RT {identitas.rt} / RW {identitas.rw}
          </h1>
          <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-0.5">
            Struktur Pengurus {identitas.perumahan} · Kel. {identitas.kelurahan}, Kec. {identitas.kecamatan}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpenAdd(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[14px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] text-sm font-semibold compose-pressable self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Pengurus</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {pengurusList.map((p) => (
          <ComposeSurfaceCard key={p.id} className="p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0B3568] dark:text-[#6FA9F2] inline-flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" />
                  <span>{p.jabatan}</span>
                </span>
                <span className="font-mono-tabular text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
                  {p.periode}
                </span>
              </div>

              <h2 className="text-base font-bold text-[#0E1B2E] dark:text-[#ECF2FA]">
                {p.nama}
              </h2>
              <p className="text-xs text-[#475569] dark:text-[#9CB0C9] leading-relaxed">
                {p.tugasPokok}
              </p>
            </div>

            <div className="pt-3 border-t border-[#E4EBF4] dark:border-[#1E314A] flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
                {p.blok} · {p.telepon}
              </span>
              <button
                type="button"
                onClick={() =>
                  onSendWhatsApp(
                    p.telepon,
                    p.nama,
                    `Assalamu'alaikum ${p.jabatan} (${p.nama}), koordinasi pengurus RT 03 / RW 05 Harapan Mulya.`
                  )
                }
                className="min-h-[38px] px-3 rounded-[10px] border border-[#CBD5E1] dark:border-[#243954] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EEF3FA] dark:hover:bg-[#19283E]"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Hubungi</span>
              </button>
            </div>
          </ComposeSurfaceCard>
        ))}
      </div>

      <ComposeModalBottomSheet
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        title="Tambah Anggota Pengurus RT 03"
        subtitle="Masa Bakti 2024 – 2029"
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold mb-1">Jabatan / Seksi *</label>
            <input
              required
              value={jabatan}
              onChange={(e) => setJabatan(e.target.value)}
              placeholder="Contoh: Seksi Kepemudaan & Olahraga"
              className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Nama Lengkap *</label>
            <input
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Blok / Rumah</label>
              <input
                value={blok}
                onChange={(e) => setBlok(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">No. WhatsApp</label>
              <input
                value={telepon}
                onChange={(e) => setTelepon(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm font-mono-tabular"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Tugas Pokok</label>
            <textarea
              rows={2}
              value={tugasPokok}
              onChange={(e) => setTugasPokok(e.target.value)}
              className="w-full p-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[48px] rounded-[14px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] font-semibold text-sm"
          >
            Simpan Pengurus
          </button>
        </form>
      </ComposeModalBottomSheet>
    </div>
  );
}
