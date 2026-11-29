import {
  ApperceptionPrompt,
  BadgeInfo,
  EvaluationQuestion,
  HardwareComponentId,
  HardwareComponentInfo,
  LearningObjective,
  MaterialModule,
  Mission1Item,
  Mission2Pair,
  Mission3Scenario,
  Mission4Case,
} from '../types/mpi';

export const EXPLORER_AVATARS = [
  { id: 'astro', name: 'Nadia · Penjelajah Sirkuit', color: '#06B6D4', initial: 'N' },
  { id: 'cyber', name: 'Raka · Arsitek Logika', color: '#8B5CF6', initial: 'R' },
  { id: 'spark', name: 'Sinta · Analis Data', color: '#10B981', initial: 'S' },
  { id: 'byte', name: 'Dimas · Teknisi Lab', color: '#F59E0B', initial: 'D' },
];

export const LEARNING_OBJECTIVES: LearningObjective[] = [
  {
    id: 1,
    code: 'TP-01',
    title: 'Konsep Dasar Sistem Komputer',
    description:
      'Memahami pengertian sistem komputer serta keterkaitan tiga elemen utama: Perangkat Keras (Hardware), Perangkat Lunak (Software), dan Pengguna (Brainware).',
    stemFocus: 'Science',
    targetActivity: 'Eksplorasi Materi Modul 1 & Apersepsi',
    linkedPage: 'materials',
  },
  {
    id: 2,
    code: 'TP-02',
    title: 'Identifikasi Komponen & Fungsi',
    description:
      'Mengidentifikasi komponen perangkat keras (Input, Process, Output, Storage) beserta fungsi, ciri fisik, dan karakteristik kerjanya melalui model 3D.',
    stemFocus: 'Engineering',
    targetActivity: 'Laboratorium 3D & Misi 1 Klasifikasi',
    linkedPage: 'lab3d',
  },
  {
    id: 3,
    code: 'TP-03',
    title: 'Hubungan & Cara Kerja Siklus IPOS',
    description:
      'Menjelaskan alur kerja antarkomponen dalam siklus Input – Process – Output – Storage serta representasi data biner sederhana.',
    stemFocus: 'Mathematics',
    targetActivity: 'Simulasi Aliran Data 3D & Misi 3',
    linkedPage: 'materials',
  },
  {
    id: 4,
    code: 'TP-04',
    title: 'Penerapan dalam Kehidupan Sehari-hari',
    description:
      'Mengenali contoh nyata sistem komputer di sekitar kita seperti kasir minimarket, mesin ATM, ponsel pintar, dan perangkat belajar sekolah.',
    stemFocus: 'Technology',
    targetActivity: 'Eksplorasi Materi & Misi 2 Pemasangan',
    linkedPage: 'missions',
  },
  {
    id: 5,
    code: 'TP-05',
    title: 'Analisis Permasalahan Sederhana',
    description:
      'Menganalisis gangguan umum pada komputer (layar tidak tampil, komputer lambat, audio mati, berkas hilang) dan menentukan solusi logisnya.',
    stemFocus: 'Engineering',
    targetActivity: 'Misi 4 Detektif Lab & Evaluasi',
    linkedPage: 'missions',
  },
  {
    id: 6,
    code: 'TP-06',
    title: 'Sikap Bertanggung Jawab & Bijak',
    description:
      'Menunjukkan kebiasaan teliti, mandiri, merawat perangkat keras, mematikan komputer sesuai prosedur, dan menjaga etika digital.',
    stemFocus: 'Technology',
    targetActivity: 'Refleksi Akhir & Kebiasaan Baik Lab',
    linkedPage: 'results',
  },
];

export const APPERCEPTION_PROMPTS: ApperceptionPrompt[] = [
  {
    id: 'aper-1',
    scenarioTitle: 'Kasus 1: Mengetik Tugas di Ruang Komputer',
    scenarioStory:
      'Bayangkan kamu menekan huruf "A" pada keyboard saat mengerjakan tugas Informatika. Dalam sekejap, huruf "A" muncul di layar monitor, lalu saat kamu menekan tombol Simpan, tugasmu tetap ada meski komputer dimatikan.',
    question:
      'Menurutmu, bagian mana saja yang bekerja sama agar huruf "A" bisa tampil di layar dan tersimpan aman?',
    options: [
      {
        id: 'opt-a',
        label: 'Hanya monitor saja karena hurufnya muncul di layar.',
        isCorrect: false,
        feedback:
          'Belum tepat. Monitor hanya menampilkan hasil (Output). Tanpa keyboard untuk mengetik dan prosesor untuk mengolah sinyal, layar tidak tahu harus menampilkan huruf apa.',
      },
      {
        id: 'opt-b',
        label: 'Keyboard mengirim sinyal, CPU/RAM mengolah, Monitor menampilkan, dan SSD/HDD menyimpan.',
        isCorrect: true,
        feedback:
          'Tepat sekali! Itulah kerja sama tim dalam Sistem Komputer: perangkat masukan, pemroses, keluaran, dan penyimpanan bekerja berurutan bersama aplikasi pengolah kata.',
      },
      {
        id: 'opt-c',
        label: 'Keyboard langsung mengirim listrik ke layar tanpa melewati mesin komputer.',
        isCorrect: false,
        feedback:
          'Kurang tepat. Sinyal tombol keyboard berbentuk kode digital yang harus diterjemahkan dulu oleh Prosesor (CPU) dan Sistem Operasi sebelum tampil sebagai gambar huruf.',
      },
    ],
  },
  {
    id: 'aper-2',
    scenarioTitle: 'Kasus 2: Komputer Mendadak Lambat & Mati Lampu',
    scenarioStory:
      'Dina membuka 12 tab browser, aplikasi edit gambar, dan pemutar musik secara bersamaan. Komputer mendadak macet (hang). Tiba-tiba listrik padam dan dokumen yang belum sempat disimpan ikut hilang.',
    question:
      'Mengapa dokumen yang belum disimpan bisa hilang saat listrik padam?',
    options: [
      {
        id: 'opt-a',
        label: 'Karena data yang sedang dikerjakan masih berada di RAM yang bersifat sementara (volatile).',
        isCorrect: true,
        feedback:
          'Hebat! Data yang sedang aktif berada di RAM. RAM membutuhkan arus listrik terus-menerus, sehingga isinya hilang jika belum disimpan ke penyimpanan permanen (SSD/HDD).',
      },
      {
        id: 'opt-b',
        label: 'Karena keyboard menghapus dokumen secara otomatis saat listrik mati.',
        isCorrect: false,
        feedback:
          'Tidak benar. Keyboard tidak menyimpan dokumen. Penyebab hilangnya data adalah sifat memori kerja sementara (RAM) yang kehilangan isi saat aliran listrik terputus.',
      },
      {
        id: 'opt-c',
        label: 'Karena monitor tidak bisa menyimpan gambar yang sudah tampil.',
        isCorrect: false,
        feedback:
          'Monitor memang bukan media penyimpanan, melainkan perangkat keluaran. Yang bertugas menyimpan sementara saat aplikasi berjalan adalah RAM.',
      },
    ],
  },
];

