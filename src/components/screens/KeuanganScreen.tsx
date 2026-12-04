import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Plus,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  IdentitasRT,
  JenisTransaksi,
  Keluarga,
  PembayaranIuran,
  TransaksiKas,
} from '../../types/lokawarga';
import { BULAN_LABELS } from '../../data/lokawargaSeed';
import {
  ComposeFilterChipRow,
  ComposeModalBottomSheet,
  ComposeSegmentedRow,
  ComposeSurfaceCard,
} from '../compose/Material3Primitives';
import { formatRupiah, formatTanggalIndo } from '../../utils/formatters';

interface KeuanganScreenProps {
  identitas: IdentitasRT;
  subTab: 'iuran' | 'kas';
  onChangeSubTab: (tab: 'iuran' | 'kas') => void;
  keluargaList: Keluarga[];
  iuranList: PembayaranIuran[];
  transaksiList: TransaksiKas[];
  onRecordIuran: (payment: PembayaranIuran) => void;
  onAddTransaksi: (trx: TransaksiKas) => void;
  onSendWhatsApp: (phone: string, nama: string, message: string) => void;
}

export function KeuanganScreen({
  identitas,
  subTab,
  onChangeSubTab,
  keluargaList,
  iuranList,
  transaksiList,
  onRecordIuran,
  onAddTransaksi,
  onSendWhatsApp,
}: KeuanganScreenProps) {
  const [selectedBulan, setSelectedBulan] = useState<string>('11');
  const [iuranFilter, setIuranFilter] = useState<'Semua' | 'Lunas' | 'Belum'>('Semua');
  const [kasFilter, setKasFilter] = useState<'Semua' | 'Pemasukan' | 'Pengeluaran'>('Semua');

  // Record Payment BottomSheet
  const [payTarget, setPayTarget] = useState<Keluarga | null>(null);
  const [payMetode, setPayMetode] = useState<PembayaranIuran['metode']>('QRIS Kas RT');
  const [payNominal, setPayNominal] = useState(String(identitas.iuranBulananStandar));

  // Add Kas Transaction BottomSheet
  const [openAddTrx, setOpenAddTrx] = useState(false);
  const [trxJenis, setTrxJenis] = useState<JenisTransaksi>('Pengeluaran');
  const [trxUraian, setTrxUraian] = useState('');
  const [trxKategori, setTrxKategori] = useState<TransaksiKas['kategori']>('Kebersihan');
  const [trxNominal, setTrxNominal] = useState('');
  const [trxPJ, setTrxPJ] = useState(identitas.bendahara);

  const bulanInfo = BULAN_LABELS.find((b) => b.key === selectedBulan) ?? BULAN_LABELS[10];
  const activeMonths = BULAN_LABELS.slice(8, 12); // Sep - Des 2026

  const paymentByKK = useMemo(() => {
    const map = new Map<string, PembayaranIuran>();
    iuranList
      .filter((p) => p.bulan === selectedBulan && p.tahun === 2026)
      .forEach((p) => map.set(p.keluargaId, p));
    return map;
  }, [iuranList, selectedBulan]);

  const lunasCount = paymentByKK.size;
  const totalTerkumpulBulan = Array.from(paymentByKK.values()).reduce(
    (s, p) => s + p.nominal,
    0
  );
  const targetBulan = keluargaList.length * identitas.iuranBulananStandar;
  const persenIuran = keluargaList.length > 0 ? Math.round((lunasCount / keluargaList.length) * 100) : 0;

  const filteredIuranKK = useMemo(() => {
    return keluargaList.filter((kk) => {
      const paid = paymentByKK.has(kk.id);
      if (iuranFilter === 'Lunas') return paid;
      if (iuranFilter === 'Belum') return !paid;
      return true;
    });
  }, [keluargaList, paymentByKK, iuranFilter]);

  // Kas RT Analytics
  const totalMasuk = transaksiList
    .filter((t) => t.jenis === 'Pemasukan')
    .reduce((s, t) => s + t.nominal, 0);
  const totalKeluar = transaksiList
    .filter((t) => t.jenis === 'Pengeluaran')
    .reduce((s, t) => s + t.nominal, 0);
  const saldoKas = identitas.saldoAwalTahun + totalMasuk - totalKeluar;

  const chartData = useMemo(() => {
    return activeMonths.map((m) => {
      const prefix = `2026-${m.key}`;
      const masuk = transaksiList
        .filter((t) => t.jenis === 'Pemasukan' && t.tanggal.startsWith(prefix))
        .reduce((s, t) => s + t.nominal, 0);
      const keluar = transaksiList
        .filter((t) => t.jenis === 'Pengeluaran' && t.tanggal.startsWith(prefix))
        .reduce((s, t) => s + t.nominal, 0);
      return {
        bulan: m.short,
        Pemasukan: masuk,
        Pengeluaran: keluar,
      };
    });
  }, [transaksiList, activeMonths]);

  const filteredTransaksi = useMemo(() => {
    return [...transaksiList]
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
      .filter((t) => (kasFilter === 'Semua' ? true : t.jenis === kasFilter));
  }, [transaksiList, kasFilter]);

  function handleConfirmIuran(e: React.FormEvent) {
    e.preventDefault();
    if (!payTarget) return;
    const nominal = Number(payNominal) || identitas.iuranBulananStandar;
    onRecordIuran({
      id: `pay-${payTarget.id}-${selectedBulan}-${Date.now()}`,
      keluargaId: payTarget.id,
      tahun: 2026,
      bulan: selectedBulan,
      nominal,
      tanggalBayar: '2026-11-25',
      metode: payMetode,
      dicatatOleh: identitas.bendahara,
    });
    setPayTarget(null);
  }

  function handleSaveTransaksi(e: React.FormEvent) {
    e.preventDefault();
    const nom = Number(trxNominal);
    if (!trxUraian.trim() || !nom) return;
    onAddTransaksi({
      id: `trx-${Date.now()}`,
      tanggal: '2026-11-25',
      uraian: trxUraian.trim(),
      kategori: trxKategori,
      jenis: trxJenis,
      nominal: nom,
      penanggungJawab: trxPJ.trim() || identitas.bendahara,
    });
    setTrxUraian('');
    setTrxNominal('');
    setOpenAddTrx(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0E1B2E] dark:text-[#ECF2FA]">
            {subTab === 'iuran' ? 'Iuran Bulanan Warga' : 'Keuangan RT (Buku Kas Umum)'}
          </h1>
          <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-0.5">
            Tarif standar {formatRupiah(identitas.iuranBulananStandar)}/KK · RT {identitas.rt} / RW {identitas.rw} {identitas.perumahan}
          </p>
        </div>

        <ComposeSegmentedRow
          options={[
            { value: 'iuran', label: 'Iuran Bulanan' },
            { value: 'kas', label: 'Keuangan RT' },
          ]}
          value={subTab}
          onChange={onChangeSubTab}
        />
      </div>

      {subTab === 'iuran' ? (
        <div className="space-y-4">
          <ComposeFilterChipRow
            options={activeMonths.map((m) => ({ value: m.key, label: `${m.long} 2026` }))}
            value={selectedBulan}
            onChange={setSelectedBulan}
          />

          <ComposeSurfaceCard tone="primary" className="p-5 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#D8E7FA]">
                  Realisasi Iuran {bulanInfo.long} 2026
                </p>
                <p className="font-mono-tabular text-2xl font-bold text-white mt-1">
                  {formatRupiah(totalTerkumpulBulan)}
                </p>
                <p className="text-xs text-[#D8E7FA] mt-1 font-mono-tabular">
                  Target {formatRupiah(targetBulan)} · {lunasCount} dari {keluargaList.length} KK lunas
                </p>
              </div>
              <span className="font-mono-tabular text-xl font-bold text-[#F6B737]">
                {persenIuran}%
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#6FA9F2] transition-all duration-300"
                style={{ width: `${persenIuran}%` }}
              />
            </div>
          </ComposeSurfaceCard>

          <ComposeFilterChipRow
            options={[
              { value: 'Semua', label: `Semua KK (${keluargaList.length})` },
              { value: 'Lunas', label: `Lunas (${lunasCount})` },
              { value: 'Belum', label: `Belum Bayar (${keluargaList.length - lunasCount})` },
            ]}
            value={iuranFilter}
            onChange={setIuranFilter}
          />

          <ComposeSurfaceCard className="divide-y divide-[#E4EBF4] dark:divide-[#1E314A] overflow-hidden">
            {filteredIuranKK.map((kk) => {
              const payment = paymentByKK.get(kk.id);
              const lunas = Boolean(payment);
              return (
                <div
                  key={kk.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-[#0E1B2E] dark:text-[#ECF2FA] truncate">
                        {kk.kepalaKeluarga}
                      </p>
                      <span className="text-xs font-mono-tabular text-[#5B6E87] dark:text-[#9CB0C9]">
                        {kk.noRumah}
                      </span>
                    </div>

                    {lunas && payment ? (
                      <p className="text-xs text-[#059669] dark:text-[#6FA9F2] inline-flex items-center gap-1.5 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Lunas · {formatRupiah(payment.nominal)} · {payment.metode} · {formatTanggalIndo(payment.tanggalBayar)}
                        </span>
                      </p>
                    ) : (
                      <p className="text-xs text-[#9C5C14] dark:text-[#F6B737] inline-flex items-center gap-1.5 font-medium">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Belum Bayar · Tagihan {formatRupiah(identitas.iuranBulananStandar)}
                        </span>
                      </p>
                    )}
                  </div>

                  {!lunas && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onSendWhatsApp(
                            kk.telepon,
                            kk.kepalaKeluarga,
                            `Assalamu'alaikum Bapak/Ibu ${kk.kepalaKeluarga} (Rumah ${kk.noRumah}), mengingatkan iuran warga RT 03 / RW 05 Harapan Mulya periode ${bulanInfo.long} 2026 sebesar ${formatRupiah(identitas.iuranBulananStandar)}. Terima kasih.`
                          )
                        }
                        className="min-h-[40px] px-3 py-1.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EEF3FA] dark:hover:bg-[#19283E] whitespace-nowrap compose-pressable"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Ingatkan WA</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPayNominal(String(identitas.iuranBulananStandar));
                          setPayTarget(kk);
                        }}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-[12px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] text-xs font-semibold whitespace-nowrap compose-pressable"
                      >
                        Catat Lunas
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </ComposeSurfaceCard>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <ComposeSurfaceCard tone="primary" className="p-4">
              <p className="text-xs text-[#D8E7FA]">Saldo Kas RT (Buku Kas Umum)</p>
              <p className="font-mono-tabular text-2xl font-bold text-white mt-1">
                {formatRupiah(saldoKas)}
              </p>
              <p className="text-xs text-[#D8E7FA] mt-1 font-mono-tabular">
                Saldo awal 2026: {formatRupiah(identitas.saldoAwalTahun)}
              </p>
            </ComposeSurfaceCard>

            <ComposeSurfaceCard className="p-4">
              <div className="flex items-center gap-1.5 text-xs text-[#059669] dark:text-[#6FA9F2] font-semibold">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Total Pemasukan</span>
              </div>
              <p className="font-mono-tabular text-xl font-bold mt-1">
                {formatRupiah(totalMasuk)}
              </p>
              <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-1">
                Iuran & Dana Stimulan
              </p>
            </ComposeSurfaceCard>

            <ComposeSurfaceCard className="p-4">
              <div className="flex items-center gap-1.5 text-xs text-[#9C5C14] dark:text-[#F6B737] font-semibold">
                <TrendingDown className="w-3.5 h-3.5" />
                <span>Total Pengeluaran</span>
              </div>
              <p className="font-mono-tabular text-xl font-bold mt-1">
                {formatRupiah(totalKeluar)}
              </p>
              <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-1">
                Operasional & Lingkungan RT
              </p>
            </ComposeSurfaceCard>
          </div>

          <ComposeSurfaceCard className="p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold">Arus Kas RT 03 · 2026</h2>
                <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9]">
                  Perbandingan pemasukan dan pengeluaran bulanan (Rupiah)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpenAddTrx(true)}
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] text-xs font-semibold compose-pressable"
              >
                <Plus className="w-4 h-4" />
                <span>Catat Transaksi</span>
              </button>
            </div>

            <div className="w-full h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                  <XAxis dataKey="bulan" tick={{ fontSize: 12 }} />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v) => `${Math.round(Number(v) / 1000)}rb`}
                  />
                  <Tooltip
                    formatter={(value) => formatRupiah(Number(value))}
                    contentStyle={{
                      borderRadius: '14px',
                      border: '1px solid #DCE5F2',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Pemasukan" fill="#0B3568" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Pengeluaran" fill="#C98A32" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ComposeSurfaceCard>

          <ComposeFilterChipRow
            options={[
              { value: 'Semua', label: `Semua Transaksi (${transaksiList.length})` },
              { value: 'Pemasukan', label: 'Pemasukan' },
              { value: 'Pengeluaran', label: 'Pengeluaran' },
            ]}
            value={kasFilter}
            onChange={setKasFilter}
          />

          <ComposeSurfaceCard className="divide-y divide-[#E4EBF4] dark:divide-[#1E314A] overflow-hidden">
            {filteredTransaksi.map((t) => {
              const isIn = t.jenis === 'Pemasukan';
              return (
                <div key={t.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-bold text-[#0E1B2E] dark:text-[#ECF2FA] truncate">
                      {t.uraian}
                    </p>
                    <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] truncate">
                      {t.kategori} · {formatTanggalIndo(t.tanggal)} · PJ: {t.penanggungJawab}
                    </p>
                  </div>
                  <p
                    className={`font-mono-tabular text-sm font-bold whitespace-nowrap shrink-0 ${
                      isIn
                        ? 'text-[#059669] dark:text-[#6FA9F2]'
                        : 'text-[#9C5C14] dark:text-[#F6B737]'
                    }`}
                  >
                    {isIn ? '+' : '-'} {formatRupiah(t.nominal)}
                  </p>
                </div>
              );
            })}
          </ComposeSurfaceCard>

          <button
            type="button"
            onClick={() => setOpenAddTrx(true)}
            className="md:hidden fixed bottom-20 right-4 z-30 h-14 px-4 rounded-[16px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] shadow-lg flex items-center gap-2 font-semibold text-sm compose-pressable"
          >
            <Plus className="w-5 h-5" />
            <span>Transaksi</span>
          </button>
        </div>
      )}

      {/* Catat Pembayaran Iuran Sheet */}
      <ComposeModalBottomSheet
        open={Boolean(payTarget)}
        onClose={() => setPayTarget(null)}
        title="Catat Pembayaran Iuran"
        subtitle={
          payTarget
            ? `${payTarget.kepalaKeluarga} (${payTarget.noRumah}) · ${bulanInfo.long} 2026`
            : ''
        }
      >
        <form onSubmit={handleConfirmIuran} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Nominal Iuran (Rp)</label>
            <input
              type="number"
              required
              value={payNominal}
              onChange={(e) => setPayNominal(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm font-mono-tabular"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Metode Pembayaran</label>
            <select
              value={payMetode}
              onChange={(e) => setPayMetode(e.target.value as PembayaranIuran['metode'])}
              className="w-full min-h-[44px] px-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-white dark:bg-[#101B2B] text-sm"
            >
              <option value="QRIS Kas RT">QRIS Kas RT</option>
              <option value="Transfer">Transfer Bank</option>
              <option value="Tunai">Tunai ke Bendahara</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-[14px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] font-semibold text-sm compose-pressable"
          >
            Simpan Status Lunas
          </button>
        </form>
      </ComposeModalBottomSheet>

      {/* Tambah Transaksi Kas Sheet */}
      <ComposeModalBottomSheet
        open={openAddTrx}
        onClose={() => setOpenAddTrx(false)}
        title="Catat Transaksi Kas RT"
        subtitle="Otomatis memperbarui saldo kas berjalan"
      >
        <form onSubmit={handleSaveTransaksi} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold mb-1">Jenis Transaksi</label>
            <div className="grid grid-cols-2 gap-2">
              {(['Pemasukan', 'Pengeluaran'] as JenisTransaksi[]).map((j) => (
                <button
                  key={j}
                  type="button"
                  onClick={() => setTrxJenis(j)}
                  className={`min-h-[44px] rounded-[12px] text-sm font-semibold border ${
                    trxJenis === j
                      ? 'bg-[#D8E7FA] dark:bg-[#144B8E] border-transparent text-[#062145] dark:text-[#D8E7FA]'
                      : 'border-[#CBD5E1] dark:border-[#243954]'
                  }`}
                >
                  {j}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Uraian Transaksi *</label>
            <input
              required
              value={trxUraian}
              onChange={(e) => setTrxUraian(e.target.value)}
              placeholder="Contoh: Pembelian lampu PJU gang Blok B"
              className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Kategori</label>
              <select
                value={trxKategori}
                onChange={(e) => setTrxKategori(e.target.value as TransaksiKas['kategori'])}
                className="w-full min-h-[44px] px-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-white dark:bg-[#101B2B] text-sm"
              >
                <option value="Iuran Warga">Iuran Warga</option>
                <option value="Bantuan Kelurahan">Bantuan Kelurahan</option>
                <option value="Kebersihan">Kebersihan</option>
                <option value="Keamanan">Keamanan</option>
                <option value="Infrastruktur">Infrastruktur</option>
                <option value="Sosial & Duka">Sosial & Duka</option>
                <option value="Operasional">Operasional</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Nominal (Rp) *</label>
              <input
                type="number"
                required
                value={trxNominal}
                onChange={(e) => setTrxNominal(e.target.value)}
                placeholder="150000"
                className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm font-mono-tabular"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Penanggung Jawab</label>
            <input
              value={trxPJ}
              onChange={(e) => setTrxPJ(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-[14px] bg-[#0B3568] dark:bg-[#6FA9F2] text-white dark:text-[#041E3F] font-semibold text-sm compose-pressable"
          >
            Simpan ke Buku Kas
          </button>
        </form>
      </ComposeModalBottomSheet>
    </div>
  );
}
