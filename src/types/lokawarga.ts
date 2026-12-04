export type BottomTab = 'beranda' | 'layanan' | 'aktivitas' | 'profil';

export type NavRoute =
  | 'dashboard'
  | 'layanan'
  | 'aktivitas'
  | 'profil'
  | 'kepengurusan'
  | 'keluarga'
  | 'warga'
  | 'iuran'
  | 'layanan-surat'
  | 'pilar-simpan-pinjam'
  | 'surat-masuk'
  | 'surat-keluar'
  | 'berita-acara'
  | 'notulen-rapat'
  | 'keuangan'
  | 'pengumuman'
  | 'agenda'
  | 'pengaduan'
  | 'pengaturan';

export type UserRole = 'Sekretaris' | 'Ketua RT' | 'Bendahara' | 'Warga';

export interface AuthSession {
  userType: 'warga' | 'pengurus';
  role: UserRole;
  displayName: string;
  subtitle: string;
  keluargaId?: string;
}

export interface MandiriSubmissionPayload {
  jenisLayanan:
    | 'kk-baru'
    | 'surat-pengantar'
    | 'surat-domisili'
    | 'update-6pilar';
  namaPemohon: string;
  telepon: string;
  alamatKeterangan: string;
}

export type StatusHunian = 'Tetap' | 'Kontrak';
export type KategoriSosial = 'Mandiri' | 'UMKM' | 'Lansia' | 'Bansos';

export interface AnggotaKeluarga {
  id: string;
  nama: string;
  nik: string;
  hubungan: 'Kepala Keluarga' | 'Istri' | 'Anak' | 'Orang Tua' | 'Famili Lain';
  jenisKelamin: 'L' | 'P';
  usia: number;
  pekerjaan: string;
  pendidikan: string;
  statusTinggal?: StatusHunian;
}

export interface Keluarga {
  id: string;
  noKK: string;
  kepalaKeluarga: string;
  blok: 'Blok A' | 'Blok B' | 'Blok C';
  noRumah: string;
  statusHunian: StatusHunian;
  kategoriSosial: KategoriSosial;
  telepon: string;
  anggota: AnggotaKeluarga[];
}

export interface PengurusRT {
  id: string;
  jabatan: string;
  nama: string;
  periode: string;
  telepon: string;
  blok: string;
  tugasPokok: string;
}

export interface PembayaranIuran {
  id: string;
  keluargaId: string;
  tahun: number;
  /** "01" .. "12" */
  bulan: string;
  nominal: number;
  tanggalBayar: string;
  metode: 'Tunai' | 'QRIS Kas RT' | 'Transfer';
  dicatatOleh: string;
}

export type JenisTransaksi = 'Pemasukan' | 'Pengeluaran';

export interface TransaksiKas {
  id: string;
  tanggal: string;
  uraian: string;
  kategori:
    | 'Iuran Warga'
    | 'Bantuan Kelurahan'
    | 'Kebersihan'
    | 'Keamanan'
    | 'Infrastruktur'
    | 'Sosial & Duka'
    | 'Operasional';
  jenis: JenisTransaksi;
  nominal: number;
  penanggungJawab: string;
}

export type JenisSurat =
  | 'Pengantar KTP / KK'
  | 'Surat Keterangan Domisili'
  | 'Surat Keterangan Tidak Mampu (SKTM)'
  | 'Surat Keterangan Usaha'
  | 'Pengantar Nikah / Catatan Sipil';

export type StatusSurat = 'Menunggu' | 'Disetujui' | 'Selesai';

export interface LayananSurat {
  id: string;
  nomorSurat: string;
  keluargaId: string;
  namaPemohon: string;
  nikPemohon: string;
  alamatPemohon: string;
  jenisSurat: JenisSurat;
  keperluan: string;
  tanggalAjuan: string;
  status: StatusSurat;
}

export interface ProgramPilarItem {
  id: string;
  judul: string;
  jadwal: string;
  selesai: boolean;
}

export interface PilarKesejahteraan {
  id: string;
  nomor: number;
  nama: string;
  ringkasan: string;
  koordinator: string;
  indikatorUtama: string;
  nilaiCapaian: string;
  persentase: number;
  program: ProgramPilarItem[];
}

export interface SimpanPinjamRecord {
  id: string;
  keluargaId: string;
  namaAnggota: string;
  noRumah: string;
  simpananPokok: number;
  simpananWajib: number;
  pinjamanAktif: number;
  angsuranLunas: number;
  totalTenor: number;
  status: 'Lancar' | 'Aktif' | 'Lunas';
}

export type SecretaryDocType =
  | 'surat-masuk'
  | 'surat-keluar'
  | 'berita-acara'
  | 'notulen-rapat';

export interface SecretaryLogItem {
  id: string;
  type: SecretaryDocType;
  nomor: string;
  tanggal: string;
  judul: string;
  pihakTerkait: string;
  ringkasan: string;
  detail: string;
  status: 'Tercatat' | 'Didisposisi' | 'Terkirim' | 'Selesai';
  lampiranNama?: string;
  pemimpinRapat?: string;
  jumlahHadir?: number;
  keputusan?: string[];
  dicatatOleh: string;
}

export interface GaleriSlide {
  id: string;
  kategori: string;
  judul: string;
  subjudul: string;
  caption: string;
  dimensiLabel: string;
  accentGradient: string;
}

export interface AgendaKerja {
  id: string;
  judul: string;
  kategori: 'Gotong Royong' | 'Rapat Pengurus' | 'Posyandu' | 'Siskamling' | 'PKK & Sosial';
  tanggal: string;
  waktu: string;
  lokasi: string;
  penanggungJawab: string;
  deskripsi: string;
  status: 'Mendatang' | 'Terlaksana';
  pesertaTercatat: number;
  konfirmasiHadir?: boolean;
}

export interface PengumumanRT {
  id: string;
  judul: string;
  ringkasan: string;
  tanggal: string;
  penulis: string;
  prioritas: 'Penting' | 'Informasi';
}

export interface PengaduanWarga {
  id: string;
  judul: string;
  kategori: 'Kebersihan' | 'Keamanan' | 'Infrastruktur' | 'Pelayanan' | 'Sosial';
  lokasi: string;
  pelapor: string;
  tanggal: string;
  deskripsi: string;
  status: 'Menunggu' | 'Diproses' | 'Selesai';
  tanggapanPengurus?: string;
}

export interface IdentitasRT {
  namaPortal: string;
  domain: string;
  rt: string;
  rw: string;
  perumahan: string;
  kelurahan: string;
  kecamatan: string;
  kota: string;
  provinsi: string;
  kodePos: string;
  ketuaRT: string;
  sekretaris: string;
  bendahara: string;
  iuranBulananStandar: number;
  saldoAwalTahun: number;
}