export const HARDWARE_COMPONENTS: Record<HardwareComponentId, HardwareComponentInfo> = {
  keyboard: {
    id: 'keyboard',
    name: 'Keyboard (Papan Ketik)',
    englishName: 'Keyboard',
    category: 'Input',
    shortDesc: 'Perangkat masukan utama untuk memasukkan huruf, angka, simbol, dan pintasan perintah ke komputer.',
    functions: [
      'Mengubah ketukan tombol fisik menjadi kode biner yang dipahami prosesor.',
      'Memasukkan teks dokumen, angka perhitungan, dan perintah navigasi (seperti Ctrl+S).',
    ],
    characteristics: [
      'Memiliki susunan tombol standar QWERTY, tombol angka (numpad), dan tombol fungsi (F1–F12).',
      'Terhubung ke motherboard melalui kabel USB atau koneksi nirkabel Bluetooth.',
    ],
    dailyExamples: [
      'Mengetik laporan tugas sekolah dan mencari kata kunci di mesin pencari.',
      'Keyboard virtual di layar sentuh smartphone atau mesin ATM.',
    ],
    careTip: 'Jauhkan makanan dan minuman dari atas keyboard agar sela tombol tidak macet atau korsleting.',
    cameraPreset: { position: [0.3, 2.35, 3.3], target: [-0.35, 0.2, 1.35] },
    accentHex: '#06B6D4',
  },
  mouse: {
    id: 'mouse',
    name: 'Mouse (Tetikus)',
    englishName: 'Optical Mouse',
    category: 'Input',
    shortDesc: 'Perangkat penunjuk (pointing device) untuk menggerakkan kursor, memilih menu, dan menggulir halaman.',
    functions: [
      'Menerjemahkan gerakan tangan di permukaan meja menjadi koordinat kursor di layar.',
      'Memberi perintah klik kiri (pilih), klik kanan (menu konteks), dan gulir (scroll).',
    ],
    characteristics: [
      'Menggunakan sensor optik LED di bagian bawah untuk mendeteksi pergerakan.',
      'Memiliki dua tombol utama dan satu roda gulir di tengah.',
    ],
    dailyExamples: [
      'Mengklik ikon aplikasi, menggambar desain grafis, dan memilih sel pada spreadsheet.',
      'Digantikan oleh touchpad pada laptop.',
    ],
    careTip: 'Gunakan alas mouse (mousepad) yang bersih dan rata agar sensor optik bekerja akurat.',
    cameraPreset: { position: [1.35, 1.9, 2.85], target: [0.75, 0.15, 1.35] },
    accentHex: '#06B6D4',
  },
  microphone: {
    id: 'microphone',
    name: 'Mikrofon',
    englishName: 'Condenser Microphone',
    category: 'Input',
    shortDesc: 'Perangkat masukan suara yang mengubah gelombang bunyi menjadi sinyal audio digital.',
    functions: [
      'Menangkap getaran suara manusia atau lingkungan sekitar.',
      'Mengirimkan data audio ke komputer untuk direkam atau dikirim melalui panggilan video.',
    ],
    characteristics: [
      'Memiliki kapsul penangkap getaran suara dan jaring pelindung (pop grille).',
      'Membutuhkan konversi analog-ke-digital agar bisa diolah sistem komputer.',
    ],
    dailyExamples: [
      'Presentasi kelas daring, merekam narasi video belajar, dan perintah suara.',
    ],
    careTip: 'Atur jarak bicara sekitar 15–20 cm dan hindari meniup kapsul mikrofon secara langsung.',
    cameraPreset: { position: [-2.1, 2.0, 2.6], target: [-1.45, 0.45, 1.1] },
    accentHex: '#06B6D4',
  },
  motherboard: {
    id: 'motherboard',
    name: 'Motherboard (Papan Induk)',
    englishName: 'Motherboard',
    category: 'Process',
    shortDesc: 'Papan sirkuit utama tempat semua komponen internal komputer terpasang dan saling berkomunikasi.',
    functions: [
      'Menghubungkan CPU, RAM, penyimpanan, kartu grafis, dan port perangkat luar melalui jalur tembaga (bus).',
      'Mendistribusikan daya listrik teratur dari Power Supply ke setiap komponen.',
    ],
    characteristics: [
      'Berbentuk papan PCB berlapis dengan soket CPU, slot DIMM RAM, slot PCIe, dan baterai CMOS.',
      'Menyimpan program awal BIOS/UEFI untuk menyalakan sistem (booting).',
    ],
    dailyExamples: [
      'Pusat jalur lalu lintas data di dalam PC desktop, laptop, maupun papan logika smartphone.',
    ],
    careTip: 'Pastikan casing memiliki sirkulasi udara baik dan bersihkan debu secara berkala dengan kuas halus.',
    cameraPreset: { position: [1.75, 2.25, 2.2], target: [0, 0.95, -0.35] },
    accentHex: '#8B5CF6',
  },
  cpu: {
    id: 'cpu',
    name: 'CPU / Prosesor',
    englishName: 'Central Processing Unit',
    category: 'Process',
    shortDesc: 'Otak utama komputer yang menjalankan instruksi program, perhitungan logika, dan pengendalian sistem.',
    functions: [
      'Mengambil, menerjemahkan, dan mengeksekusi instruksi (siklus Fetch-Decode-Execute).',
      'Memiliki ALU (Arithmetic Logic Unit) untuk berhitung dan CU (Control Unit) untuk mengatur lalu lintas data.',
    ],
    characteristics: [
      'Berukuran ringkas dengan jutaan hingga miliaran transistor di atas keping silikon.',
      'Cepat menghasilkan panas saat bekerja keras sehingga wajib dilengkapi heatsink dan kipas pendingin.',
    ],
    dailyExamples: [
      'Menghitung rumus di aplikasi pengolah angka, memproses filter foto, dan menjalankan logika game.',
    ],
    careTip: 'Jangan pernah melepas kipas pendingin saat komputer menyala agar prosesor tidak kepanasan (overheat).',
    cameraPreset: { position: [1.1, 2.1, 1.55], target: [0.0, 1.15, -0.3] },
    accentHex: '#8B5CF6',
  },
  ram: {
    id: 'ram',
    name: 'RAM (Memori Utama)',
    englishName: 'Random Access Memory',
    category: 'Process',
    shortDesc: 'Memori kerja berkecepatan tinggi untuk menampung data dan program yang sedang aktif digunakan.',
    functions: [
      'Menyimpan sementara data aplikasi yang sedang dibuka agar CPU dapat mengaksesnya sangat cepat.',
      'Menentukan seberapa lancar komputer melakukan banyak tugas sekaligus (multitasking).',
    ],
    characteristics: [
      'Berbentuk keping memanjang dengan pin kontak emas yang dipasang di slot DIMM motherboard.',
      'Bersifat volatile: seluruh data di dalamnya terhapus otomatis ketika aliran listrik dimatikan.',
    ],
    dailyExamples: [
      'Membuka browser dengan banyak tab sambil mengetik dokumen dan mendengarkan musik.',
    ],
    careTip: 'Tutup aplikasi berat yang tidak dipakai agar kapasitas RAM tetap lega dan komputer tidak lemot.',
    cameraPreset: { position: [1.45, 2.05, 1.35], target: [0.42, 1.12, -0.3] },
    accentHex: '#8B5CF6',
  },
  gpu: {
    id: 'gpu',
    name: 'Kartu Grafis (GPU / VGA)',
    englishName: 'Graphics Processing Unit',
    category: 'Process',
    shortDesc: 'Komponen pengolah grafis yang menghitung gambar 2D/3D, warna piksel, dan animasi untuk dikirim ke monitor.',
    functions: [
      'Meringankan beban CPU dalam mengolah tampilan visual beresolusi tinggi dan objek 3D.',
      'Mengirimkan sinyal video melalui port HDMI atau DisplayPort ke monitor.',
    ],
    characteristics: [
      'Dipasang pada slot PCIe x16 dan dilengkapi pendingin khusus karena memproses ribuan piksel paralel.',
    ],
    dailyExamples: [
      'Menampilkan simulasi laboratorium 3D seperti aplikasi ini, menyunting video, dan animasi pembelajaran.',
    ],
    careTip: 'Pastikan lubang ventilasi casing tidak tertutup agar pendinginan kartu grafis optimal.',
    cameraPreset: { position: [1.45, 1.75, 1.7], target: [0.05, 0.72, -0.25] },
    accentHex: '#8B5CF6',
  },
  ssd: {
    id: 'ssd',
    name: 'SSD (Solid State Drive)',
    englishName: 'NVMe SSD',
    category: 'Storage',
    shortDesc: 'Media penyimpanan permanen super cepat berbasis chip memori flash tanpa bagian mekanik bergerak.',
    functions: [
      'Menyimpan Sistem Operasi, aplikasi, dan berkas pengguna secara permanen (non-volatile).',
      'Mempercepat waktu menyalakan komputer (booting) dan membuka aplikasi.',
    ],
    characteristics: [
      'Tidak memiliki piringan berputar, tahan guncangan, senyap, dan hemat daya.',
      'Umumnya berbentuk keping ramping M.2 atau kotak 2,5 inci.',
    ],
    dailyExamples: [
      'Menyimpan sistem operasi Windows/Linux dan proyek tugas multimedia di laptop modern.',
    ],
    careTip: 'Sisakan minimal 15–20% ruang kosong pada SSD agar kinerja tulis-baca tetap cepat.',
    cameraPreset: { position: [1.1, 1.75, 1.5], target: [-0.28, 0.86, -0.25] },
    accentHex: '#F59E0B',
  },
  hdd: {
    id: 'hdd',
    name: 'HDD (Hard Disk Drive)',
    englishName: 'Hard Disk Drive',
    category: 'Storage',
    shortDesc: 'Media penyimpanan permanen berkapasitas besar menggunakan piringan magnetik yang berputar.',
    functions: [
      'Menyimpan arsip dokumen, foto, video pelajaran, dan cadangan data dalam ukuran besar (terabyte).',
      'Mempertahankan data meski komputer tidak dialiri listrik (non-volatile).',
    ],
    characteristics: [
      'Memiliki cakram magnetik (platter) dan lengan pembaca (actuator arm) di dalam kotak logam.',
      'Harga per gigabyte ekonomis, tetapi lebih sensitif terhadap benturan dibanding SSD.',
    ],
    dailyExamples: [
      'Penyimpanan arsip video sekolah, server perpustakaan digital, dan hard disk eksternal.',
    ],
    careTip: 'Jangan memindahkan atau mengguncang keras komputer saat HDD sedang membaca/menulis data.',
    cameraPreset: { position: [-1.1, 1.65, 1.55], target: [-0.42, 0.45, -0.35] },
    accentHex: '#F59E0B',
  },
  monitor: {
    id: 'monitor',
    name: 'Monitor (Layar Tampilan)',
    englishName: 'LED Monitor',
    category: 'Output',
    shortDesc: 'Perangkat keluaran visual yang menampilkan teks, gambar, antarmuka aplikasi, dan animasi kepada pengguna.',
    functions: [
      'Mengubah sinyal digital dari komputer menjadi tampilan cahaya jutaan titik warna (piksel).',
      'Memungkinkan pengguna melihat hasil pengolahan data secara langsung (softcopy).',
    ],
    characteristics: [
      'Memiliki ukuran layar (inci), resolusi piksel (mis. 1920x1080), dan tombol pengatur kecerahan.',
    ],
    dailyExamples: [
      'Melihat materi pelajaran, papan informasi stasiun kereta, dan layar monitor komputer lab.',
    ],
    careTip: 'Atur jarak pandang sekitar 50–70 cm dan istirahatkan mata tiap 20 menit (aturan 20-20-20).',
    cameraPreset: { position: [0.0, 2.05, 2.7], target: [0, 1.15, 0.45] },
    accentHex: '#10B981',
  },
  printer: {
    id: 'printer',
    name: 'Printer (Pencetak)',
    englishName: 'Inkjet / Laser Printer',
    category: 'Output',
    shortDesc: 'Perangkat keluaran yang mencetak dokumen teks maupun gambar digital ke atas media fisik seperti kertas.',
    functions: [
      'Menghasilkan keluaran cetak fisik (hardcopy) dari dokumen digital di komputer.',
      'Menerjemahkan data halaman menjadi semprotan tinta atau serbuk toner secara presisi.',
    ],
    characteristics: [
      'Memiliki baki kertas masuk (paper tray), mekanisme penarik kertas, dan jalur keluar hasil cetak.',
    ],
    dailyExamples: [
      'Mencetak tugas makalah, struk belanja kasir minimarket, dan kartu pelajar.',
    ],
    careTip: 'Gunakan kertas bersih tanpa klip besi/staples agar mekanisme roller printer tidak rusak.',
    cameraPreset: { position: [2.35, 1.85, 2.3], target: [1.55, 0.42, 0.65] },
    accentHex: '#10B981',
  },
  speaker: {
    id: 'speaker',
    name: 'Speaker (Pengeras Suara)',
    englishName: 'Stereo Speaker',
    category: 'Output',
    shortDesc: 'Perangkat keluaran audio yang mengubah sinyal listrik digital menjadi gelombang suara yang dapat didengar.',
    functions: [
      'Mengeluarkan audio dari video pembelajaran, notifikasi sistem, maupun aplikasi musik.',
      'Menggetarkan membran kerucut (driver) sesuai frekuensi suara.',
    ],
    characteristics: [
      'Tersedia sepasang (stereo kiri-kanan) dengan tombol pengatur volume suara.',
    ],
    dailyExamples: [
      'Mendengarkan penjelasan video pembelajaran di kelas dan bel pengumuman otomatis sekolah.',
    ],
    careTip: 'Jaga volume suara pada tingkat nyaman agar pendengaran terjaga dan komponen speaker awet.',
    cameraPreset: { position: [-2.15, 1.85, 2.05], target: [-1.45, 0.45, 0.35] },
    accentHex: '#10B981',
  },
};

