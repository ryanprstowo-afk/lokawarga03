import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  ChevronRight,
  FileSignature,
  FileText,
  Megaphone,
  Wallet,
} from 'lucide-react';
import type {
  AgendaKerja,
  IdentitasRT,
  Keluarga,
  LayananSurat,
  NavRoute,
  PembayaranIuran,
  PengaduanWarga,
  SecretaryLogItem,
  TransaksiKas,
} from '../../types/lokawarga';
import {
  ComposeFilterChipRow,
  ComposeSurfaceCard,
} from '../compose/Material3Primitives';
import { formatRupiah, formatTanggalIndo } from '../../utils/formatters';

interface AktivitasScreenProps {
  identitas: IdentitasRT;
  keluargaList: Keluarga[];
  iuranList: PembayaranIuran[];
  transaksiList: TransaksiKas[];
  secretaryLogs: SecretaryLogItem[];
  suratList: LayananSurat[];
  pengaduanList: PengaduanWarga[];
  agendaList: AgendaKerja[];
  onNavigate: (route: NavRoute) => void;
}

type AktivitasFilter = 'Semua' | 'Iuran & Kas' | 'e-Sekretaris' | 'Surat & Aduan' | 'Agenda';

interface ActivityEntry {
  id: string;
  group: Exclude<AktivitasFilter, 'Semua'>;
  title: string;
  subtitle: string;
  meta: string;
  badge: string;
  badgeTone: 'warning' | 'success' | 'info' | 'navy';
  route: NavRoute;
  sortDate: string;
}

