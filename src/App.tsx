import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  Users,
  UserCheck,
  Wallet,
  FileText,
  Layers,
  FileSignature,
  FileInput,
  FileOutput,
  FileCheck2,
  ClipboardList,
  BookOpenCheck,
  Megaphone,
  CalendarDays,
  Settings,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  Search,
  Eye,
  EyeOff,
  Send,
  ExternalLink,
  Copy,
  Check,
  Moon,
  Sun,
  Home,
  LayoutGrid,
  Clock,
  User,
  Bell,
  AlertCircle,
  MessageSquare,
  LogOut,
} from 'lucide-react';
import type {
  AgendaKerja,
  AnggotaKeluarga,
  AuthSession,
  BottomTab,
  GaleriSlide,
  Keluarga,
  LayananSurat,
  MandiriSubmissionPayload,
  NavRoute,
  PembayaranIuran,
  PengaduanWarga,
  PengumumanRT,
  PengurusRT,
  PilarKesejahteraan,
  SecretaryDocType,
  SecretaryLogItem,
  SimpanPinjamRecord,
  StatusSurat,
  TransaksiKas,
  UserRole,
} from './types/lokawarga';
import {
  IDENTITAS_RT,
  INITIAL_AGENDA,
  INITIAL_GALERI,
  INITIAL_IURAN,
  INITIAL_KELUARGA,
  INITIAL_PENGADUAN,
  INITIAL_PENGUMUMAN,
  INITIAL_PENGURUS,
  INITIAL_PILAR,
  INITIAL_SECRETARY_LOGS,
  INITIAL_SIMPAN_PINJAM,
  INITIAL_SURAT,
  INITIAL_TRANSAKSI,
} from './data/lokawargaSeed';
import {
  ComposeModalBottomSheet,
  ComposeSegmentedRow,
  ComposeSnackbar,
} from './components/compose/Material3Primitives';
import { LokawargaBrandMark } from './components/compose/LokawargaArtwork';
import { LoginPortalScreen } from './components/screens/LoginPortalScreen';
import { BerandaMobileScreen } from './components/screens/BerandaMobileScreen';
import { LayananHubScreen } from './components/screens/LayananHubScreen';
import { AktivitasScreen } from './components/screens/AktivitasScreen';
import { PengaduanScreen } from './components/screens/PengaduanScreen';
import { ProfilScreen } from './components/screens/ProfilScreen';
import { KepengurusanScreen } from './components/screens/KepengurusanScreen';
import { WargaScreen } from './components/screens/WargaScreen';
import { KeuanganScreen } from './components/screens/KeuanganScreen';
import { SuratScreen } from './components/screens/SuratScreen';
import { ESekretarisScreen } from './components/screens/ESekretarisScreen';
import { ProgramScreen } from './components/screens/ProgramScreen';
import { formatMonthYearCode, formatRupiah, formatTanggalIndo } from './utils/formatters';

const STORAGE_KEY = 'lokawarga_rt03_v2';
const SESSION_KEY = 'lokawarga_session_v1';

function loadInitialSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (parsed && parsed.displayName && parsed.role) return parsed;
  } catch {
    // ignore
  }
  return null;
}

interface StoredState {
  keluargaList: Keluarga[];
  pengurusList: PengurusRT[];
  iuranList: PembayaranIuran[];
  transaksiList: TransaksiKas[];
  suratList: LayananSurat[];
  secretaryLogs: SecretaryLogItem[];
  pilarList: PilarKesejahteraan[];
  simpanPinjamList: SimpanPinjamRecord[];
  agendaList: AgendaKerja[];
  pengumumanList: PengumumanRT[];
  pengaduanList: PengaduanWarga[];
  galeriSlides: GaleriSlide[];
}

function loadInitialState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredState>;
      if (Array.isArray(parsed.keluargaList) && parsed.keluargaList.length > 0) {
        return {
          keluargaList: parsed.keluargaList,
          pengurusList: parsed.pengurusList ?? INITIAL_PENGURUS,
          iuranList: parsed.iuranList ?? INITIAL_IURAN,
          transaksiList: parsed.transaksiList ?? INITIAL_TRANSAKSI,
          suratList: parsed.suratList ?? INITIAL_SURAT,
          secretaryLogs: parsed.secretaryLogs ?? INITIAL_SECRETARY_LOGS,
          pilarList: parsed.pilarList ?? INITIAL_PILAR,
          simpanPinjamList: parsed.simpanPinjamList ?? INITIAL_SIMPAN_PINJAM,
          agendaList: parsed.agendaList ?? INITIAL_AGENDA,
          pengumumanList: parsed.pengumumanList ?? INITIAL_PENGUMUMAN,
          pengaduanList: parsed.pengaduanList ?? INITIAL_PENGADUAN,
          galeriSlides:
            Array.isArray(parsed.galeriSlides) &&
            parsed.galeriSlides[0]?.kategori === 'LAYANAN DIGITAL'
              ? parsed.galeriSlides
              : INITIAL_GALERI,
        };
      }
    }
  } catch {
    // Fallback to seed data
  }
  return {
    keluargaList: INITIAL_KELUARGA,
    pengurusList: INITIAL_PENGURUS,
    iuranList: INITIAL_IURAN,
    transaksiList: INITIAL_TRANSAKSI,
    suratList: INITIAL_SURAT,
    secretaryLogs: INITIAL_SECRETARY_LOGS,
    pilarList: INITIAL_PILAR,
    simpanPinjamList: INITIAL_SIMPAN_PINJAM,
    agendaList: INITIAL_AGENDA,
    pengumumanList: INITIAL_PENGUMUMAN,
    pengaduanList: INITIAL_PENGADUAN,
    galeriSlides: INITIAL_GALERI,
  };
}

const ROUTE_TITLES: Record<NavRoute, string> = {
  dashboard: 'Beranda',
  layanan: 'Semua Layanan',
  aktivitas: 'Aktivitas RT 03',
  profil: 'Profil & Peran',
  kepengurusan: 'e-Ketua RT · Kepengurusan',
  keluarga: 'Database Keluarga',
  warga: 'Data Warga',
  iuran: 'KASPIN & Iuran Bulanan',
  'layanan-surat': 'Layanan Surat',
  'pilar-simpan-pinjam': 'Program 6 Pilar & Simpan Pinjam',
  'surat-masuk': 'e-Sekretaris · Surat Masuk',
  'surat-keluar': 'e-Sekretaris · Surat Keluar',
  'berita-acara': 'e-Sekretaris · Berita Acara',
  'notulen-rapat': 'e-Sekretaris · Notulen Rapat',
  keuangan: 'Keuangan RT',
  pengumuman: 'Pengumuman',
  agenda: 'Agenda RT',
  pengaduan: 'Pengaduan Warga',
  pengaturan: 'Pengaturan Sistem',
};

interface ChatMsg {
  id: string;
  sender: 'asisten' | 'user';
  text: string;
  modeLabel?: string;
}