export const MATERIAL_MODULES: MaterialModule[] = [
  {
    id: 'mod-1',
    number: '01',
    title: 'Konsep Dasar Sistem Komputer',
    subtitle: 'Tiga Pilar Utama: Hardware, Software, dan Brainware',
    durationLabel: '4 menit',
    focusComponent: 'motherboard',
    explodeRecommended: false,
    summary:
      'Komputer bukan sekadar kotak mesin di atas meja. Agar dapat membantu manusia menyelesaikan tugas, komputer bekerja sebagai sebuah sistem yang memadukan tiga komponen tak terpisahkan: Perangkat Keras (Hardware), Perangkat Lunak (Software), dan Pengguna (Brainware).',
    keyPoints: [
      {
        heading: '1. Perangkat Keras (Hardware)',
        detail:
          'Semua komponen fisik komputer yang berwujud nyata, dapat dilihat, dan disentuh. Hardware menjalankan perintah fisik seperti mengetik, mengolah sinyal listrik, dan menampilkan cahaya di layar.',
        example: 'Keyboard, Mouse, CPU, RAM, SSD, Monitor, Printer.',
      },
      {
        heading: '2. Perangkat Lunak (Software)',
        detail:
          'Kumpulan instruksi atau program digital yang mengatur cara kerja perangkat keras. Software tidak bisa disentuh secara fisik, tetapi menentukan tugas apa yang dikerjakan mesin.',
        example: 'Sistem Operasi (Windows, Linux, Android) dan Aplikasi (Browser, Pengolah Kata).',
      },
      {
        heading: '3. Pengguna (Brainware)',
        detail:
          'Manusia yang merancang, mengoperasikan, mengendalikan, dan merawat sistem komputer. Tanpa pengguna yang teliti dan bijak, perangkat secanggih apa pun tidak memiliki tujuan.',
        example: 'Siswa (Operator), Guru, Pemrogram (Programmer), dan Teknisi.',
      },
    ],
    miniCheck: {
      question:
        'Jika sebuah komputer memiliki keyboard, CPU, dan monitor yang lengkap, tetapi belum diinstal Sistem Operasi maupun aplikasi apa pun, apakah siswa bisa langsung mengetik tugas?',
      options: [
        'Bisa, karena hardware sudah tersambung listrik.',
        'Tidak bisa, karena hardware membutuhkan software (Sistem Operasi & aplikasi) untuk bekerja.',
        'Bisa, asalkan monitornya berukuran besar.',
      ],
      correctIndex: 1,
      explanation:
        'Benar! Hardware tanpa Software ibarat tubuh tanpa instruksi. Sistem Operasi menjembatani pengguna dan aplikasi dengan perangkat keras.',
    },
  },
  {
    id: 'mod-2',
    number: '02',
    title: 'Klasifikasi Perangkat Keras (Hardware)',
    subtitle: 'Mengenal Input, Process, Output, dan Storage di Lab 3D',
    durationLabel: '5 menit',
    focusComponent: 'cpu',
    explodeRecommended: true,
    summary:
      'Berdasarkan perannya dalam mengolah data, perangkat keras komputer dibagi menjadi empat kelompok utama. Coba perhatikan tampilan 3D di sebelah kiri yang sudah terbuka agar bagian dalam casing terlihat jelas!',
    keyPoints: [
      {
        heading: 'Perangkat Masukan (Input Device)',
        detail:
          'Alat untuk memasukkan data, teks, suara, gambar, atau perintah dari pengguna ke dalam komputer.',
        example: 'Keyboard, Mouse, Mikrofon, Scanner, Webcam.',
      },
      {
        heading: 'Perangkat Pemroses (Processing Device)',
        detail:
          'Pusat pengolahan data yang menerima masukan, menghitung logika, dan mengatur jalannya program. Di dalamnya ada CPU, Motherboard, RAM, dan GPU.',
        example: 'CPU (otak hitung), RAM (memori kerja sementara), Motherboard (papan penghubung).',
      },
      {
        heading: 'Perangkat Keluaran (Output Device)',
        detail:
          'Alat untuk menyajikan hasil pengolahan komputer agar bisa dilihat, didengar, atau dicetak manusia.',
        example: 'Monitor (visual layar), Printer (cetak kertas), Speaker (audio).',
      },
      {
        heading: 'Perangkat Penyimpanan (Storage Device)',
        detail:
          'Media penyimpanan permanen (non-volatile) agar data dan aplikasi tetap aman meskipun komputer dimatikan.',
        example: 'SSD (cepat berbasis chip), HDD (piringan magnetik), Flashdisk.',
      },
    ],
    miniCheck: {
      question:
        'Komponen mana yang bertugas menampung aplikasi yang sedang dibuka secara sementara, namun datanya hilang saat listrik padam?',
      options: ['SSD (Solid State Drive)', 'RAM (Random Access Memory)', 'Printer Inkjet'],
      correctIndex: 1,
      explanation:
        'Tepat! RAM menyimpan data kerja aktif sementara dengan kecepatan tinggi dan bersifat volatile (hilang tanpa listrik), berbeda dengan SSD/HDD yang permanen.',
    },
  },
  {
    id: 'mod-3',
    number: '03',
    title: 'Perangkat Lunak & Peran Brainware',
    subtitle: 'Lapisan Sistem Operasi, Aplikasi, Utilitas, dan Jenis Pengguna',
    durationLabel: '4 menit',
    focusComponent: 'monitor',
    explodeRecommended: false,
    summary:
      'Perangkat lunak tersusun berlapis agar manusia mudah berinteraksi dengan mesin. Sementara itu, pengguna (Brainware) memiliki peran beragam sesuai tanggung jawabnya.',
    keyPoints: [
      {
        heading: '1. Sistem Operasi (Operating System)',
        detail:
          'Perangkat lunak inti yang mengelola seluruh sumber daya hardware, memori, berkas, serta menyediakan tampilan antarmuka dasar saat komputer menyala.',
        example: 'Microsoft Windows, Linux (Ubuntu), macOS, Android, iOS.',
      },
      {
        heading: '2. Perangkat Lunak Aplikasi & Utilitas',
        detail:
          'Program yang dibuat untuk kebutuhan spesifik pengguna (menulis, menghitung, browsing) serta utilitas pemeliharaan sistem (antivirus, kompresi berkas).',
        example: 'LibreOffice Writer, Google Chrome, Scratch, Antivirus.',
      },
      {
        heading: '3. Peran Brainware',
        detail:
          'Terdiri dari Operator (pengguna aplikasi sehari-hari seperti siswa), Programmer (pembuat program), Teknisi (perawat & perbaik hardware), dan Administrator jaringan.',
        example: 'Siswa mengetik laporan sebagai Operator, teknisi lab merawat PC sekolah.',
      },
    ],
    miniCheck: {
      question:
        'Manakah pasangan contoh yang seluruhnya termasuk Perangkat Lunak Sistem Operasi?',
      options: [
        'Windows, Linux, dan Android',
        'Keyboard, Mouse, dan Monitor',
        'Pengolah Kata, Printer, dan SSD',
      ],
      correctIndex: 0,
      explanation:
        'Betul! Windows, Linux, dan Android adalah contoh Sistem Operasi yang mengatur kerja hardware dan menjalankan aplikasi di atasnya.',
    },
  },
  {
    id: 'mod-4',
    number: '04',
    title: 'Siklus Kerja IPOS & Sistem Biner (STEM)',
    subtitle: 'Bagaimana Data Mengalir dalam Bentuk 0 dan 1',
    durationLabel: '5 menit',
    focusComponent: 'ram',
    explodeRecommended: true,
    summary:
      'Setiap kali kamu menggunakan komputer—seperti mengetik lalu mencetak dokumen atau memutar lagu—data selalu mengikuti siklus IPOS (Input → Process → Output → Storage) dalam bentuk sinyal listrik biner (0 dan 1).',
    keyPoints: [
      {
        heading: 'Alur Siklus IPOS',
        detail:
          '1) Input menangkap aksi pengguna → 2) Process (CPU & RAM) mengolah instruksi → 3) Output menampilkan hasil → 4) Storage menyimpan berkas secara permanen.',
        example: 'Kasir minimarket memindai barcode (Input) → CPU hitung harga (Process) → Layar & struk tampil (Output) → Transaksi tercatat di database (Storage).',
      },
      {
        heading: 'Bahasa Biner: Bit & Byte (Matematika)',
        detail:
          'Di dalam sirkuit motherboard, komputer hanya mengenal dua kondisi listrik: Mati (0) dan Menyala (1). Satu angka 0/1 disebut 1 bit. Kumpulan 8 bit membentuk 1 Byte (cukup untuk 1 karakter huruf).',
        example: 'Huruf "A" diwakili kode biner 01000001 (nilai desimal 65).',
      },
      {
        heading: 'Satuan Kapasitas Data',
        detail:
          '1 Byte = 8 bit | 1 KB ≈ 1.024 Byte | 1 MB ≈ 1.024 KB | 1 GB ≈ 1.024 MB | 1 TB ≈ 1.024 GB.',
        example: 'Foto tugas sekolah sekitar 2 MB, sedangkan kapasitas SSD laptop umumnya 256 GB – 512 GB.',
      },
    ],
    miniCheck: {
      question:
        'Sebuah berkas memiliki kode biner 00001010. Jika 1 Byte terdiri atas 8 bit, berapa banyak Byte kode tersebut dan berapa nilai desimalnya?',
      options: [
        '1 Byte dan nilai desimal 10',
        '8 Byte dan nilai desimal 101',
        '2 Byte dan nilai desimal 12',
      ],
      correctIndex: 0,
      explanation:
        'Benar! 00001010 berjumlah 8 digit (8 bit = 1 Byte). Nilai desimalnya adalah 8 + 2 = 10.',
    },
  },
  {
    id: 'mod-5',
    number: '05',
    title: 'Analisis Masalah & Perilaku Bijak',
    subtitle: 'Troubleshooting Sederhana dan Merawat Sistem Komputer',
    durationLabel: '4 menit',
    focusComponent: 'ssd',
    explodeRecommended: false,
    summary:
      'Sebagai penjelajah teknologi yang bertanggung jawab, kamu perlu mampu menganalisis masalah komputer sehari-hari secara logis sekaligus membiasakan penggunaan perangkat secara aman dan etis.',
    keyPoints: [
      {
        heading: 'Langkah Analisis Masalah (Troubleshooting)',
        detail:
          'Periksa sumber listrik & kabel dulu, lalu identifikasi apakah gangguan terjadi pada bagian Input, Process, Output, atau Software sebelum menyimpulkan kerusakan berat.',
        example: 'Jika monitor gelap tetapi lampu CPU menyala, periksa kabel daya monitor atau kabel HDMI terlebih dahulu.',
      },
      {
        heading: 'Kebiasaan Merawat Komputer',
        detail:
          'Matikan komputer lewat menu Shut Down (jangan langsung mencabut colokan listrik agar SSD/HDD dan Sistem Operasi tidak rusak), bersihkan debu, dan rutin simpan berkas (Ctrl+S).',
        example: 'Menyimpan dokumen penting di folder rapi dan membuat salinan cadangan (backup).',
      },
      {
        heading: 'Etika & Tanggung Jawab Digital',
        detail:
          'Gunakan komputer lab sekolah dengan tertib, tidak mengubah pengaturan milik teman tanpa izin, serta menjaga keamanan kata sandi akun pribadi.',
        example: 'Selalu log out dari akun belajar setelah selesai memakai komputer bersama di lab sekolah.',
      },
    ],
    miniCheck: {
      question:
        'Mengapa kita harus mematikan komputer melalui menu Shut Down, bukan langsung mencabut kabel listrik dari stopkontak?',
      options: [
        'Agar sistem operasi menutup program dengan aman dan data di penyimpanan tidak rusak.',
        'Supaya layar monitor tidak berubah menjadi hitam.',
        'Agar keyboard tetap menyala saat malam hari.',
      ],
      correctIndex: 0,
      explanation:
        'Tepat! Shut Down memastikan semua proses penulisan ke SSD/HDD selesai dengan rapi sehingga berkas dan sistem operasi tetap sehat.',
    },
  },
];

