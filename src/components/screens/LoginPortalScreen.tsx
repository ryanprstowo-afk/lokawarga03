import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  FileText,
  Moon,
  ShieldCheck,
  ShieldUser,
  Sun,
} from 'lucide-react';
import type {
  AuthSession,
  IdentitasRT,
  Keluarga,
  LayananSurat,
  MandiriSubmissionPayload,
  UserRole,
} from '../../types/lokawarga';
import { ComposeModalBottomSheet } from '../compose/Material3Primitives';

interface LoginPortalScreenProps {
  identitas: IdentitasRT;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  keluargaList: Keluarga[];
  suratList: LayananSurat[];
  onLoginSuccess: (session: AuthSession) => void;
  onSubmitMandiri: (payload: MandiriSubmissionPayload) => void;
  onNotify: (msg: string) => void;
}

function useTransparentEdgeCutout(src: string): string {
  const [cutoutSrc, setCutoutSrc] = useState(src);

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) return;

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;
        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const isOuterWhite = (idx: number) => {
          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const a = data[p + 3];
          if (a < 16) return true;
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          return minC >= 225 && maxC - minC <= 28;
        };

        const enqueue = (x: number, y: number) => {
          if (x < 0 || x >= w || y < 0 || y >= h) return;
          const idx = y * w + x;
          if (visited[idx]) return;
          if (!isOuterWhite(idx)) return;
          visited[idx] = 1;
          queue[tail++] = idx;
        };

        for (let x = 0; x < w; x++) {
          enqueue(x, 0);
          enqueue(x, h - 1);
        }
        for (let y = 1; y < h - 1; y++) {
          enqueue(0, y);
          enqueue(w - 1, y);
        }

        while (head < tail) {
          const idx = queue[head++];
          data[idx * 4 + 3] = 0;
          const x = idx % w;
          const y = (idx - x) / w;
          enqueue(x - 1, y);
          enqueue(x + 1, y);
          enqueue(x, y - 1);
          enqueue(x, y + 1);
        }

        // Soften 1px fringe pixels directly touching the transparent cutout
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            if (visited[idx]) continue;
            const touchesBg =
              visited[idx - 1] ||
              visited[idx + 1] ||
              visited[idx - w] ||
              visited[idx + w];
            if (!touchesBg) continue;
            const p = idx * 4;
            const r = data[p];
            const g = data[p + 1];
            const b = data[p + 2];
            const minC = Math.min(r, g, b);
            const maxC = Math.max(r, g, b);
            if (minC >= 195 && maxC - minC <= 45) {
              const factor = Math.max(0, Math.min(1, (245 - minC) / 50));
              data[p + 3] = Math.round(data[p + 3] * factor);
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const resultUrl = canvas.toDataURL('image/png');
        if (active) setCutoutSrc(resultUrl);
      } catch {
        // Keep original src if canvas processing is unavailable
      }
    };
    img.src = src;
    return () => {
      active = false;
    };
  }, [src]);

  return cutoutSrc;
}