export function AktivitasScreen({
  identitas,
  keluargaList,
  iuranList,
  transaksiList,
  secretaryLogs,
  suratList,
  pengaduanList,
  agendaList,
  onNavigate,
}: AktivitasScreenProps) {
  const [filter, setFilter] = useState<AktivitasFilter>('Semua');

  const activities = useMemo<ActivityEntry[]>(() => {
    const items: ActivityEntry[] = [];

    // 1. Unpaid Iuran November 2026
    const paidNov = new Set(
      iuranList.filter((i) => i.bulan === '11' && i.tahun === 2026).map((i) => i.keluargaId)
    );
    keluargaList
      .filter((kk) => !paidNov.has(kk.id))
      .forEach((kk) => {
        items.push({
          id: `unpaid-${kk.id}`,
          group: 'Iuran & Kas',
          title: `Tagihan Iuran Nov 2026 · ${kk.kepalaKeluarga}`,
          subtitle: `Rumah ${kk.noRumah} · ${formatRupiah(identitas.iuranBulananStandar)} belum dilunasi`,
          meta: 'Periode Nov 2026',
          badge: 'Menunggu Bayar',
          badgeTone: 'warning',
          route: 'iuran',
          sortDate: '2026-11-28',
        });
      });

    // 2. Transaksi Kas Terbaru
    transaksiList.slice(-4).forEach((trx) => {
      items.push({
        id: trx.id,
        group: 'Iuran & Kas',
        title: trx.uraian,
        subtitle: `${trx.kategori} · ${trx.penanggungJawab}`,
        meta: formatTanggalIndo(trx.tanggal),
        badge: `${trx.jenis === 'Pemasukan' ? '+' : '-'}${formatRupiah(trx.nominal)}`,
        badgeTone: trx.jenis === 'Pemasukan' ? 'success' : 'navy',
        route: 'keuangan',
        sortDate: trx.tanggal,
      });
    });

    // 3. e-Sekretaris Logs
    secretaryLogs.forEach((log) => {
      items.push({
        id: log.id,
        group: 'e-Sekretaris',
        title: log.judul,
        subtitle: `${log.nomor} · ${log.pihakTerkait}`,
        meta: formatTanggalIndo(log.tanggal),
        badge: log.status,
        badgeTone: 'info',
        route: log.type,
        sortDate: log.tanggal,
      });
    });

    // 4. Layanan Surat & Pengaduan Warga
    suratList.forEach((s) => {
      items.push({
        id: s.id,
        group: 'Surat & Aduan',
        title: `${s.jenisSurat} — ${s.namaPemohon}`,
        subtitle: `${s.nomorSurat} · ${s.keperluan}`,
        meta: formatTanggalIndo(s.tanggalAjuan),
        badge: s.status,
        badgeTone: s.status === 'Menunggu' ? 'warning' : 'success',
        route: 'layanan-surat',
        sortDate: s.tanggalAjuan,
      });
    });

    pengaduanList.forEach((p) => {
      items.push({
        id: p.id,
        group: 'Surat & Aduan',
        title: p.judul,
        subtitle: `${p.kategori} · ${p.lokasi} (${p.pelapor})`,
        meta: formatTanggalIndo(p.tanggal),
        badge: p.status,
        badgeTone: p.status === 'Selesai' ? 'success' : 'warning',
        route: 'pengaduan',
        sortDate: p.tanggal,
      });
    });

    // 5. Agenda Kegiatan
    agendaList.forEach((ag) => {
      items.push({
        id: ag.id,
        group: 'Agenda',
        title: ag.judul,
        subtitle: `${ag.waktu} · ${ag.lokasi}`,
        meta: formatTanggalIndo(ag.tanggal),
        badge: ag.status,
        badgeTone: ag.status === 'Mendatang' ? 'navy' : 'success',
        route: 'agenda',
        sortDate: ag.tanggal,
      });
    });

    return items.sort((a, b) => b.sortDate.localeCompare(a.sortDate));
  }, [
    identitas.iuranBulananStandar,
    keluargaList,
    iuranList,
    transaksiList,
    secretaryLogs,
    suratList,
    pengaduanList,
    agendaList,
  ]);

  const filtered = useMemo(() => {
    if (filter === 'Semua') return activities;
    return activities.filter((a) => a.group === filter);
  }, [activities, filter]);

  function getGroupIcon(group: ActivityEntry['group']) {
    switch (group) {
      case 'Iuran & Kas':
        return <Wallet className="w-5 h-5" />;
      case 'e-Sekretaris':
        return <FileSignature className="w-5 h-5" />;
      case 'Surat & Aduan':
        return <FileText className="w-5 h-5" />;
      case 'Agenda':
        return <CalendarDays className="w-5 h-5" />;
      default:
        return <Megaphone className="w-5 h-5" />;
    }
  }

  function getBadgeClasses(tone: ActivityEntry['badgeTone']) {
    switch (tone) {
      case 'warning':
        return 'bg-[#FEF3C7] dark:bg-[#443110] text-[#92400E] dark:text-[#FCD34D]';
      case 'success':
        return 'bg-[#DCFCE7] dark:bg-[#133A26] text-[#166534] dark:text-[#86EFAC]';
      case 'info':
        return 'bg-[#E0F2FE] dark:bg-[#13324A] text-[#0369A1] dark:text-[#7DD3FC]';
      default:
        return 'bg-[#E6EEF9] dark:bg-[#1A2D46] text-[#0B3568] dark:text-[#9FC2F5]';
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0E1B2E] dark:text-[#ECF2FA]">
          Aktivitas &amp; Riwayat RT 03
        </h1>
        <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-0.5">
          Pemantauan iuran bulanan, buku kas, arsip e-Sekretaris, surat, dan aduan warga
        </p>
      </div>

      <ComposeFilterChipRow
        options={[
          { value: 'Semua', label: `Semua (${activities.length})` },
          { value: 'Iuran & Kas', label: 'Iuran & Kas' },
          { value: 'e-Sekretaris', label: 'e-Sekretaris' },
          { value: 'Surat & Aduan', label: 'Surat & Aduan' },
          { value: 'Agenda', label: 'Agenda' },
        ]}
        value={filter}
        onChange={setFilter}
      />

      <ComposeSurfaceCard className="divide-y divide-[#E4EBF4] dark:divide-[#1E314A] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5B6E87] dark:text-[#9CB0C9] flex flex-col items-center gap-2">
            <AlertCircle className="w-6 h-6 opacity-60" />
            <span>Belum ada aktivitas pada kategori ini.</span>
          </div>
        ) : (
          filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.route)}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F4F8FD] dark:hover:bg-[#152336] transition-colors"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-[12px] bg-[#E8F0FA] dark:bg-[#1A2B42] text-[#0B3568] dark:text-[#7FB5F7] flex items-center justify-center shrink-0 mt-0.5">
                  {getGroupIcon(item.group)}
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-bold text-[#0E1B2E] dark:text-[#ECF2FA] truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] truncate">
                    {item.subtitle}
                  </p>
                  <p className="text-[11px] font-mono-tabular text-[#7A8EA8] dark:text-[#7E96B5]">
                    {item.group} · {item.meta}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold font-mono-tabular whitespace-nowrap ${getBadgeClasses(
                    item.badgeTone
                  )}`}
                >
                  {item.badge}
                </span>
                <ChevronRight className="w-4 h-4 text-[#7A8EA8]" />
              </div>
            </button>
          ))
        )}
      </ComposeSurfaceCard>
    </div>
  );
}