export const MISSION_1_ITEMS: Mission1Item[] = [
  { id: 'keyboard', name: 'Keyboard', clue: 'Memasukkan teks dan angka ke sistem', category: 'Input' },
  { id: 'mouse', name: 'Mouse Optik', clue: 'Menggerakkan kursor dan memilih menu', category: 'Input' },
  { id: 'microphone', name: 'Mikrofon', clue: 'Menangkap suara untuk direkam komputer', category: 'Input' },
  { id: 'cpu', name: 'CPU / Prosesor', clue: 'Menghitung dan mengeksekusi instruksi', category: 'Process' },
  { id: 'ram', name: 'RAM', clue: 'Memori kerja sementara aplikasi aktif', category: 'Process' },
  { id: 'motherboard', name: 'Motherboard', clue: 'Papan sirkuit penghubung komponen internal', category: 'Process' },
  { id: 'monitor', name: 'Monitor LED', clue: 'Menampilkan gambar dan teks ke layar', category: 'Output' },
  { id: 'printer', name: 'Printer', clue: 'Mencetak dokumen digital ke kertas', category: 'Output' },
  { id: 'speaker', name: 'Speaker', clue: 'Mengeluarkan gelombang suara audio', category: 'Output' },
  { id: 'ssd', name: 'SSD NVMe', clue: 'Menyimpan OS dan berkas secara permanen', category: 'Storage' },
];

