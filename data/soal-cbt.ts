export const KKM_MINIMUM = 80;

export interface SoalCBT {
  id: number;
  pertanyaan: string;
  pilihan: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  kunci: 'A' | 'B' | 'C' | 'D';
}

export const DAFTAR_SOAL: SoalCBT[] = [
  {
    id: 1,
    pertanyaan: 'Tindakan-tindakan atau percobaan yang membahayakan keselamatan penerbangan dan angkutan udara, adalah definisi dari....',
    pilihan: {
      A: 'Tindakan Pembajakan',
      B: 'Tindakan Melawan Hukum',
      C: 'Tindakan Bunuh Diri',
      D: 'Tindakan Sabotase',
    },
    kunci: 'B',
  },
  {
    id: 2,
    pertanyaan: 'ICAO Annex 17 mengatur tentang ….',
    pilihan: {
      A: 'Heliport',
      B: 'Security',
      C: 'Bandara',
      D: 'Aerodromes',
    },
    kunci: 'B',
  },
  {
    id: 3,
    pertanyaan: 'Program Keamanan Penerbangan Nasional diatur dalam..',
    pilihan: {
      A: 'KM 39 Tahun 2024',
      B: 'PM 137 Tahun 2015',
      C: 'PM 92 Tahun 2017',
      D: 'PM 51 Tahun 2020',
    },
    kunci: 'A',
  },
  {
    id: 4,
    pertanyaan: 'Barang yang dibawa oleh penumpang dan berada dalam pengawasan penumpang itu sendiri disebut dengan…',
    pilihan: {
      A: 'Bagasi Kabin',
      B: 'Kargo',
      C: 'Bagasi Tercatat',
      D: 'Security Item',
    },
    kunci: 'A',
  },
  {
    id: 5,
    pertanyaan: 'Penerbangan sipil diatur dalam undang-undang Nomor....',
    pilihan: {
      A: '17 Tahun 2008',
      B: '22 Tahun 2009',
      C: '17 Tahun 2009',
      D: '1 Tahun 2009',
    },
    kunci: 'D',
  },
  {
    id: 6,
    pertanyaan: 'Berikut ini adalah kategori dari barang-barang dilarang (prohibited item), kecuali…',
    pilihan: {
      A: 'Bahan Cairan',
      B: 'Senjata (weapon)',
      C: 'Alat-alat berbahaya (dangerous devices)',
      D: 'Alat peledak (explosive device)',
    },
    kunci: 'A',
  },
  {
    id: 7,
    pertanyaan: 'Barang atau bahan yang dapat membahayakan kesehatan, keselamatan, harta benda dan lingkungan, adalah definisi dari...',
    pilihan: {
      A: 'Senjata (Weapons)',
      B: 'Alat-alat Berbahaya (Dangerous Articles)',
      C: 'Barang berbahaya (Dangerous Goods)',
      D: 'Barang Dilarang (Prohibited Items)',
    },
    kunci: 'C',
  },
  {
    id: 8,
    pertanyaan: 'Document ICAO tentang Security, diatur dalam:',
    pilihan: {
      A: 'Document 9808',
      B: 'Document 8973',
      C: 'Document 9284/AN-905',
      D: 'Document 9734',
    },
    kunci: 'B',
  },
  {
    id: 9,
    pertanyaan: 'Suatu keadaan yang memberikan perlindungan kepada penerbangan dari tindakan melawan hukum melalui keterpaduan pemanfaatan sumber daya manusia, fasilitas dan prosedur, adalah definisi dari....',
    pilihan: {
      A: 'Program Keamanan Angkutan Udara',
      B: 'Keamanan Penerbangan',
      C: 'Keselamatan Penerbangan',
      D: 'Tahun Budaya Keamanan Penerbangan',
    },
    kunci: 'B',
  },
  {
    id: 10,
    pertanyaan: 'Menurut KM 39 TH 2024, Barang dilarang (Prohibited Items) adalah?',
    pilihan: {
      A: 'Barang atau bahan yang dapat membahayakan kesehatan, keselamatan, harta benda dan lingkungan',
      B: 'Barang yang dapat digunakan untuk melumpuhkan, melukai dan menghilangkan nyawa orang lain serta untuk melakukan tindakan melawan hukum',
      C: 'Benda atau alat yang dirancang untuk membunuh, melukai, melumpuhkan dan atau membuat orang tidak berdaya',
      D: 'Alat berbahaya yang dilarang dibawa kedalam kabin pesawat udara dan hanya diijinkan sebagai bagasi tercatat atau disimpan dalam kotak khusus yang cukup kuat dan terkunci',
    },
    kunci: 'B',
  },
  {
    id: 11,
    pertanyaan: 'Indentitas diri penumpang yang harus ditunjukan dan diperiksa pada saat Check in antara lain, Kecuali :',
    pilihan: {
      A: 'Kartu Tanda Penduduk (KTP)',
      B: 'Surat Ijin Mengemudi (SIM)',
      C: 'Kartu ID perusahaan (ID Card)',
      D: 'Kartu Identitas Anak (KIA)',
    },
    kunci: 'C',
  },
  {
    id: 12,
    pertanyaan: 'Yang termasuk dalam barang berbahaya (Dangerous Goods) berikut ini adalah, kecuali...',
    pilihan: {
      A: 'Minuman beralkohol dengan kandungan alkohol lebih dari 70%',
      B: 'Accu, mercury, thermometer, poison',
      C: 'Durian dan madu',
      D: 'Cat kayu, plitur, pernish, soda api',
    },
    kunci: 'C',
  },
  {
    id: 13,
    pertanyaan: 'Definisi senjata sesuai dengan Program Keamanan Penerbangan Nasional adalah...',
    pilihan: {
      A: 'Alat atau benda tumpul yang dapat digunakan untuk mengancam, mencederai, melumpuhkan, membuat orang tidak berdaya',
      B: 'Barang atau bahan yang dapat membahayakan kesehatan, keselamatan, harta benda dan lingkungan',
      C: 'Alat atau benda yang dirancang untuk membunuh, melukai, melumpuhkan dan membuat orang tidak berdaya.',
      D: 'Senjata atau alat berbahaya yang dilarang dibawa ke dalam kabin pesawat udara dan hanya diizinkan sebagai bagasi tercatat atau disimpan dalam kotak khusus (security item box) yang cukup kuat dan terkunci',
    },
    kunci: 'C',
  },
  {
    id: 14,
    pertanyaan: 'Barang penumpang yang diserahkan oleh penumpang kepada pengangkut untuk diangkut dengan pesawat udara yang sama adalah :',
    pilihan: {
      A: 'Bagasi Tercatat',
      B: 'Bagasi Cabin',
      C: 'Barang Bawaan',
      D: 'Barang Kargo',
    },
    kunci: 'A',
  },
  {
    id: 15,
    pertanyaan: 'Berikut ini adalah definisi sabotase menurut program keamanan penerbangan nasional adalah…',
    pilihan: {
      A: 'Semua Jawaban Salah',
      B: 'Semua Jawaban Benar',
      C: 'Suatu ancaman lisan atau tulisan dari seseorang yang tidak diketahui atau sebaliknya, yang menyarankan atau menyatakan, apakah benar atau tidak, bahwa keselamatan dari sebuah pesawat udara yang dalam penerbangan atau di darat, atau bandar udara atau fasilitas penerbangan, atau seseorang mungkin dalam bahaya',
      D: 'Suatu tindakan pengerusakan atau penghilangan terhadap harta benda, yang dapat mengancam atau menyebabkan terjadinya tindakan melawan hukum pada penerbangan dan fasilitasnya.',
    },
    kunci: 'D',
  },
  {
    id: 16,
    pertanyaan: 'Apabila ditemukan benda yang mencurigakan, maka Tindakan yang harus dilakukan adalah sebagai berikut, kecuali:',
    pilihan: {
      A: 'Jangan diharaukan dan pura-pura tidak tahu',
      B: 'Tandai lokasi dengan 1 (satu) benda mencolok',
      C: 'Laporkan kepada personel keamanan penerbangan',
      D: 'Tidak menyentuh, memindahkan/membuka benda tersebut',
    },
    kunci: 'A',
  },
  {
    id: 17,
    pertanyaan: 'Permasalahan Keamanan adalah tanggung jawab dari....',
    pilihan: {
      A: 'Manajemen dan Staf sebuah organisasi yang terlibat dalam operasi sehari-hari',
      B: 'Station Manager/Distrik Manager',
      C: 'Pasasi, Loading Master dan Porter',
      D: 'Aviation Security',
    },
    kunci: 'A',
  },
  {
    id: 18,
    pertanyaan: 'Pemeriksaan keamanan penumpang dan bagasi kabin bertujuan untuk …',
    pilihan: {
      A: 'Memastikan apa saja yang dibawa penumpang.',
      B: 'Memastikan tidak terangkutnya senjata dan barang- barang berbahaya yang dapat digunakan untuk melakukan tindakan melawan hukum.',
      C: 'Semua Jawaban Benar',
      D: 'Memastikan berat bawaan penumpang',
    },
    kunci: 'B',
  },
  {
    id: 19,
    pertanyaan: 'Langkah-langkah keamanan pesawat udara untuk menjamin bahwa tidak disusupi barang dilarang (prohibited item) ke dalam pesawat udara dan tidak terdapat orang yang tidak berwenang (unauthorized persons) masuk ke dalam pesawat udara selama berada di bandar udara, adalah:',
    pilihan: {
      A: 'Rekonsiliasi penumpang dan bagasi tercatat',
      B: 'Semua jawaban benar',
      C: 'Pemeriksaan keamanan pesawat udara (aircraft security check) atau penyisiran keamanan (aircraft security search)',
      D: 'Pengendalian akses masuk ke pesawat udara',
    },
    kunci: 'B',
  },
  {
    id: 20,
    pertanyaan: 'Apabila ditemukan orang yang tidak berwenang berada di dalam pesawat maka yang harus dilakukan adalah, Kecuali ....',
    pilihan: {
      A: 'Menginstruksikan kepada semua penumpang untuk turun dan membawa bagasi kabinnya untuk dilakukan pemeriksaan keamanan ulang',
      B: 'Melakukan penyisiran keamanan pesawat udara (aircraft security search)',
      C: 'Melaporkan kejadian dimaksud dan menyerahkan pelaku tersebut kepada Kepala Bandar Udara',
      D: 'Membiarkan saja tidak membuat laporan dan pesawat tetap diberangkat karana seat masih ada yang kosong',
    },
    kunci: 'D',
  },
];