export default function App() {
  const [data, setData] = useState<StoredState>(loadInitialState);
  const [session, setSession] = useState<AuthSession | null>(loadInitialSession);
  const [activeRoute, setActiveRoute] = useState<NavRoute>('dashboard');
  const [eSekretarisOpen, setESekretarisOpen] = useState(true);

  const [role, setRole] = useState<UserRole>(() => loadInitialSession()?.role ?? 'Sekretaris');
  const [globalShowNik, setGlobalShowNik] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('lokawarga_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [snackbar, setSnackbar] = useState<string | null>(null);

  // Notifications BottomSheet
  const [openNotifications, setOpenNotifications] = useState(false);

  // Asisten Portal RT 03 BottomSheet
  const [openAsisten, setOpenAsisten] = useState(false);
  const [assistantMode, setAssistantMode] = useState<'ai-lokal' | 'lokal'>('ai-lokal');
  const [assistantInput, setAssistantInput] = useState('');
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMsg[]>([
    {
      id: 'init-msg',
      sender: 'asisten',
      text: 'Halo! Saya Asisten Portal RT 03 Harapan Mulya. Tanyakan status iuran November 2026, saldo kas RT, agenda kerja bakti, atau arsip e-Sekretaris.',
      modeLabel: 'Lokal + AI',
    },
  ]);

  // Blast WA ModalBottomSheet
  const [openBlastWA, setOpenBlastWA] = useState(false);
  const [blastTargetGroup, setBlastTargetGroup] = useState<'belum-iuran' | 'semua-kk'>('belum-iuran');
  const [blastMessage, setBlastMessage] = useState(
    "Assalamu'alaikum Bapak/Ibu warga RT 03 / RW 05 Harapan Mulya, mengingatkan pelunasan iuran bulanan periode November 2026 sebesar Rp 30.000 dan kerja bakti hari Minggu pukul 08.00 WIB di Gang Harapan 2. Terima kasih."
  );
  const [blastSending, setBlastSending] = useState(false);

  // Single WhatsApp Direct Send Sheet
  const [waPreview, setWaPreview] = useState<{
    nama: string;
    phone: string;
    message: string;
    waLink: string;
  } | null>(null);
  const [copiedWA, setCopiedWA] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [session]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('lokawarga_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('lokawarga_theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    if (!snackbar) return;
    const timer = window.setTimeout(() => setSnackbar(null), 3500);
    return () => window.clearTimeout(timer);
  }, [snackbar]);

  // Dynamic Aggregates
  const iuranNovPaidIds = useMemo(
    () =>
      new Set(
        data.iuranList.filter((p) => p.bulan === '11' && p.tahun === 2026).map((p) => p.keluargaId)
      ),
    [data.iuranList]
  );
  const unpaidKeluarga = useMemo(
    () => data.keluargaList.filter((kk) => !iuranNovPaidIds.has(kk.id)),
    [data.keluargaList, iuranNovPaidIds]
  );
  const unpaidCount = unpaidKeluarga.length;
  const activeAgendaCount = data.agendaList.filter((a) => a.status === 'Mendatang').length;
  const suratPendingCount = data.suratList.filter((s) => s.status === 'Menunggu').length;

  const saldoKas = useMemo(() => {
    const masuk = data.transaksiList
      .filter((t) => t.jenis === 'Pemasukan')
      .reduce((s, t) => s + t.nominal, 0);
    const keluar = data.transaksiList
      .filter((t) => t.jenis === 'Pengeluaran')
      .reduce((s, t) => s + t.nominal, 0);
    return IDENTITAS_RT.saldoAwalTahun + masuk - keluar;
  }, [data.transaksiList]);

  // Global Quick Search Results
  const quickSearchMatches = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { label: string; sub: string; route: NavRoute }[] = [];

    (Object.keys(ROUTE_TITLES) as NavRoute[]).forEach((r) => {
      if (ROUTE_TITLES[r].toLowerCase().includes(q)) {
        results.push({ label: ROUTE_TITLES[r], sub: 'Menu Portal', route: r });
      }
    });

    data.keluargaList.forEach((kk) => {
      if (kk.kepalaKeluarga.toLowerCase().includes(q) || kk.noRumah.toLowerCase().includes(q)) {
        results.push({
          label: kk.kepalaKeluarga,
          sub: `KK Rumah ${kk.noRumah} · ${kk.anggota.length} Jiwa`,
          route: 'keluarga',
        });
      }
    });

    return results.slice(0, 6);
  }, [globalQuery, data.keluargaList]);

  function navigateTo(route: NavRoute) {
    setActiveRoute(route);
    setGlobalQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resolveActiveBottomTab(): BottomTab {
    if (activeRoute === 'dashboard') return 'beranda';
    if (activeRoute === 'aktivitas') return 'aktivitas';
    if (activeRoute === 'profil' || activeRoute === 'pengaturan') return 'profil';
    return 'layanan';
  }

  function handleMobileBack() {
    if (activeRoute === 'layanan' || activeRoute === 'aktivitas' || activeRoute === 'profil') {
      navigateTo('dashboard');
      return;
    }
    if (activeRoute === 'pengaturan') {
      navigateTo('profil');
      return;
    }
    navigateTo('layanan');
  }

  // Mutations
  function handleAddKeluarga(keluarga: Keluarga) {
    setData((prev) => ({
      ...prev,
      keluargaList: [keluarga, ...prev.keluargaList],
    }));
    setSnackbar(`Data KK ${keluarga.kepalaKeluarga} berhasil disimpan.`);
  }

  function handleAddAnggota(keluargaId: string, anggota: AnggotaKeluarga) {
    setData((prev) => ({
      ...prev,
      keluargaList: prev.keluargaList.map((kk) =>
        kk.id === keluargaId ? { ...kk, anggota: [...kk.anggota, anggota] } : kk
      ),
    }));
    setSnackbar(`${anggota.nama} ditambahkan ke data keluarga.`);
  }

  function handleAddPengurus(p: PengurusRT) {
    setData((prev) => ({ ...prev, pengurusList: [...prev.pengurusList, p] }));
    setSnackbar(`${p.nama} ditambahkan sebagai ${p.jabatan}.`);
  }

  function handleRecordIuran(payment: PembayaranIuran) {
    setData((prev) => {
      const kk = prev.keluargaList.find((k) => k.id === payment.keluargaId);
      const newTrx: TransaksiKas = {
        id: `trx-iuran-${Date.now()}`,
        tanggal: payment.tanggalBayar,
        uraian: `Iuran Bulan ${payment.bulan}/${payment.tahun} — ${kk?.kepalaKeluarga ?? 'Warga'} (${kk?.noRumah ?? ''})`,
        kategori: 'Iuran Warga',
        jenis: 'Pemasukan',
        nominal: payment.nominal,
        penanggungJawab: payment.dicatatOleh,
      };
      return {
        ...prev,
        iuranList: [...prev.iuranList, payment],
        transaksiList: [...prev.transaksiList, newTrx],
      };
    });
    setSnackbar('Pembayaran iuran dicatat dan masuk ke Buku Kas Umum.');
  }

  function handleAddTransaksi(trx: TransaksiKas) {
    setData((prev) => ({
      ...prev,
      transaksiList: [...prev.transaksiList, trx],
    }));
    setSnackbar(`Transaksi "${trx.uraian}" tersimpan.`);
  }

  function handleAddSurat(surat: LayananSurat) {
    setData((prev) => ({ ...prev, suratList: [surat, ...prev.suratList] }));
    setSnackbar(`Nomor surat ${surat.nomorSurat} diterbitkan.`);
  }

  function handleUpdateSuratStatus(suratId: string, status: StatusSurat) {
    setData((prev) => ({
      ...prev,
      suratList: prev.suratList.map((s) => (s.id === suratId ? { ...s, status } : s)),
    }));
    setSnackbar(`Status surat diperbarui menjadi ${status}.`);
  }

  function handleAddSecretaryLog(item: SecretaryLogItem) {
    setData((prev) => ({
      ...prev,
      secretaryLogs: [item, ...prev.secretaryLogs],
    }));
    setSnackbar(`Arsip ${item.nomor} tersimpan di e-Sekretaris RT 03.`);
  }

  function handleToggleProgramItem(pilarId: string, itemId: string) {
    setData((prev) => ({
      ...prev,
      pilarList: prev.pilarList.map((p) => {
        if (p.id !== pilarId) return p;
        const updatedProgram = p.program.map((item) =>
          item.id === itemId ? { ...item, selesai: !item.selesai } : item
        );
        const doneCount = updatedProgram.filter((i) => i.selesai).length;
        const pct = Math.round((doneCount / Math.max(1, updatedProgram.length)) * 100);
        return { ...p, program: updatedProgram, persentase: pct };
      }),
    }));
    setSnackbar('Capaian program pilar diperbarui.');
  }

  function handleAddSimpanWajib(id: string, amount: number) {
    setData((prev) => ({
      ...prev,
      simpanPinjamList: prev.simpanPinjamList.map((r) =>
        r.id === id ? { ...r, simpananWajib: r.simpananWajib + amount } : r
      ),
    }));
    setSnackbar('Setoran simpanan wajib tercatat.');
  }

  function handleAddPengumuman(p: PengumumanRT) {
    setData((prev) => ({ ...prev, pengumumanList: [p, ...prev.pengumumanList] }));
    setSnackbar('Pengumuman warga diterbitkan.');
  }

  function handleToggleHadir(agendaId: string) {
    setData((prev) => ({
      ...prev,
      agendaList: prev.agendaList.map((ag) => {
        if (ag.id !== agendaId) return ag;
        const nextHadir = !ag.konfirmasiHadir;
        return {
          ...ag,
          konfirmasiHadir: nextHadir,
          pesertaTercatat: Math.max(0, ag.pesertaTercatat + (nextHadir ? 1 : -1)),
        };
      }),
    }));
  }

  function handleAddAgenda(agenda: AgendaKerja) {
    setData((prev) => ({ ...prev, agendaList: [agenda, ...prev.agendaList] }));
    setSnackbar(`Agenda "${agenda.judul}" ditambahkan.`);
  }

  function handleAddPengaduan(item: PengaduanWarga) {
    setData((prev) => ({ ...prev, pengaduanList: [item, ...prev.pengaduanList] }));
    setSnackbar('Pengaduan warga berhasil dicatat.');
  }

  function handleUpdatePengaduanStatus(
    id: string,
    status: PengaduanWarga['status'],
    tanggapan?: string
  ) {
    setData((prev) => ({
      ...prev,
      pengaduanList: prev.pengaduanList.map((p) =>
        p.id === id
          ? { ...p, status, tanggapanPengurus: tanggapan ?? p.tanggapanPengurus }
          : p
      ),
    }));
    setSnackbar(`Status pengaduan diperbarui menjadi ${status}.`);
  }

  function handleLoginSuccess(nextSession: AuthSession) {
    setSession(nextSession);
    setRole(nextSession.role);
    setActiveRoute('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSnackbar(
      nextSession.userType === 'warga'
        ? `Selamat datang, ${nextSession.displayName}. Portal Warga RT 03 siap digunakan.`
        : `Autentikasi Pengurus berhasil (${nextSession.displayName}).`
    );
  }

  function handleLogout() {
    setSession(null);
    setActiveRoute('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSnackbar('Anda telah keluar ke halaman Login Portal LOKAWARGA.');
  }

  function handleMandiriSubmission(payload: MandiriSubmissionPayload) {
    const today = new Date().toISOString().slice(0, 10);
    const code = formatMonthYearCode(today);

    if (payload.jenisLayanan === 'surat-pengantar' || payload.jenisLayanan === 'surat-domisili') {
      const nextNum = String(data.suratList.length + 14).padStart(3, '0');
      const jenisLabel =
        payload.jenisLayanan === 'surat-domisili'
          ? 'Surat Keterangan Domisili'
          : 'Pengantar KTP / KK';
      const newSurat: LayananSurat = {
        id: `srt-mandiri-${Date.now()}`,
        nomorSurat: `${nextNum}/RT.${IDENTITAS_RT.rt}/RW.${IDENTITAS_RT.rw}/HM/${code}`,
        keluargaId: data.keluargaList[0]?.id ?? 'kk-01',
        namaPemohon: payload.namaPemohon,
        nikPemohon: 'Pendataan Mandiri',
        alamatPemohon: `${payload.alamatKeterangan} · WA ${payload.telepon}`,
        jenisSurat: jenisLabel,
        keperluan: payload.alamatKeterangan,
        tanggalAjuan: today,
        status: 'Menunggu',
      };
      setData((prev) => ({
        ...prev,
        suratList: [newSurat, ...prev.suratList],
      }));
      setSnackbar(
        `Pengajuan ${jenisLabel} (${newSurat.nomorSurat}) terkirim ke Sekretariat RT 03.`
      );
      return;
    }

    if (payload.jenisLayanan === 'kk-baru') {
      const newNum = String(data.secretaryLogs.length + 12).padStart(3, '0');
      const newLog: SecretaryLogItem = {
        id: `sec-mandiri-${Date.now()}`,
        type: 'surat-masuk',
        nomor: `${newNum}/SM/RT.${IDENTITAS_RT.rt}/HM/${code}`,
        tanggal: today,
        judul: `Pendataan Warga Baru / Pindah Masuk KK — ${payload.namaPemohon}`,
        pihakTerkait: `${payload.namaPemohon} (${payload.telepon})`,
        ringkasan: payload.alamatKeterangan,
        detail: `Pengajuan pendataan warga baru melalui Layanan Mandiri LOKAWARGA. Pemohon: ${payload.namaPemohon}, No. WA: ${payload.telepon}, Keterangan: ${payload.alamatKeterangan}.`,
        status: 'Didisposisi',
        dicatatOleh: 'Layanan Mandiri Warga',
      };
      setData((prev) => ({
        ...prev,
        secretaryLogs: [newLog, ...prev.secretaryLogs],
      }));
      setSnackbar(
        `Permohonan pendataan KK a.n. ${payload.namaPemohon} tercatat di e-Sekretaris RT 03.`
      );
      return;
    }

    const newAduan: PengaduanWarga = {
      id: `adu-mandiri-${Date.now()}`,
      judul: `Pemutakhiran Data Program 6 Pilar — ${payload.namaPemohon}`,
      kategori: 'Pelayanan',
      lokasi: `RT ${IDENTITAS_RT.rt} RW ${IDENTITAS_RT.rw}`,
      pelapor: `${payload.namaPemohon} (${payload.telepon})`,
      tanggal: today,
      deskripsi: payload.alamatKeterangan,
      status: 'Menunggu',
    };
    setData((prev) => ({
      ...prev,
      pengaduanList: [newAduan, ...prev.pengaduanList],
    }));
    setSnackbar('Pemutakhiran data Program 6 Pilar diteruskan ke Koordinator RT 03.');
  }

  // Local deterministic assistant answer
  function buildLocalAssistantAnswer(q: string): string {
    const lower = q.toLowerCase();
    const totalJiwa = data.keluargaList.reduce((s, kk) => s + kk.anggota.length, 0);

    if (lower.includes('iuran') || lower.includes('tunggak') || lower.includes('belum')) {
      if (unpaidKeluarga.length === 0) {
        return `Seluruh ${data.keluargaList.length} KK di RT 03 telah melunasi iuran periode November 2026.`;
      }
      return `Status Iuran November 2026: ${data.keluargaList.length - unpaidKeluarga.length}/${data.keluargaList.length} KK lunas. Belum melunasi: ${unpaidKeluarga
        .map((k) => `${k.kepalaKeluarga} (${k.noRumah})`)
        .join(', ')} sebesar ${formatRupiah(IDENTITAS_RT.iuranBulananStandar)}/KK.`;
    }
    if (lower.includes('kas') || lower.includes('saldo') || lower.includes('uang')) {
      return `Saldo Kas Umum RT 03 saat ini tercatat sebesar ${formatRupiah(saldoKas)} dari ${data.transaksiList.length} mutasi kas tercatat.`;
    }
    if (lower.includes('agenda') || lower.includes('kerja bakti') || lower.includes('kegiatan')) {
      const next = data.agendaList.find((a) => a.status === 'Mendatang') ?? data.agendaList[0];
      return next
        ? `Agenda terdekat: "${next.judul}" pada ${next.waktu} bertempat di ${next.lokasi} (${next.pesertaTercatat} warga terkonfirmasi).`
        : 'Belum ada agenda mendatang yang dijadwalkan.';
    }
    if (lower.includes('sekretaris') || lower.includes('surat') || lower.includes('notulen')) {
      return `Terdapat ${data.secretaryLogs.length} arsip di e-Sekretaris RT 03 (${data.secretaryLogs
        .slice(0, 3)
        .map((l) => l.nomor)
        .join(', ')}) dan ${data.suratList.length} permohonan Layanan Surat warga.`;
    }
    return `Ringkasan RT 03 / RW 05 Harapan Mulya: ${data.keluargaList.length} KK (${totalJiwa} Jiwa), Saldo Kas ${formatRupiah(
      saldoKas
    )}, ${unpaidCount} KK belum iuran Nov 2026, ${data.secretaryLogs.length} arsip e-Sekretaris, dan ${activeAgendaCount} agenda aktif.`;
  }

  async function handleAskAssistant(promptText?: string) {
    const q = (promptText ?? assistantInput).trim();
    if (!q || assistantLoading) return;
    setAssistantInput('');
    setChatHistory((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: q },
    ]);

    if (assistantMode === 'lokal') {
      const answer = buildLocalAssistantAnswer(q);
      setChatHistory((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, sender: 'asisten', text: answer, modeLabel: 'Lokal Cepat' },
      ]);
      return;
    }

    setAssistantLoading(true);
    try {
      const totalJiwa = data.keluargaList.reduce((s, kk) => s + kk.anggota.length, 0);
      const contextSummary = JSON.stringify({
        wilayah: `RT ${IDENTITAS_RT.rt} / RW ${IDENTITAS_RT.rw} ${IDENTITAS_RT.perumahan}, Kel. ${IDENTITAS_RT.kelurahan}, Kec. ${IDENTITAS_RT.kecamatan}, ${IDENTITAS_RT.kota}`,
        totalKK: data.keluargaList.length,
        totalJiwa,
        saldoKas,
        belumIuranNov2026: unpaidKeluarga.map((k) => `${k.kepalaKeluarga} (${k.noRumah})`),
        agendaMendatang: data.agendaList
          .filter((a) => a.status === 'Mendatang')
          .map((a) => `${a.judul} - ${a.waktu} di ${a.lokasi}`),
        secretaryLogs: data.secretaryLogs.map((l) => `${l.type}: ${l.nomor} (${l.judul})`),
        pengaduanAktif: data.pengaduanList.map((p) => `${p.judul} [${p.status}]`),
      });

      const resp = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, contextSummary }),
      });
      const json = await resp.json();
      if (resp.ok && json.ok && json.answer) {
        setChatHistory((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, sender: 'asisten', text: json.answer, modeLabel: 'AI Gemini' },
        ]);
      } else {
        const fallback = buildLocalAssistantAnswer(q);
        setChatHistory((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, sender: 'asisten', text: fallback, modeLabel: 'Lokal Cepat' },
        ]);
      }
    } catch {
      const fallback = buildLocalAssistantAnswer(q);
      setChatHistory((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, sender: 'asisten', text: fallback, modeLabel: 'Lokal Cepat' },
      ]);
    } finally {
      setAssistantLoading(false);
    }
  }

  async function handleSendWhatsApp(phone: string, nama: string, message: string) {
    try {
      const resp = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, message }),
      });
      const json = await resp.json();
      if (json.ok && json.mode === 'gateway') {
        setSnackbar(`Pesan WhatsApp ke ${nama} terkirim via ${json.provider}.`);
        return;
      }
      const waLink =
        json.waLink ||
        json.fallbackLink ||
        `https://wa.me/${phone.replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(
          message
        )}`;
      setCopiedWA(false);
      setWaPreview({ nama, phone, message, waLink });
    } catch {
      const normalized = phone.replace(/\D/g, '').replace(/^0/, '62');
      setCopiedWA(false);
      setWaPreview({
        nama,
        phone,
        message,
        waLink: `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`,
      });
    }
  }

  async function handleSendBlast(e: React.FormEvent) {
    e.preventDefault();
    const targets = blastTargetGroup === 'belum-iuran' ? unpaidKeluarga : data.keluargaList;
    if (targets.length === 0) {
      setSnackbar('Tidak ada penerima pada grup yang dipilih.');
      return;
    }
    setBlastSending(true);
    let sentGateway = 0;
    for (const kk of targets) {
      try {
        const resp = await fetch('/api/whatsapp/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: kk.telepon, message: blastMessage }),
        });
        const json = await resp.json();
        if (json.ok && json.mode === 'gateway') sentGateway += 1;
      } catch {
        // continue
      }
    }
    setBlastSending(false);
    setOpenBlastWA(false);

    if (sentGateway > 0) {
      setSnackbar(`Blast WA terkirim ke ${sentGateway} Kepala Keluarga via gateway.`);
    } else {
      const first = targets[0];
      handleSendWhatsApp(
        first.telepon,
        `${first.kepalaKeluarga} (+${targets.length - 1} lainnya)`,
        blastMessage
      );
    }
  }

  function handleResetDemo() {
    localStorage.removeItem(STORAGE_KEY);
    setData({
      keluargaList: INITIAL_KELUARGA,
      pengurusList: INITIAL_PENGURUS,
      iuranList: INITIAL_IURAN,
      transaksiList: INITIAL_TRANSAKSI,
      suratList: INITIAL_SURAT,
      secretaryLogs: INITIAL_SECRETARY_LOGS,
      pilarList: INITIAL_PILAR,
      simpanPinjamList: INITIAL_SIMPAN_PINJAM,
      agendaList: INITIAL_AGENDA,
      pengumumanList: INITIAL_PENGUMUMAN,
      pengaduanList: INITIAL_PENGADUAN,
      galeriSlides: INITIAL_GALERI,
    });
    setSnackbar('Data portal dikembalikan ke kondisi awal RT 03 / RW 05.');
  }

  const isESekretarisActive =
    activeRoute === 'surat-masuk' ||
    activeRoute === 'surat-keluar' ||
    activeRoute === 'berita-acara' ||
    activeRoute === 'notulen-rapat';

  const activeBottomTab = resolveActiveBottomTab();

  function renderDesktopSidebar() {
    const mainMenu: { id: NavRoute; label: string; icon: React.ReactNode; badge?: string }[] = [
      { id: 'dashboard', label: 'Beranda', icon: <LayoutDashboard className="w-4 h-4" /> },
      { id: 'layanan', label: 'Semua Layanan', icon: <LayoutGrid className="w-4 h-4" /> },
      { id: 'aktivitas', label: 'Aktivitas RT', icon: <Clock className="w-4 h-4" /> },
      { id: 'kepengurusan', label: 'e-Ketua RT / Pengurus', icon: <Building2 className="w-4 h-4" /> },
      { id: 'keluarga', label: 'Database Keluarga', icon: <Users className="w-4 h-4" /> },
      { id: 'warga', label: 'Data Warga', icon: <UserCheck className="w-4 h-4" /> },
      {
        id: 'iuran',
        label: 'KASPIN & Iuran Bulanan',
        icon: <Wallet className="w-4 h-4" />,
        badge: unpaidCount > 0 ? `${unpaidCount} Belum` : undefined,
      },
      { id: 'layanan-surat', label: 'Layanan Surat', icon: <FileText className="w-4 h-4" /> },
      { id: 'pilar-simpan-pinjam', label: 'Program 6 Pilar', icon: <Layers className="w-4 h-4" /> },
    ];

    const eSekretarisModules: {
      id: SecretaryDocType;
      label: string;
      desc: string;
      icon: React.ReactNode;
    }[] = [
      {
        id: 'surat-masuk',
        label: 'Surat Masuk',
        desc: 'Catat, unggah, dan simpan surat masuk.',
        icon: <FileInput className="w-4 h-4" />,
      },
      {
        id: 'surat-keluar',
        label: 'Surat Keluar',
        desc: 'Buat, beri nomor, cetak, dan simpan surat keluar.',
        icon: <FileOutput className="w-4 h-4" />,
      },
      {
        id: 'berita-acara',
        label: 'Berita Acara',
        desc: 'Buat dan simpan berita acara.',
        icon: <FileCheck2 className="w-4 h-4" />,
      },
      {
        id: 'notulen-rapat',
        label: 'Notulen Rapat',
        desc: 'Catat hasil pembahasan dan keputusan rapat.',
        icon: <ClipboardList className="w-4 h-4" />,
      },
    ];

    const infoMenu: { id: NavRoute; label: string; icon: React.ReactNode; badge?: string }[] = [
      { id: 'keuangan', label: 'Keuangan RT', icon: <BookOpenCheck className="w-4 h-4" /> },
      { id: 'pengaduan', label: 'Pengaduan Warga', icon: <Megaphone className="w-4 h-4" /> },
      { id: 'pengumuman', label: 'Pengumuman', icon: <Bell className="w-4 h-4" /> },
      {
        id: 'agenda',
        label: 'Agenda RT',
        icon: <CalendarDays className="w-4 h-4" />,
        badge: activeAgendaCount > 0 ? String(activeAgendaCount) : undefined,
      },
      { id: 'profil', label: 'Profil & Peran', icon: <User className="w-4 h-4" /> },
      { id: 'pengaturan', label: 'Pengaturan Sistem', icon: <Settings className="w-4 h-4" /> },
    ];

    return (
      <div className="flex flex-col h-full bg-[#07264D] text-white select-none">
        <div className="p-4 space-y-3 border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <LokawargaBrandMark className="w-10 h-9 shrink-0" />
            <div className="min-w-0">
              <p className="font-extrabold text-sm tracking-tight leading-tight">
                LOKA<span className="text-[#F6B737]">WARGA</span>
              </p>
              <p className="text-[10px] text-[#C6DCF7] truncate">
                RT {IDENTITAS_RT.rt} · RW {IDENTITAS_RT.rw} · {IDENTITAS_RT.perumahan}
              </p>
            </div>
          </div>

          <div className="rounded-[10px] bg-white/10 px-3 py-1.5 flex items-center justify-between text-[11px] font-mono-tabular">
            <span className="text-[#C6DCF7] truncate">{IDENTITAS_RT.domain}</span>
            <span className="font-bold text-[#F6B737]">RT {IDENTITAS_RT.rt}</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          <div className="space-y-1">
            <p className="px-2.5 text-[10px] font-bold tracking-wider text-[#9BBEE8]">
              MENU UTAMA
            </p>
            {mainMenu.map((item) => {
              const active = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full min-h-[38px] px-3 py-2 rounded-[12px] flex items-center justify-between gap-2 text-xs font-semibold transition-colors compose-pressable ${
                    active
                      ? 'bg-[#144B8E] text-white shadow-sm'
                      : 'text-[#DCEBFF] hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="shrink-0">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="px-2 py-0.5 rounded-full bg-[#F6B737] text-[#07264D] text-[10px] font-extrabold font-mono-tabular shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <p className="px-2.5 text-[10px] font-bold tracking-wider text-[#9BBEE8]">
              ADMINISTRASI &amp; INFORMASI
            </p>

            {/* e-SEKRETARIS RT 03 (4 Modul Accordion) */}
            <div className="rounded-[14px] bg-[#051B38] border border-white/10 overflow-hidden">
              <button
                type="button"
                onClick={() => setESekretarisOpen((o) => !o)}
                className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-white/5 transition-colors"
              >
                <span className="flex items-center gap-2 text-xs font-bold text-white min-w-0">
                  <FileSignature className="w-4 h-4 text-[#34D399] shrink-0" />
                  <span className="truncate">e-SEKRETARIS RT 03</span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-semibold">
                    4 Modul
                  </span>
                  {eSekretarisOpen ? (
                    <ChevronUp className="w-3.5 h-3.5 text-[#9BBEE8]" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-[#9BBEE8]" />
                  )}
                </span>
              </button>

              {eSekretarisOpen && (
                <div className="px-2 pb-2 space-y-1">
                  {eSekretarisModules.map((sub) => {
                    const subActive = activeRoute === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => navigateTo(sub.id)}
                        className={`w-full px-2.5 py-2 rounded-[10px] flex items-center justify-between gap-2 text-left transition-colors compose-pressable ${
                          subActive
                            ? 'bg-[#144B8E] text-white'
                            : 'text-[#DCEBFF] hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="mt-0.5 shrink-0 text-[#6EE7B7]">{sub.icon}</span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">{sub.label}</p>
                            <p className="text-[10px] text-[#9BBEE8] leading-snug line-clamp-2">
                              {sub.desc}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs text-[#9BBEE8] shrink-0">›</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {infoMenu.map((item) => {
              const active = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full min-h-[38px] px-3 py-2 rounded-[12px] flex items-center justify-between gap-2 text-xs font-semibold transition-colors compose-pressable ${
                    active
                      ? 'bg-[#144B8E] text-white shadow-sm'
                      : 'text-[#DCEBFF] hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="shrink-0">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="w-5 h-5 rounded-full bg-[#F6B737] text-[#07264D] text-[10px] font-extrabold font-mono-tabular flex items-center justify-center shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-3.5 border-t border-white/10 text-[11px] text-[#9BBEE8]">
          <p className="font-bold text-white">
            LOKAWARGA · RT {IDENTITAS_RT.rt} / RW {IDENTITAS_RT.rw}
          </p>
          <p>Kel. {IDENTITAS_RT.kelurahan}, Kec. {IDENTITAS_RT.kecamatan}</p>
        </div>
      </div>
    );
  }

  // Exact 4-Tab Mobile Bottom Navigation matching Beranda mockup
  const mobileTabs: {
    id: BottomTab;
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
  }[] = [
    {
      id: 'beranda',
      label: 'Beranda',
      icon: <Home className="w-5 h-5" />,
      onClick: () => navigateTo('dashboard'),
    },
    {
      id: 'layanan',
      label: 'Layanan',
      icon: <LayoutGrid className="w-5 h-5" />,
      onClick: () => navigateTo('layanan'),
    },
    {
      id: 'aktivitas',
      label: 'Aktivitas',
      icon: <Clock className="w-5 h-5" />,
      onClick: () => navigateTo('aktivitas'),
    },
    {
      id: 'profil',
      label: 'Profil',
      icon: <User className="w-5 h-5" />,
      onClick: () => navigateTo('profil'),
    },
  ];

  if (!session) {
    return (
      <>
        <LoginPortalScreen
          identitas={IDENTITAS_RT}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          keluargaList={data.keluargaList}
          suratList={data.suratList}
          onLoginSuccess={handleLoginSuccess}
          onSubmitMandiri={handleMandiriSubmission}
          onNotify={(msg) => setSnackbar(msg)}
        />
        <ComposeSnackbar message={snackbar} onDismiss={() => setSnackbar(null)} />
      </>
    );
  }

  return (
    <div className="min-h-[100dvh] flex bg-[#F2F5FA] dark:bg-[#09111C] text-[#0E1B2E] dark:text-[#ECF2FA]">
      {/* Desktop Permanent NavigationDrawer */}
      <aside className="hidden lg:block w-[260px] shrink-0 sticky top-0 h-[100dvh] no-print">
        {renderDesktopSidebar()}
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Desktop Top App Bar (always shown on lg+) & Mobile Sub-screen Back TopAppBar (hidden on mobile Beranda hero) */}
        <header
          className={`${
            activeRoute === 'dashboard' ? 'hidden lg:flex' : 'flex'
          } sticky top-0 z-30 h-14 px-3 sm:px-6 border-b border-[#E2E8F0] dark:border-[#1E314A] bg-white/95 dark:bg-[#101B2B]/95 backdrop-blur-md items-center justify-between gap-3 no-print`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={handleMobileBack}
              aria-label="Kembali"
              className="lg:hidden min-w-[40px] min-h-[40px] -ml-1 rounded-full flex items-center justify-center text-[#0B3568] dark:text-[#7FB5F7] hover:bg-[#EEF3FA] dark:hover:bg-[#19283D]"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="font-extrabold text-sm sm:text-base text-[#0E1B2E] dark:text-[#ECF2FA] truncate">
              {ROUTE_TITLES[activeRoute]}
            </span>
          </div>

          {/* Desktop Search */}
          <div className="hidden lg:block relative w-72 xl:w-80">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
              placeholder="Cari warga, KK, atau menu..."
              className="w-full h-9 pl-9 pr-3 rounded-full border border-[#CBD5E1] dark:border-[#243954] bg-[#F8FAFC] dark:bg-[#162438] text-xs focus:outline-none focus:ring-2 focus:ring-[#0B3568] dark:focus:ring-[#7FB5F7]"
            />
            {quickSearchMatches.length > 0 && (
              <div className="absolute left-0 right-0 top-11 rounded-[16px] bg-white dark:bg-[#101B2B] border border-[#E2E8F0] dark:border-[#1E314A] shadow-xl overflow-hidden z-50">
                {quickSearchMatches.map((res, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => navigateTo(res.route)}
                    className="w-full px-3.5 py-2.5 text-left hover:bg-[#F2F6FC] dark:hover:bg-[#162438] border-b last:border-b-0 border-[#E4EBF4] dark:border-[#1E314A]"
                  >
                    <p className="text-xs font-bold truncate">{res.label}</p>
                    <p className="text-[11px] text-[#5B6E87] dark:text-[#9CB0C9] truncate">
                      {res.sub}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <select
              aria-label="Pilih Peran"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="hidden sm:block h-9 px-2.5 rounded-[10px] border border-[#CBD5E1] dark:border-[#243954] bg-white dark:bg-[#162438] text-xs font-semibold"
            >
              <option value="Sekretaris">Sekretaris · Ryan Prastowo</option>
              <option value="Ketua RT">Ketua RT · H. Ahmad Fauzi</option>
              <option value="Bendahara">Bendahara · Hj. Siti Aminah</option>
              <option value="Warga">Warga · Pengamat</option>
            </select>

            <button
              type="button"
              onClick={() => setGlobalShowNik((v) => !v)}
              title={globalShowNik ? 'Sembunyikan NIK/KK' : 'Tampilkan NIK/KK'}
              className={`min-h-[36px] px-2.5 rounded-[10px] border text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap ${
                globalShowNik
                  ? 'bg-[#0B3568] border-transparent text-white'
                  : 'border-[#CBD5E1] dark:border-[#243954]'
              }`}
            >
              {globalShowNik ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>NIK</span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Ubah tema"
              className="min-w-[36px] min-h-[36px] rounded-[10px] border border-[#CBD5E1] dark:border-[#243954] flex items-center justify-center hover:bg-[#EEF3FA] dark:hover:bg-[#162438]"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#F6B737]" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => navigateTo('profil')}
              className="hidden sm:flex items-center gap-2 pl-1"
            >
              <div className="w-8 h-8 rounded-full bg-[#F6B737] text-[#07264D] text-xs font-extrabold flex items-center justify-center shrink-0">
                {session.displayName.slice(0, 2).toUpperCase()}
              </div>
              <div className="hidden xl:block text-left leading-tight">
                <p className="text-xs font-bold">{session.displayName}</p>
                <p className="text-[10px] text-[#5B6E87] dark:text-[#9CB0C9]">
                  {role} RT {IDENTITAS_RT.rt} · {IDENTITAS_RT.perumahan}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Keluar ke Halaman Login"
              aria-label="Keluar ke Halaman Login"
              className="hidden lg:inline-flex min-h-[36px] px-2.5 rounded-[10px] border border-[#CBD5E1] dark:border-[#243954] text-xs font-bold items-center gap-1.5 hover:bg-[#FEE2E2] hover:text-[#B91C1C] dark:hover:bg-[#3A1B1F] dark:hover:text-[#FCA5A5] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </header>

        {/* Active Screen Viewport */}
        <main
          className={`flex-1 w-full max-w-[1320px] mx-auto px-3.5 sm:px-6 ${
            activeRoute === 'dashboard' ? 'pt-0 lg:pt-5' : 'pt-4 sm:pt-5'
          } pb-24 lg:pb-8`}
        >
          {activeRoute === 'dashboard' && (
            <BerandaMobileScreen
              identitas={IDENTITAS_RT}
              role={role}
              session={session}
              darkMode={darkMode}
              keluargaList={data.keluargaList}
              iuranList={data.iuranList}
              transaksiList={data.transaksiList}
              secretaryLogs={data.secretaryLogs}
              agendaList={data.agendaList}
              pengumumanList={data.pengumumanList}
              pengaduanList={data.pengaduanList}
              galeriSlides={data.galeriSlides}
              onNavigate={navigateTo}
              onOpenNotifications={() => setOpenNotifications(true)}
              onOpenProfileSheet={() => navigateTo('profil')}
              onOpenBlastWA={() => setOpenBlastWA(true)}
              onOpenAsistenSheet={() => setOpenAsisten(true)}
              onToggleHadir={handleToggleHadir}
            />
          )}

          {activeRoute === 'layanan' && (
            <LayananHubScreen
              secretaryLogs={data.secretaryLogs}
              agendaList={data.agendaList}
              pengaduanList={data.pengaduanList}
              unpaidCount={unpaidCount}
              suratPendingCount={suratPendingCount}
              onNavigate={navigateTo}
              onOpenBlastWA={() => setOpenBlastWA(true)}
              onOpenAsistenSheet={() => setOpenAsisten(true)}
            />
          )}

          {activeRoute === 'aktivitas' && (
            <AktivitasScreen
              identitas={IDENTITAS_RT}
              keluargaList={data.keluargaList}
              iuranList={data.iuranList}
              transaksiList={data.transaksiList}
              secretaryLogs={data.secretaryLogs}
              suratList={data.suratList}
              pengaduanList={data.pengaduanList}
              agendaList={data.agendaList}
              onNavigate={navigateTo}
            />
          )}

          {activeRoute === 'profil' && (
            <ProfilScreen
              identitas={IDENTITAS_RT}
              role={role}
              session={session}
              onChangeRole={setRole}
              globalShowNik={globalShowNik}
              onToggleGlobalNik={() => setGlobalShowNik((v) => !v)}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((d) => !d)}
              onNavigate={navigateTo}
              onResetData={handleResetDemo}
              onLogout={handleLogout}
            />
          )}

          {activeRoute === 'pengaduan' && (
            <PengaduanScreen
              pengaduanList={data.pengaduanList}
              onAddPengaduan={handleAddPengaduan}
              onUpdateStatus={handleUpdatePengaduanStatus}
            />
          )}

          {activeRoute === 'kepengurusan' && (
            <KepengurusanScreen
              identitas={IDENTITAS_RT}
              pengurusList={data.pengurusList}
              onAddPengurus={handleAddPengurus}
              onSendWhatsApp={handleSendWhatsApp}
            />
          )}

          {(activeRoute === 'keluarga' || activeRoute === 'warga') && (
            <WargaScreen
              mode={activeRoute === 'warga' ? 'warga' : 'keluarga'}
              onChangeMode={(m) => navigateTo(m === 'warga' ? 'warga' : 'keluarga')}
              globalShowNik={globalShowNik}
              keluargaList={data.keluargaList}
              onAddKeluarga={handleAddKeluarga}
              onAddAnggota={handleAddAnggota}
              onSendWhatsApp={handleSendWhatsApp}
            />
          )}

          {(activeRoute === 'iuran' || activeRoute === 'keuangan') && (
            <KeuanganScreen
              identitas={IDENTITAS_RT}
              subTab={activeRoute === 'keuangan' ? 'kas' : 'iuran'}
              onChangeSubTab={(t) => navigateTo(t === 'kas' ? 'keuangan' : 'iuran')}
              keluargaList={data.keluargaList}
              iuranList={data.iuranList}
              transaksiList={data.transaksiList}
              onRecordIuran={handleRecordIuran}
              onAddTransaksi={handleAddTransaksi}
              onSendWhatsApp={handleSendWhatsApp}
            />
          )}

          {activeRoute === 'layanan-surat' && (
            <SuratScreen
              identitas={IDENTITAS_RT}
              keluargaList={data.keluargaList}
              suratList={data.suratList}
              onAddSurat={handleAddSurat}
              onUpdateStatus={handleUpdateSuratStatus}
            />
          )}

          {isESekretarisActive && (
            <ESekretarisScreen
              identitas={IDENTITAS_RT}
              activeModule={activeRoute as SecretaryDocType}
              onChangeModule={(m) => navigateTo(m)}
              logs={data.secretaryLogs}
              onAddLog={handleAddSecretaryLog}
            />
          )}

          {(activeRoute === 'pilar-simpan-pinjam' ||
            activeRoute === 'pengumuman' ||
            activeRoute === 'agenda' ||
            activeRoute === 'pengaturan') && (
            <ProgramScreen
              mode={activeRoute}
              identitas={IDENTITAS_RT}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((d) => !d)}
              onResetData={handleResetDemo}
              pilarList={data.pilarList}
              simpanPinjamList={data.simpanPinjamList}
              pengumumanList={data.pengumumanList}
              agendaList={data.agendaList}
              onToggleProgramItem={handleToggleProgramItem}
              onAddSimpanWajib={handleAddSimpanWajib}
              onAddPengumuman={handleAddPengumuman}
              onToggleHadir={handleToggleHadir}
              onAddAgenda={handleAddAgenda}
              onOpenBlastWA={() => setOpenBlastWA(true)}
            />
          )}
        </main>
      </div>

      {/* Mobile Jetpack Compose 4-Tab Bottom NavigationBar */}
      <nav
        aria-label="Navigasi Utama"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#101B2B]/95 backdrop-blur-md border-t border-[#E5E9F0] dark:border-[#1E314A] pb-safe no-print"
      >
        <div className="grid grid-cols-4 h-16 items-center px-2">
          {mobileTabs.map((tab) => {
            const active = activeBottomTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={tab.onClick}
                className="relative min-h-[52px] flex flex-col items-center justify-center gap-1 compose-pressable"
              >
                <span
                  className={
                    active
                      ? 'text-[#07264D] dark:text-[#6FA9F2]'
                      : 'text-[#64748B] dark:text-[#8CA2BE]'
                  }
                >
                  {tab.icon}
                </span>
                <span
                  className={`text-[11px] leading-none whitespace-nowrap ${
                    active
                      ? 'font-extrabold text-[#07264D] dark:text-[#6FA9F2]'
                      : 'font-semibold text-[#64748B] dark:text-[#8CA2BE]'
                  }`}
                >
                  {tab.label}
                </span>
                {active && (
                  <span className="absolute bottom-0.5 w-8 h-[2.5px] rounded-full bg-[#07264D] dark:bg-[#6FA9F2]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Notifikasi BottomSheet (triggered from Bell badge in Beranda hero) */}
      <ComposeModalBottomSheet
        open={openNotifications}
        onClose={() => setOpenNotifications(false)}
        title="Notifikasi Warga RT 03"
        subtitle="Pengingat iuran, pengumuman resmi, dan status laporan"
      >
        <div className="space-y-3">
          {unpaidKeluarga.map((kk) => (
            <div
              key={kk.id}
              className="rounded-[14px] bg-[#FFFBEB] dark:bg-[#2E220D] border border-[#FCD34D] dark:border-[#6B4B14] p-3.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <AlertCircle className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#78350F] dark:text-[#FDE68A]">
                    Iuran Nov 2026 Belum Lunas
                  </p>
                  <p className="text-xs text-[#92400E] dark:text-[#FCD34D] truncate">
                    {kk.kepalaKeluarga} ({kk.noRumah}) · {formatRupiah(IDENTITAS_RT.iuranBulananStandar)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpenNotifications(false);
                  navigateTo('iuran');
                }}
                className="px-3 py-1.5 rounded-[10px] bg-[#0B3568] text-white text-xs font-bold shrink-0"
              >
                Buka
              </button>
            </div>
          ))}

          {data.pengumumanList.map((ann) => (
            <button
              key={ann.id}
              type="button"
              onClick={() => {
                setOpenNotifications(false);
                navigateTo('pengumuman');
              }}
              className="w-full text-left rounded-[14px] border border-[#E2E8F0] dark:border-[#1E314A] p-3.5 hover:bg-[#F4F8FD] dark:hover:bg-[#162438]"
            >
              <p className="text-[11px] font-bold text-[#0E3F79] dark:text-[#7FB5F7]">
                {ann.prioritas} · {formatTanggalIndo(ann.tanggal)}
              </p>
              <p className="text-sm font-bold mt-0.5">{ann.judul}</p>
              <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-0.5 line-clamp-2">
                {ann.ringkasan}
              </p>
            </button>
          ))}
        </div>
      </ComposeModalBottomSheet>

      {/* Asisten Portal RT 03 BottomSheet */}
      <ComposeModalBottomSheet
        open={openAsisten}
        onClose={() => setOpenAsisten(false)}
        title="Asisten Portal RT 03"
        subtitle="Penjawab otomatis berbasis data warga, iuran, kas & e-Sekretaris"
      >
        <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <ComposeSegmentedRow
              options={[
                { value: 'ai-lokal', label: 'AI + Lokal' },
                { value: 'lokal', label: 'Lokal Cepat' },
              ]}
              value={assistantMode}
              onChange={setAssistantMode}
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              'Status iuran Nov 2026',
              'Saldo kas RT 03',
              'Jadwal kerja bakti',
              'Arsip e-Sekretaris',
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleAskAssistant(chip)}
                className="px-2.5 py-1.5 rounded-full bg-[#EEF3FA] dark:bg-[#19283D] text-[#0B3568] dark:text-[#9FC2F5] text-[11px] font-bold"
              >
                {chip}
              </button>
            ))}
          </div>

          <div className="max-h-60 overflow-y-auto space-y-2.5 rounded-[14px] bg-[#F2F5FA] dark:bg-[#0D1624] p-3">
            {chatHistory.map((m) => (
              <div
                key={m.id}
                className={`rounded-[12px] p-3 text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-[#0B3568] text-white ml-6'
                    : 'bg-white dark:bg-[#152235] text-[#0E1B2E] dark:text-[#ECF2FA] mr-4 border border-[#E2E8F0] dark:border-[#1E314A]'
                }`}
              >
                {m.modeLabel && (
                  <p className="text-[10px] font-bold text-[#0E3F79] dark:text-[#7FB5F7] mb-0.5">
                    Asisten ({m.modeLabel})
                  </p>
                )}
                <p className="whitespace-pre-line">{m.text}</p>
              </div>
            ))}
            {assistantLoading && (
              <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] italic">
                Menyusun jawaban dari data RT 03...
              </p>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAskAssistant();
            }}
            className="flex items-center gap-2"
          >
            <input
              value={assistantInput}
              onChange={(e) => setAssistantInput(e.target.value)}
              placeholder="Tulis pertanyaan tentang RT 03..."
              className="flex-1 min-h-[44px] px-3.5 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
            <button
              type="submit"
              disabled={assistantLoading}
              aria-label="Kirim pertanyaan"
              className="min-w-[44px] min-h-[44px] rounded-[12px] bg-[#0B3568] dark:bg-[#1E56A0] text-white flex items-center justify-center compose-pressable"
            >
              <MessageSquare className="w-4 h-4" />
            </button>
          </form>
        </div>
      </ComposeModalBottomSheet>

      {/* Pusat Blast WA BottomSheet */}
      <ComposeModalBottomSheet
        open={openBlastWA}
        onClose={() => setOpenBlastWA(false)}
        title="Pusat Blast WhatsApp RT 03"
        subtitle="Siaran pengingat iuran & informasi warga Harapan Mulya"
      >
        <form onSubmit={handleSendBlast} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold mb-1">Target Penerima</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setBlastTargetGroup('belum-iuran')}
                className={`min-h-[42px] px-3 rounded-[12px] text-xs font-semibold border ${
                  blastTargetGroup === 'belum-iuran'
                    ? 'bg-[#0B3568] border-transparent text-white'
                    : 'border-[#CBD5E1] dark:border-[#243954]'
                }`}
              >
                Belum Lunas Iuran ({unpaidKeluarga.length} KK)
              </button>
              <button
                type="button"
                onClick={() => setBlastTargetGroup('semua-kk')}
                className={`min-h-[42px] px-3 rounded-[12px] text-xs font-semibold border ${
                  blastTargetGroup === 'semua-kk'
                    ? 'bg-[#0B3568] border-transparent text-white'
                    : 'border-[#CBD5E1] dark:border-[#243954]'
                }`}
              >
                Semua Warga ({data.keluargaList.length} KK)
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Isi Pesan Siaran *</label>
            <textarea
              required
              rows={4}
              value={blastMessage}
              onChange={(e) => setBlastMessage(e.target.value)}
              className="w-full p-3 rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={blastSending}
            className="w-full min-h-[48px] rounded-[14px] bg-[#0B3568] dark:bg-[#1E56A0] text-white font-bold text-sm inline-flex items-center justify-center gap-2 compose-pressable"
          >
            <Send className="w-4 h-4" />
            <span>{blastSending ? 'Mengirim Siaran...' : 'Kirim Blast WhatsApp'}</span>
          </button>
        </form>
      </ComposeModalBottomSheet>

      {/* Single WhatsApp Direct Send BottomSheet */}
      <ComposeModalBottomSheet
        open={Boolean(waPreview)}
        onClose={() => setWaPreview(null)}
        title="Kirim Pesan WhatsApp"
        subtitle={waPreview ? `Tujuan: ${waPreview.nama} (${waPreview.phone})` : ''}
      >
        {waPreview && (
          <div className="space-y-4">
            <div className="rounded-[16px] bg-[#F2F5FA] dark:bg-[#0D1624] p-4 text-sm leading-relaxed">
              {waPreview.message}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(waPreview.message);
                  setCopiedWA(true);
                }}
                className="min-h-[44px] rounded-[12px] border border-[#CBD5E1] dark:border-[#243954] text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                {copiedWA ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedWA ? 'Tersalin' : 'Salin Teks'}</span>
              </button>

              <a
                href={waPreview.waLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setWaPreview(null)}
                className="min-h-[44px] rounded-[12px] bg-[#0B3568] dark:bg-[#1E56A0] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Buka WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </ComposeModalBottomSheet>

      <ComposeSnackbar message={snackbar} onDismiss={() => setSnackbar(null)} />
    </div>
  );
}