export const MISSION_2_PAIRS: Mission2Pair[] = [
  {
    id: 'pair-cpu',
    componentName: 'CPU / Prosesor',
    componentId: 'cpu',
    slotLabel: 'Soket Prosesor (Pusat Hitung)',
    roleDescription: 'Menerjemahkan dan menjalankan instruksi program serta perhitungan logika (ALU & CU).',
  },
  {
    id: 'pair-ram',
    componentName: 'RAM (Memori Utama)',
    componentId: 'ram',
    slotLabel: 'Slot DIMM (Memori Kerja)',
    roleDescription: 'Menampung data sementara aplikasi yang sedang berjalan dan hilang saat listrik mati.',
  },
  {
    id: 'pair-ssd',
    componentName: 'SSD NVMe',
    componentId: 'ssd',
    slotLabel: 'Slot M.2 (Penyimpanan Tetap)',
    roleDescription: 'Menyimpan sistem operasi dan berkas tugas secara permanen berkecepatan tinggi.',
  },
  {
    id: 'pair-mobo',
    componentName: 'Motherboard',
    componentId: 'motherboard',
    slotLabel: 'Papan Sirkuit Utama',
    roleDescription: 'Menjadi jalur penghubung komunikasi dan distribusi daya antar semua komponen.',
  },
  {
    id: 'pair-gpu',
    componentName: 'Kartu Grafis (GPU)',
    componentId: 'gpu',
    slotLabel: 'Slot PCIe x16 (Pengolah Visual)',
    roleDescription: 'Merender gambar 3D, warna piksel, dan animasi sebelum dikirim ke monitor.',
  },
];