export function LoginPortalScreen({
  identitas,
  darkMode,
  onToggleDarkMode,
  keluargaList,
  suratList,
  onLoginSuccess,
  onSubmitMandiri,
  onNotify,
}: LoginPortalScreenProps) {
  const [openModal, setOpenModal] = useState<'warga' | 'pengurus' | 'mandiri' | null>(null);
  const rtCrestSrc = useTransparentEdgeCutout('/assets/aistudio/RT_03_2__8e0a119e.png');

  // Modal 1: Login Warga state
  const [wargaIdentity, setWargaIdentity] = useState('');
  const [wargaPin, setWargaPin] = useState('');

  // Modal 2: Login Pengurus state
  const [pengurusJabatan, setPengurusJabatan] = useState<
    'ketua' | 'sekretaris' | 'bendahara' | 'koordinator'
  >('sekretaris');
  const [pengurusId, setPengurusId] = useState('');
  const [pengurusPassword, setPengurusPassword] = useState('');

  // Modal 3: Layanan Mandiri state
  const [mandiriJenis, setMandiriJenis] =
    useState<MandiriSubmissionPayload['jenisLayanan']>('surat-pengantar');
  const [mandiriNama, setMandiriNama] = useState('');
  const [mandiriTelp, setMandiriTelp] = useState('');
  const [mandiriKeterangan, setMandiriKeterangan] = useState('');

  function handleWargaLogin(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = wargaIdentity.replace(/\s+/g, '');
    if (cleaned.length < 6 || wargaPin.trim().length < 4) {
      onNotify('Masukkan No. KK / NIK dan PIN 6 digit dengan benar.');
      return;
    }

    const matchedKK = keluargaList.find(
      (kk) =>
        kk.noKK === cleaned ||
        kk.anggota.some((a) => a.nik === cleaned)
    );

    if (!matchedKK) {
      onNotify('No. KK / NIK belum terdaftar. Gunakan pilihan cepat di bawah atau ajukan pendataan.');
      return;
    }

    const matchedMember = matchedKK.anggota.find((a) => a.nik === cleaned);
    const displayName = matchedMember?.nama ?? matchedKK.kepalaKeluarga;

    setOpenModal(null);
    onLoginSuccess({
      userType: 'warga',
      role: 'Warga',
      displayName,
      subtitle: `${matchedKK.noRumah} • Warga Terverifikasi`,
      keluargaId: matchedKK.id,
    });
  }

  function handlePengurusLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!pengurusId.trim() || !pengurusPassword.trim()) {
      onNotify('Mohon lengkapi ID Pengurus dan kata sandi otorisasi.');
      return;
    }

    let mappedRole: UserRole = 'Sekretaris';
    let displayName = identitas.sekretaris;
    let subtitle = `Sekretaris RT ${identitas.rt} • Pengurus Terverifikasi`;

    if (pengurusJabatan === 'ketua') {
      mappedRole = 'Ketua RT';
      displayName = identitas.ketuaRT;
      subtitle = `Ketua RT ${identitas.rt} • Pengurus Terverifikasi`;
    } else if (pengurusJabatan === 'bendahara') {
      mappedRole = 'Bendahara';
      displayName = identitas.bendahara;
      subtitle = `Bendahara RT ${identitas.rt} • Pengurus Terverifikasi`;
    } else if (pengurusJabatan === 'koordinator') {
      mappedRole = 'Sekretaris';
      displayName = 'Koordinator 6 Pilar RT 03';
      subtitle = `Koordinator DAPUR / Kader • Terverifikasi`;
    }

    setOpenModal(null);
    onLoginSuccess({
      userType: 'pengurus',
      role: mappedRole,
      displayName,
      subtitle,
    });
  }

  function handleMandiriSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!mandiriNama.trim() || !mandiriTelp.trim() || !mandiriKeterangan.trim()) return;
    onSubmitMandiri({
      jenisLayanan: mandiriJenis,
      namaPemohon: mandiriNama.trim(),
      telepon: mandiriTelp.trim(),
      alamatKeterangan: mandiriKeterangan.trim(),
    });
    setMandiriNama('');
    setMandiriTelp('');
    setMandiriKeterangan('');
    setOpenModal(null);
  }

  function fillDemoWarga(kk: Keluarga) {
    setWargaIdentity(kk.noKK);
    setWargaPin('123456');
  }

  function fillDemoPengurus(jab: 'ketua' | 'sekretaris' | 'bendahara' | 'koordinator') {
    setPengurusJabatan(jab);
    setPengurusId(
      jab === 'ketua'
        ? '081224810031'
        : jab === 'bendahara'
          ? '081395400033'
          : '081320100032'
    );
    setPengurusPassword('rt03hm2026');
  }

  return (
    <div className="min-h-[100dvh] bg-[#E8EEF7] dark:bg-[#070E18] text-[#0E1B2E] dark:text-[#ECF2FA] flex flex-col justify-between">
      {/* Responsive Shell: Edge-to-edge Mobile App feel on small screens, Balanced Two-Column on lg+ */}
      <div className="w-full max-w-md md:max-w-3xl lg:max-w-6xl mx-auto flex-1 flex flex-col lg:py-8 lg:px-6">
        <div className="flex-1 bg-[#F4F7FC] dark:bg-[#0B1422] lg:rounded-[32px] lg:border lg:border-[#DCE5F2] dark:lg:border-[#1E314A] lg:shadow-2xl overflow-hidden flex flex-col justify-between">
          {/* ================= HERO BANNER ================= */}
          <div>
            <header className="relative bg-gradient-to-br from-[#062348] via-[#0B3568] to-[#0B6B5C] text-white pt-5 pb-20 lg:pb-12 px-5 sm:px-8 overflow-hidden">
              <div className="absolute inset-0 bg-dot-pattern opacity-80 pointer-events-none" />
              <div className="absolute -right-12 -top-12 w-56 h-56 bg-[#10B981]/25 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -left-10 bottom-4 w-40 h-40 bg-[#F6B737]/20 rounded-full blur-2xl pointer-events-none" />

              {/* Top Row: Theme Toggle */}
              <div className="relative z-10 flex items-center justify-end gap-2 mb-3">
                <button
                  type="button"
                  onClick={onToggleDarkMode}
                  aria-label="Ubah tema"
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 transition-colors"
                >
                  {darkMode ? <Sun className="w-4 h-4 text-[#F6B737]" /> : <Moon className="w-4 h-4" />}
                </button>
              </div>

              {/* Hero Content: Text + SVG Illustration */}
              <div className="relative z-10 grid grid-cols-12 items-center gap-3">
                <div className="col-span-7 md:col-span-8 pr-1">
                  <div className="inline-flex items-center bg-transparent mb-3">
                    <img
                      src="/assets/aistudio/LOKAWARGA_1_7311e856.png"
                      alt="Logo Lokawarga"
                      referrerPolicy="no-referrer"
                      className="h-10 sm:h-12 lg:h-14 w-auto object-contain select-none drop-shadow-[0_2px_10px_rgba(255,255,255,0.28)]"
                    />
                  </div>
                  <h1 className="text-[22px] sm:text-3xl lg:text-4xl leading-[1.16] font-extrabold tracking-tight uppercase">
                    WARGA SEJAHTERA
                    <span className="block font-semibold text-[#D6F5E8] text-base sm:text-xl lg:text-2xl normal-case mt-1">
                      dimulai dari Lingkungan
                    </span>
                  </h1>
                  <p className="text-[11.5px] sm:text-sm leading-relaxed text-[#DCEBFF] mt-2 font-medium max-w-xl">
                    Administrasi, Transparansi Keuangan &amp; Layanan Mandiri Warga Kel. {identitas.kelurahan}, Kec. {identitas.kecamatan}, {identitas.kota}.
                  </p>
                  <div className="mt-3 inline-flex items-center gap-1.5 bg-[#062348]/45 border border-[#34D399]/40 px-3 py-1 rounded-full">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#34D399]" />
                    <span className="text-[11px] font-semibold text-[#ECFDF5]">
                      Portal Digital Warga
                    </span>
                  </div>
                </div>

                {/* High-Resolution RT 03 Harapan Mulya Emblem with Transparent Multi-Stop Gradient */}
                <div className="col-span-5 md:col-span-4 flex justify-end">
                  <div className="relative rounded-[28px] sm:rounded-[32px] bg-gradient-to-br from-[#F6B737]/35 via-[#60A5FA]/20 to-[#10B981]/40 backdrop-blur-sm p-2.5 sm:p-3.5 border border-white/30 ring-1 ring-[#F6B737]/45 shadow-[0_14px_34px_rgba(6,35,72,0.4)]">
                    <img
                      src={rtCrestSrc}
                      alt="Logo Resmi RT 03 Harapan Mulya"
                      referrerPolicy="no-referrer"
                      className="w-28 h-28 sm:w-40 sm:h-40 lg:w-44 lg:h-44 object-contain select-none drop-shadow-[0_6px_14px_rgba(6,35,72,0.55)]"
                    />
                  </div>
                </div>
              </div>
            </header>

            {/* ================= MAIN ACTION CARDS ================= */}
            <main className="px-4 sm:px-6 lg:px-8 pb-8 -mt-12 lg:-mt-6 relative z-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
                {/* 1. KARTU LOGIN UTAMA (Left / Top) */}
                <section className="lg:col-span-7 bg-white dark:bg-[#101B2B] rounded-3xl shadow-lg shadow-[#0B3568]/10 border border-[#DCE5F2] dark:border-[#1E314A] p-5 sm:p-6">
                  <div className="mb-4">
                    <h2 className="text-xl font-extrabold text-[#0E1B2E] dark:text-[#ECF2FA] tracking-tight">
                      Masuk ke Portal Warga
                    </h2>
                    <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-1">
                      Pilih opsi masuk sesuai peran Anda di lingkungan RT {identitas.rt} / RW {identitas.rw}.
                    </p>
                  </div>

                  {/* Tombol Utama: Warga (Royal Navy + Emerald accent badge feel) */}
                  <button
                    type="button"
                    onClick={() => setOpenModal('warga')}
                    className="w-full min-h-[50px] bg-gradient-to-r from-[#07264D] via-[#0B3568] to-[#0E4380] hover:brightness-110 text-white font-bold text-sm py-3.5 px-4 rounded-2xl shadow-md shadow-[#0B3568]/20 flex items-center justify-center gap-2.5 compose-pressable"
                  >
                    <CreditCard className="w-5 h-5 text-[#F6B737] shrink-0" />
                    <span>Masuk sebagai Warga (No. KK / NIK)</span>
                  </button>

                  {/* Divider "atau" */}
                  <div className="relative flex py-3.5 items-center">
                    <div className="flex-grow border-t border-[#E4EBF4] dark:border-[#1E314A]" />
                    <span className="flex-shrink mx-3 text-xs font-medium text-[#64748B] dark:text-[#9CB0C9]">
                      atau
                    </span>
                    <div className="flex-grow border-t border-[#E4EBF4] dark:border-[#1E314A]" />
                  </div>

                  {/* Tombol Sekunder: Pengurus RT / Staf */}
                  <button
                    type="button"
                    onClick={() => setOpenModal('pengurus')}
                    className="w-full min-h-[50px] bg-white dark:bg-[#152236] hover:bg-[#EEF6F3] dark:hover:bg-[#192A40] text-[#0B3568] dark:text-[#7FB5F7] font-bold text-sm py-3.5 px-4 rounded-2xl border-2 border-[#059669]/80 dark:border-[#34D399]/60 flex items-center justify-center gap-2.5 compose-pressable"
                  >
                    <ShieldUser className="w-5 h-5 text-[#059669] dark:text-[#34D399] shrink-0" />
                    <span>Masuk sebagai Pengurus RT / Staf</span>
                  </button>

                  {/* Amber Info Box */}
                  <div className="mt-4 bg-[#FFFBEB] dark:bg-[#2B210E] border border-[#FCD34D]/90 dark:border-[#6B4B14] rounded-2xl p-3.5 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#FEF3C7] dark:bg-[#493614] text-[#B45309] dark:text-[#FBBF24] flex items-center justify-center shrink-0 mt-0.5">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-[#78350F] dark:text-[#FDE68A] leading-snug">
                        Program 6 Pilar &amp; Pemutakhiran Data KK
                      </h3>
                      <p className="text-[11.5px] leading-relaxed text-[#92400E] dark:text-[#FCD34D] mt-1">
                        Pendaftaran &amp; pemutakhiran data KK untuk Program DAPUR, Tabungan Target, dan Arisan RT 03 sedang berjalan.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Right Column (Desktop) / Stacked below (Mobile): Layanan Mandiri + Status Portal */}
                <div className="lg:col-span-5 space-y-4">
                  {/* 2. KARTU AKSI SEKUNDER GELAP (Layanan Mandiri Warga) */}
                  <section className="bg-gradient-to-br from-[#062348] via-[#0B3568] to-[#084C4B] text-white rounded-3xl p-5 shadow-md relative overflow-hidden">
                    <div className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full bg-[#10B981]/25 pointer-events-none" />

                    <div className="relative z-10">
                      <span className="inline-block text-[11px] font-extrabold tracking-wider uppercase text-[#34D399]">
                        LAYANAN MANDIRI WARGA
                      </span>
                      <h2 className="text-[17px] font-bold text-white leading-snug mt-1">
                        Warga baru atau butuh surat pengantar?
                      </h2>

                      <div className="mt-2.5 flex items-center gap-2 text-xs text-[#DCEBFF]">
                        <Check className="w-4 h-4 text-[#34D399] shrink-0" />
                        <span>Tanpa antre, langsung terhubung ke Sekretariat RT 03</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setOpenModal('mandiri')}
                        className="mt-4 w-full min-h-[46px] bg-white hover:bg-[#F0FDF9] text-[#062348] font-extrabold text-sm py-3 px-4 rounded-2xl shadow-sm flex items-center justify-center gap-2 compose-pressable"
                      >
                        <span>Ajukan Pendataan / Surat</span>
                        <ArrowRight className="w-4 h-4 text-[#059669]" />
                      </button>
                    </div>
                  </section>

                  {/* 3. KARTU STATUS PORTAL LOKAWARGA */}
                  <section className="bg-white dark:bg-[#101B2B] border border-[#DCE5F2] dark:border-[#1E314A] rounded-3xl p-5 shadow-xs">
                    <div className="flex items-center gap-2 mb-3.5">
                      <div className="w-6 h-6 rounded-lg bg-[#DCFCE7] dark:bg-[#133A26] text-[#059669] dark:text-[#34D399] flex items-center justify-center">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <h3 className="text-xs font-extrabold tracking-wider uppercase text-[#0B3568] dark:text-[#7FB5F7]">
                        STATUS PORTAL LOKAWARGA
                      </h3>
                    </div>

                    <div className="divide-y divide-[#E4EBF4] dark:divide-[#1E314A]">
                      <div className="py-2.5 first:pt-0 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#0E1B2E] dark:text-[#ECF2FA] truncate">
                              Layanan Surat &amp; Administrasi KK
                            </p>
                            <p className="text-[11px] text-[#5B6E87] dark:text-[#9CB0C9] truncate">
                              {suratList.length} ajuan tercatat · Siap 24 jam
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-[#047857] dark:text-[#6EE7B7] bg-[#ECFDF5] dark:bg-[#133A26] px-2.5 py-1 rounded-full shrink-0">
                          Aktif
                        </span>
                      </div>

                      <div className="py-2.5 last:pb-0 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#0E1B2E] dark:text-[#ECF2FA] truncate">
                              Sinkronisasi Kas &amp; 6 Pilar RT 03
                            </p>
                            <p className="text-[11px] text-[#5B6E87] dark:text-[#9CB0C9] truncate">
                              {keluargaList.length} KK terhubung · DAPUR &amp; KASPIN
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-[#047857] dark:text-[#6EE7B7] bg-[#ECFDF5] dark:bg-[#133A26] px-2.5 py-1 rounded-full shrink-0">
                          Lancar
                        </span>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            </main>
          </div>

          {/* ================= FOOTER ================= */}
          <footer className="px-5 py-4 text-center border-t border-[#DCE5F2] dark:border-[#1E314A] bg-[#EDF2FA] dark:bg-[#0D1624]">
            <p className="text-[11px] font-medium text-[#5B6E87] dark:text-[#9CB0C9] leading-relaxed">
              © 2026 <span className="font-bold text-[#0B3568] dark:text-[#ECF2FA]">LOKAWARGA</span> ({identitas.domain}) · RT {identitas.rt} RW {identitas.rw} {identitas.perumahan}, {identitas.kota}
            </p>
          </footer>
        </div>
      </div>

      {/* MODAL 1: LOGIN WARGA RT 03 */}
      <ComposeModalBottomSheet
        open={openModal === 'warga'}
        onClose={() => setOpenModal(null)}
        title="Login Warga RT 03"
        subtitle="Masukkan 16 digit No. KK / NIK terdaftar"
      >
        <form onSubmit={handleWargaLogin} className="space-y-4">
          <div>
            <p className="text-[11px] font-bold text-[#5B6E87] dark:text-[#9CB0C9] mb-1.5">
              Pilih cepat KK terdaftar (untuk uji coba):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {keluargaList.map((kk) => (
                <button
                  key={kk.id}
                  type="button"
                  onClick={() => fillDemoWarga(kk)}
                  className="px-2.5 py-1.5 rounded-full bg-[#EEF3FA] dark:bg-[#19283E] text-[#0B3568] dark:text-[#7FB5F7] text-[11px] font-bold hover:brightness-95"
                >
                  {kk.kepalaKeluarga} ({kk.noRumah})
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">Nomor KK atau NIK *</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={16}
              required
              value={wargaIdentity}
              onChange={(e) => setWargaIdentity(e.target.value)}
              placeholder="Contoh: 3274031205880001"
              className="w-full min-h-[46px] px-4 rounded-2xl border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#0B3568]"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-bold">PIN Keamanan (6 Digit) *</label>
              <button
                type="button"
                onClick={() =>
                  onNotify('Silakan hubungi Sekretaris RT 03 (Ryan Prastowo) via WhatsApp untuk reset PIN.')
                }
                className="text-[11px] font-semibold text-[#0B3568] dark:text-[#7FB5F7] hover:underline"
              >
                Lupa PIN?
              </button>
            </div>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              required
              value={wargaPin}
              onChange={(e) => setWargaPin(e.target.value)}
              placeholder="••••••"
              className="w-full min-h-[46px] px-4 rounded-2xl border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm tracking-widest font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#0B3568]"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] bg-[#0B3568] hover:bg-[#0E4380] text-white font-bold text-sm rounded-2xl shadow-md compose-pressable"
          >
            Masuk Sekarang
          </button>
        </form>
      </ComposeModalBottomSheet>

      {/* MODAL 2: AKSES PENGURUS RT / STAF */}
      <ComposeModalBottomSheet
        open={openModal === 'pengurus'}
        onClose={() => setOpenModal(null)}
        title="Akses Pengurus RT / Staf"
        subtitle="Panel tata kelola, e-Sekretaris & keuangan 6 Pilar"
      >
        <form onSubmit={handlePengurusLogin} className="space-y-4">
          <div>
            <p className="text-[11px] font-bold text-[#5B6E87] dark:text-[#9CB0C9] mb-1.5">
              Isi cepat akun demo pengurus:
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => fillDemoPengurus('sekretaris')}
                className="px-2.5 py-1.5 rounded-full bg-[#EEF3FA] dark:bg-[#19283E] text-[#0B3568] dark:text-[#7FB5F7] text-[11px] font-bold"
              >
                Sekretaris ({identitas.sekretaris})
              </button>
              <button
                type="button"
                onClick={() => fillDemoPengurus('ketua')}
                className="px-2.5 py-1.5 rounded-full bg-[#EEF3FA] dark:bg-[#19283E] text-[#0B3568] dark:text-[#7FB5F7] text-[11px] font-bold"
              >
                Ketua RT ({identitas.ketuaRT})
              </button>
              <button
                type="button"
                onClick={() => fillDemoPengurus('bendahara')}
                className="px-2.5 py-1.5 rounded-full bg-[#EEF3FA] dark:bg-[#19283E] text-[#0B3568] dark:text-[#7FB5F7] text-[11px] font-bold"
              >
                Bendahara ({identitas.bendahara})
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">Pilih Jabatan / Peran *</label>
            <select
              required
              value={pengurusJabatan}
              onChange={(e) =>
                setPengurusJabatan(
                  e.target.value as 'ketua' | 'sekretaris' | 'bendahara' | 'koordinator'
                )
              }
              className="w-full min-h-[46px] px-4 rounded-2xl border border-[#CBD5E1] dark:border-[#243954] bg-white dark:bg-[#101B2B] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3568]"
            >
              <option value="sekretaris">Sekretaris &amp; Admin Surat</option>
              <option value="ketua">Ketua RT 03 / RW 05</option>
              <option value="bendahara">Bendahara Kas &amp; 6 Pilar</option>
              <option value="koordinator">Koordinator DAPUR / Kader</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">ID Pengurus / No. WhatsApp *</label>
            <input
              type="text"
              required
              value={pengurusId}
              onChange={(e) => setPengurusId(e.target.value)}
              placeholder="Contoh: 081320100032"
              className="w-full min-h-[46px] px-4 rounded-2xl border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#0B3568]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">Kata Sandi / PIN Otorisasi *</label>
            <input
              type="password"
              required
              value={pengurusPassword}
              onChange={(e) => setPengurusPassword(e.target.value)}
              placeholder="Masukkan kata sandi pengurus"
              className="w-full min-h-[46px] px-4 rounded-2xl border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3568]"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] bg-[#07264D] hover:bg-[#0B3568] text-white font-bold text-sm rounded-2xl shadow-md compose-pressable"
          >
            Masuk ke Panel Pengurus
          </button>
        </form>
      </ComposeModalBottomSheet>

      {/* MODAL 3: LAYANAN MANDIRI WARGA */}
      <ComposeModalBottomSheet
        open={openModal === 'mandiri'}
        onClose={() => setOpenModal(null)}
        title="Layanan Mandiri Warga"
        subtitle="Langsung tersimpan ke Sekretariat & e-Sekretaris RT 03"
      >
        <form onSubmit={handleMandiriSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold mb-1.5">Jenis Layanan *</label>
            <select
              required
              value={mandiriJenis}
              onChange={(e) =>
                setMandiriJenis(e.target.value as MandiriSubmissionPayload['jenisLayanan'])
              }
              className="w-full min-h-[46px] px-4 rounded-2xl border border-[#CBD5E1] dark:border-[#243954] bg-white dark:bg-[#101B2B] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3568]"
            >
              <option value="kk-baru">Pendataan Warga Baru / Pindah Masuk KK</option>
              <option value="surat-pengantar">Surat Pengantar RT/RW (KTP, KK, SKCK)</option>
              <option value="surat-domisili">Surat Keterangan Domisili</option>
              <option value="update-6pilar">Pemutakhiran Data Program 6 Pilar</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">Nama Lengkap Pemohon *</label>
            <input
              type="text"
              required
              value={mandiriNama}
              onChange={(e) => setMandiriNama(e.target.value)}
              placeholder="Sesuai KTP / KK"
              className="w-full min-h-[46px] px-4 rounded-2xl border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3568]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">Nomor WhatsApp Aktif *</label>
            <input
              type="tel"
              required
              value={mandiriTelp}
              onChange={(e) => setMandiriTelp(e.target.value)}
              placeholder="Contoh: 0812xxxxxxxx"
              className="w-full min-h-[46px] px-4 rounded-2xl border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#0B3568]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">
              Alamat Blok / No. Rumah &amp; Keterangan *
            </label>
            <textarea
              rows={2}
              required
              value={mandiriKeterangan}
              onChange={(e) => setMandiriKeterangan(e.target.value)}
              placeholder="Contoh: Blok C No. 12 - Pengantar pembuatan KTP anak"
              className="w-full p-3.5 rounded-2xl border border-[#CBD5E1] dark:border-[#243954] bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3568]"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm rounded-2xl shadow-md inline-flex items-center justify-center gap-2 compose-pressable"
          >
            <FileText className="w-4 h-4" />
            <span>Kirim Pengajuan ke RT 03</span>
          </button>
        </form>
      </ComposeModalBottomSheet>
    </div>
  );
}