export const MISSION_3_SCENARIOS: Mission3Scenario[] = [
  {
    id: 'sc-print',
    title: 'Skenario A: Mengetik & Mencetak Tugas Sekolah',
    story:
      'Rafi mengetik puisi menggunakan Keyboard, komputer menghitung tata letak halaman, menyimpan berkas tugas ke SSD agar tidak hilang, lalu mencetaknya lewat Printer.',
    correctSequence: ['Input', 'Process', 'Storage', 'Output'],
    stepDescriptions: {
      Input: 'Keyboard mengirim huruf ke sistem',
      Process: 'CPU & RAM menyusun dokumen puisi',
      Storage: 'SSD menyimpan berkas puisi permanen',
      Output: 'Printer mencetak puisi ke kertas',
    },
    explanation:
      'Urutan logisnya: Input (mengetik) → Process (mengolah dokumen) → Storage (menyimpan berkas aman) → Output (mencetak ke kertas).',
  },
  {
    id: 'sc-voice',
    title: 'Skenario B: Merekam Suara Presentasi & Mendengarkan Ulang',
    story:
      'Sinta berbicara di depan Mikrofon untuk tugas bahasa, komputer memproses gelombang suara menjadi berkas audio MP3, memutarnya lewat Speaker agar terdengar, dan menyimpannya di Hard Disk.',
    correctSequence: ['Input', 'Process', 'Output', 'Storage'],
    stepDescriptions: {
      Input: 'Mikrofon menangkap suara Sinta',
      Process: 'CPU mengolah audio digital',
      Output: 'Speaker memperdengarkan hasil suara',
      Storage: 'HDD menyimpan arsip rekaman',
    },
    explanation:
      'Suara masuk lewat Input (Mikrofon), diolah di Process (CPU/RAM), diputar lewat Output (Speaker), dan disimpan permanen di Storage (HDD).',
  },
];

export const MISSION_4_CASES: Mission4Case[] = [
  {
    id: 'case-1',
    title: 'Kasus 1: Layar Gelap Saat Menyalakan Komputer Lab',
    symptom: 'Lampu indikator casing PC menyala dan kipas CPU berputar, tetapi layar monitor tetap hitam gelap.',
    context: 'Kamu diminta memeriksa komputer meja nomor 4 sebelum jam pelajaran dimulai.',
    hint: 'Fokus periksa komponen bagian Output dan sambungan kabelnya terlebih dahulu.',
    options: [
      {
        id: 'c1-a',
        action: 'Memeriksa tombol power monitor serta kabel daya & kabel HDMI/VGA antara PC dan monitor.',
        isCorrect: true,
        explanation:
          'Langkah tepat dan teliti! Karena PC sudah menyala, penyebab paling sering layar gelap adalah monitor belum dinyalakan atau kabel sinyal video kendor.',
      },
      {
        id: 'c1-b',
        action: 'Mengganti keyboard dan mouse karena mungkin tombolnya rusak.',
        isCorrect: false,
        explanation:
          'Kurang tepat. Keyboard dan mouse adalah perangkat Input; kerusakannya tidak membuat layar monitor gelap total saat PC menyala.',
      },
      {
        id: 'c1-c',
        action: 'Langsung mencabut kabel listrik utama berulang kali agar layar muncul.',
        isCorrect: false,
        explanation:
          'Berbahaya! Memutus listrik paksa berulang kali justru dapat merusak sistem operasi dan media penyimpanan (SSD/HDD).',
      },
    ],
  },
  {
    id: 'case-2',
    title: 'Kasus 2: Komputer Sangat Lambat Saat Membuka Banyak Aplikasi',
    symptom: 'Saat membuka 15 tab browser, aplikasi desain, dan video bersamaan, kursor mouse bergerak patah-patah.',
    context: 'Kapasitas RAM komputer hanya 4 GB sedangkan aplikasi yang dibuka sangat banyak.',
    hint: 'Ingat komponen mana yang menampung aplikasi yang sedang aktif berjalan!',
    options: [
      {
        id: 'c2-a',
        action: 'Menutup aplikasi dan tab browser yang tidak diperlukan untuk melegakan memori RAM.',
        isCorrect: true,
        explanation:
          'Benar! RAM berfungsi menampung proses yang sedang aktif. Menutup aplikasi yang tidak dipakai langsung membebaskan ruang RAM sehingga kinerja kembali lancar.',
      },
      {
        id: 'c2-b',
        action: 'Menghapus semua foto di flashdisk agar mouse bergerak lebih cepat.',
        isCorrect: false,
        explanation:
          'Tidak berpengaruh. Flashdisk adalah penyimpanan eksternal, bukan memori kerja (RAM) tempat aplikasi aktif dijalankan.',
      },
      {
        id: 'c2-c',
        action: 'Mengecilkan kecerahan monitor agar CPU tidak terlalu lelah.',
        isCorrect: false,
        explanation:
          'Kecerahan layar monitor hanya memengaruhi tampilan visual dan konsumsi daya layar, tidak menambah ruang memori kerja RAM.',
      },
    ],
  },
  {
    id: 'case-3',
    title: 'Kasus 3: Suara Video Pembelajaran Tidak Terdengar',
    symptom: 'Video di monitor berjalan lancar, tetapi tidak ada suara yang keluar dari speaker lab.',
    context: 'Kamu sedang menyiapkan presentasi kelompok di depan kelas.',
    hint: 'Periksa jalur Output audio dari kabel fisik hingga pengaturan volume di Sistem Operasi.',
    options: [
      {
        id: 'c3-a',
        action: 'Mengecek colokan kabel audio speaker, tombol power/volume speaker, dan ikon suara (mute) di taskbar OS.',
        isCorrect: true,
        explanation:
          'Analisis yang sistematis! Masalah audio umumnya disebabkan oleh kabel jack terlepas, speaker belum aktif, atau status Mute pada Sistem Operasi.',
      },
      {
        id: 'c3-b',
        action: 'Menginstal ulang seluruh sistem operasi dari awal.',
        isCorrect: false,
        explanation:
          'Terlalu berlebihan sebelum melakukan pengecekan dasar perangkat keras (kabel/volume) dan pengaturan suara.',
      },
      {
        id: 'c3-c',
        action: 'Memeriksa baki kertas pada printer di sebelah meja.',
        isCorrect: false,
        explanation:
          'Printer adalah perangkat output cetak kertas, tidak berhubungan dengan pemutaran audio.',
      },
    ],
  },
  {
    id: 'case-4',
    title: 'Kasus 4: Tanggung Jawab Setelah Selesai Menggunakan Komputer Lab',
    symptom: 'Bel tanda pergantian jam pelajaran berbunyi dan kamu masih login di akun belajarmu.',
    context: 'Komputer lab akan digunakan oleh kelas lain 5 menit lagi.',
    hint: 'Pikirkan keamanan akun pribadi dan kesehatan perangkat keras.',
    options: [
      {
        id: 'c4-a',
        action: 'Menyimpan berkas tugas, keluar (log out) dari akun pribadi, lalu mematikan PC lewat menu Shut Down.',
        isCorrect: true,
        explanation:
          'Sikap pengguna (Brainware) yang sangat teliti dan bertanggung jawab! Data aman, privasi akun terjaga, dan perangkat keras lab tetap terawat.',
      },
      {
        id: 'c4-b',
        action: 'Langsung meninggalkan meja tanpa menutup akun dan membiarkan PC mati dengan mencabut kabel.',
        isCorrect: false,
        explanation:
          'Kurang bertanggung jawab: akun pribadimu bisa disalahgunakan pengguna berikutnya dan pencabutan kabel paksa merusak komponen.',
      },
      {
        id: 'c4-c',
        action: 'Hanya menekan tombol power di layar monitor lalu langsung pergi.',
        isCorrect: false,
        explanation:
          'Menekan tombol monitor hanya mematikan layar tampilan, sedangkan mesin PC beserta akunmu masih tetap menyala.',
      },
    ],
  },
];

export const EVALUATION_QUESTIONS: EvaluationQuestion[] = [
  {
    id: 'ev-1',
    number: 1,
    type: 'multiple-choice',
    topic: 'Konsep Sistem Komputer',
    objectiveRef: 1,
    question: 'Tiga komponen utama pembentuk sistem komputer yang saling bergantung adalah...',
    options: [
      'Keyboard, Mouse, dan Monitor',
      'Hardware, Software, dan Brainware',
      'CPU, Printer, dan Listrik',
      'Internet, Browser, dan Kabel',
    ],
    correctIndex: 1,
    explanation:
      'Sistem komputer terdiri atas Perangkat Keras (Hardware), Perangkat Lunak (Software), dan Pengguna (Brainware). Ketiganya harus bekerja bersama agar komputer berfungsi.',
  },
  {
    id: 'ev-2',
    number: 2,
    type: 'component-role',
    topic: 'Komponen Input',
    objectiveRef: 2,
    question:
      'Di kasir minimarket, petugas mengarahkan alat pemindai ke kode batang (barcode) kemasan makanan sehingga harga otomatis muncul di layar. Alat pemindai tersebut termasuk perangkat...',
    options: ['Process', 'Output', 'Input', 'Storage'],
    correctIndex: 2,
    explanation:
      'Pemindai barcode memasukkan data kode produk dari luar ke dalam sistem komputer, sehingga termasuk Perangkat Masukan (Input).',
  },
  {
    id: 'ev-3',
    number: 3,
    type: 'multiple-choice',
    topic: 'CPU & Motherboard',
    objectiveRef: 2,
    question:
      'Komponen di dalam CPU yang bertugas melakukan perhitungan matematika dan perbandingan logika disebut...',
    options: [
      'ALU (Arithmetic Logic Unit)',
      'Power Supply Unit (PSU)',
      'Solid State Drive (SSD)',
      'Optical Sensor',
    ],
    correctIndex: 0,
    explanation:
      'Di dalam CPU terdapat ALU (Arithmetic Logic Unit) untuk operasi hitung dan logika, serta CU (Control Unit) untuk mengendalikan eksekusi instruksi.',
  },
  {
    id: 'ev-4',
    number: 4,
    type: 'case-analysis',
    topic: 'RAM vs Storage',
    objectiveRef: 3,
    scenario:
      'Budi sedang mengedit poster di komputer. Tiba-tiba aliran listrik padam sebelum ia menekan tombol Save, sehingga hasil editan terakhir hilang.',
    question: 'Mengapa hal tersebut terjadi?',
    options: [
      'Data editan masih tersimpan sementara di RAM yang bersifat volatile (hilang saat listrik mati).',
      'Monitor tidak dapat merekam gambar poster secara permanen.',
      'CPU langsung menghapus seluruh isi SSD ketika listrik terputus.',
      'Mouse membatalkan perintah gambar saat listrik mati.',
    ],
    correctIndex: 0,
    explanation:
      'Data aplikasi yang sedang dibuka ditempatkan di RAM. Karena RAM bersifat volatile, isinya terhapus ketika listrik padam jika belum disimpan ke SSD/HDD.',
  },
  {
    id: 'ev-5',
    number: 5,
    type: 'multiple-choice',
    topic: 'Perangkat Lunak (Software)',
    objectiveRef: 1,
    question: 'Manakah fungsi utama Sistem Operasi (seperti Windows atau Linux) pada komputer?',
    options: [
      'Menghasilkan arus listrik untuk kipas pendingin.',
      'Mengelola perangkat keras, berkas, memori, dan menjembatani aplikasi dengan hardware.',
      'Mencetak dokumen secara nirkabel tanpa tinta.',
      'Menambah kapasitas fisik keping RAM secara otomatis.',
    ],
    correctIndex: 1,
    explanation:
      'Sistem Operasi adalah perangkat lunak inti yang mengatur seluruh sumber daya hardware serta menyediakan layanan agar aplikasi bisa berjalan.',
  },
  {
    id: 'ev-6',
    number: 6,
    type: 'multiple-choice',
    topic: 'Siklus Kerja IPOS',
    objectiveRef: 3,
    question: 'Urutan siklus dasar pengolahan data pada sistem komputer yang benar adalah...',
    options: [
      'Output → Input → Storage → Process',
      'Process → Input → Output → Storage',
      'Input → Process → Output / Storage',
      'Storage → Output → Process → Input',
    ],
    correctIndex: 2,
    explanation:
      'Komputer menerima masukan (Input), mengolahnya di CPU/RAM (Process), lalu menyajikan hasil (Output) serta menyimpannya secara permanen (Storage).',
  },
  {
    id: 'ev-7',
    number: 7,
    type: 'multiple-choice',
    topic: 'Sistem Biner (STEM)',
    objectiveRef: 3,
    question:
      'Komputer memproses seluruh data menggunakan sistem bilangan biner (0 dan 1). Berapa jumlah bit yang menyusun 1 Byte?',
    options: ['2 bit', '4 bit', '8 bit', '16 bit'],
    correctIndex: 2,
    explanation:
      '1 Byte terdiri atas 8 bit (8 digit biner 0/1), cukup untuk merepresentasikan satu karakter huruf atau simbol ASCII.',
  },
  {
    id: 'ev-8',
    number: 8,
    type: 'component-role',
    topic: 'Perangkat Penyimpanan',
    objectiveRef: 4,
    question:
      'Mengapa banyak laptop modern memilih SSD dibanding HDD sebagai tempat menginstal Sistem Operasi?',
    options: [
      'Karena SSD berbasis chip memori flash sehingga jauh lebih cepat, senyap, dan tahan guncangan.',
      'Karena SSD memiliki piringan besi yang berputar lebih besar.',
      'Karena SSD bisa mengeluarkan suara audio tanpa speaker.',
      'Karena SSD dapat menampilkan gambar seperti monitor.',
    ],
    correctIndex: 0,
    explanation:
      'SSD tidak memiliki komponen mekanik bergerak seperti HDD, sehingga kecepatan baca-tulis data dan waktu booting jauh lebih cepat serta tahan guncangan.',
  },
  {
    id: 'ev-9',
    number: 9,
    type: 'case-analysis',
    topic: 'Analisis Masalah',
    objectiveRef: 5,
    scenario:
      'Sebuah komputer lab berjalan sangat lambat saat membuka belasan tab browser dan aplikasi penyunting foto bersamaan.',
    question: 'Tindakan paling tepat untuk mengatasi masalah tersebut adalah...',
    options: [
      'Menutup tab dan aplikasi yang tidak dipakai agar beban RAM berkurang.',
      'Melepas kabel keyboard dari port USB.',
      'Menaikkan volume speaker hingga maksimal.',
      'Mematikan monitor selama 5 detik lalu menyalakannya lagi.',
    ],
    correctIndex: 0,
    explanation:
      'Membuka banyak aplikasi sekaligus memenuhi kapasitas RAM. Menutup aplikasi yang tidak diperlukan akan mengosongkan ruang RAM sehingga sistem kembali responsif.',
  },
  {
    id: 'ev-10',
    number: 10,
    type: 'case-analysis',
    topic: 'Sikap Bijak & Perawatan',
    objectiveRef: 6,
    question:
      'Manakah tindakan yang menunjukkan sikap bertanggung jawab saat menggunakan komputer laboratorium sekolah?',
    options: [
      'Mematikan komputer melalui menu Shut Down dan keluar (log out) dari akun pribadi setelah selesai.',
      'Meletakkan botol air minum terbuka di atas keyboard saat mengetik.',
      'Langsung mencabut kabel listrik dari stopkontak agar cepat pulang.',
      'Mengubah pengaturan akun milik siswa lain tanpa izin.',
    ],
    correctIndex: 0,
    explanation:
      'Prosedur Shut Down menjaga kesehatan sistem operasi dan media penyimpanan, sementara log out melindungi keamanan akun pribadi di perangkat bersama.',
  },
];

export const BADGES: BadgeInfo[] = [
  {
    id: 'explorer',
    title: 'Penjelajah Lab 3D',
    description: 'Mengamati minimal 5 komponen perangkat keras di Laboratorium 3D.',
    criteria: '5+ Komponen 3D',
    color: '#06B6D4',
  },
  {
    id: 'classifier',
    title: 'Ahli Klasifikasi IPOS',
    description: 'Menyelesaikan Misi 1 pengelompokan perangkat keras dengan skor ≥ 70.',
    criteria: 'Misi 1 ≥ 70',
    color: '#10B981',
  },
  {
    id: 'architect',
    title: 'Arsitek Motherboard',
    description: 'Menyelesaikan Misi 2 & Misi 3 tentang perakitan peran dan siklus data.',
    criteria: 'Misi 2 & 3 Selesai',
    color: '#8B5CF6',
  },
  {
    id: 'detective',
    title: 'Detektif Sistem Andal',
    description: 'Menyelesaikan Misi 4 pemecahan masalah komputer dan etika digital.',
    criteria: 'Misi 4 Selesai',
    color: '#F59E0B',
  },
  {
    id: 'master',
    title: 'Master Sistem Komputer',
    description: 'Meraih nilai Evaluasi Akhir ≥ 80 dan menuliskan refleksi belajar.',
    criteria: 'Evaluasi ≥ 80',
    color: '#38BDF8',
  },
];
