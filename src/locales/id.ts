export default {
  app: {
    name: 'ProcessQueue Scheduler',
    shortName: 'ProcessQueue',
    tagline: 'Lihat Setiap Proses. Pahami Setiap Keputusan.',
    versionLabel: 'Versi',
    aboutDescription:
      'Simulator penjadwalan CPU interaktif untuk memahami cara sistem operasi memilih proses berikutnya.',
  },
  common: {
    settings: 'Pengaturan',
    close: 'Tutup',
    cancel: 'Batal',
    confirm: 'Konfirmasi',
    optional: 'Opsional',
    processCount: '{count} proses',
  },
  header: {
    settingsLabel: 'Buka pengaturan',
  },
  sidebar: {
    configurationTitle: 'Konfigurasi',
    configurationDescription: 'Pilih algoritma dan siapkan kumpulan proses.',
    algorithmLabel: 'Algoritma penjadwalan',
    algorithmPlaceholder: 'Pilih algoritma',
    algorithmSearchPlaceholder: 'Cari algoritma...',
    algorithmEmpty: 'Algoritma tidak ditemukan.',
    inputModeLabel: 'Input proses',
    inputModeDescription: 'Beralih antara penyiapan cepat dan tabel proses manual.',
    quickInput: 'Input Cepat',
    interactiveInput: 'Input Interaktif',
    parametersTitle: 'Parameter algoritma',
    parametersDescription:
      'Hanya parameter yang relevan dengan algoritma terpilih yang ditampilkan.',
    parametersEmpty: 'Algoritma ini tidak memiliki parameter tambahan.',
  },
  quickInput: {
    title: 'Penyiapan cepat',
    description: 'Tentukan jumlah proses, lalu sesuaikan bila diperlukan.',
    countLabel: 'Jumlah proses',
    decrease: 'Kurangi satu proses',
    increase: 'Tambah satu proses',
    rangeHint: 'Rentang yang diizinkan: {min}–{max} proses.',
    limitHint: 'Batas proses untuk mode input ini sudah tercapai.',
    summary:
      'Proses mendapat ID berurutan dengan waktu kedatangan, waktu burst, dan prioritas acak.',
    randomize: 'Acak ulang',
  },
  interactiveInput: {
    title: 'Tabel proses',
    description: 'Ubah waktu kedatangan, waktu burst, dan prioritas setiap proses.',
    process: 'Proses',
    arrival: 'AT',
    burst: 'BT',
    priority: 'Prioritas',
    addProcess: 'Tambah proses',
    removeProcess: 'Hapus {label}',
    limitReached: 'Maksimal {max} proses tercapai.',
    minimumReached: 'Minimal {min} proses diperlukan.',
    invalidBurst: 'Waktu burst harus lebih dari 0.',
    importProcesses: 'Impor',
    importFromFile: 'Dari file (.csv)',
    importFromText: 'Tempel teks',
    importDialogTitle: 'Impor proses dari CSV',
    importDialogDescription:
      'Tempel CSV dengan format template persis untuk algoritma terpilih. Satu baris tidak valid menolak seluruh impor dan data Anda saat ini tidak berubah.',
    importPlaceholder: 'arrival,burst,priority\n0,5,2\n1,3,1',
    importTipsTitle: 'Tips: siapkan CSV dengan asisten AI',
    importTipsBody:
      'Punya dokumen atau tabel dengan format lain? Minta agen AI mengonversinya. Salin prompt ini, lampirkan atau tempel dokumen Anda, lalu tempel hasilnya di sini:',
    importPromptWithPriority:
      'Ubah data yang saya berikan menjadi tabel CSV untuk simulator penjadwalan CPU.\nAlgoritma penjadwalan yang dipilih adalah {algorithm}.\nGunakan persis kolom berikut: arrival,burst,priority\n- arrival: waktu kedatangan dalam ms (bilangan bulat >= 0)\n- burst: waktu burst dalam ms (bilangan bulat > 0)\n- priority: bilangan bulat, nilai lebih kecil berarti prioritas lebih tinggi\nContoh keluaran:\n{example}\nKeluarkan hanya teks CSV. Tanpa penjelasan, tanpa code fence.',
    importPromptWithoutPriority:
      'Ubah data yang saya berikan menjadi tabel CSV untuk simulator penjadwalan CPU.\nAlgoritma penjadwalan yang dipilih adalah {algorithm}.\nGunakan persis kolom berikut: arrival,burst\n- arrival: waktu kedatangan dalam ms (bilangan bulat >= 0)\n- burst: waktu burst dalam ms (bilangan bulat > 0)\nJangan sertakan kolom priority; algoritma ini tidak menggunakan prioritas.\nContoh keluaran:\n{example}\nKeluarkan hanya teks CSV. Tanpa penjelasan, tanpa code fence.',
    importSectionTemplate: 'Template',
    importSectionImport: 'Impor',
    downloadTemplate: 'Unduh template CSV',
    importWarningTruncated:
      'Terdeteksi lebih dari {max} baris data. Hanya {max} baris pertama yang diimpor.',
    importErrorEmpty: 'Tidak ada data. Tempel teks CSV atau pilih file terlebih dahulu.',
    importErrorMissingHeader: 'Baris header tidak ditemukan. Kolom yang diharapkan: {expected}.',
    importErrorWrongColumns: 'Kolom tidak sesuai ({found}). Kolom yang diharapkan: {expected}.',
    importErrorInvalidRow:
      'Data tidak valid pada baris {line}. Nilai harus bilangan bulat dengan arrival >= 0 dan burst > 0.',
    importErrorTooFewRows: 'Hanya ditemukan {count} baris data. Minimal {min} proses diperlukan.',
    importErrorKept: 'Data proses Anda saat ini tidak diubah.',
    copyPrompt: 'Salin prompt',
    copied: 'Tersalin',
    importAction: 'Impor',
    importEmpty: 'Tidak ditemukan baris valid. Periksa formatnya lalu coba lagi.',
    invalidArrival: 'Waktu kedatangan tidak boleh negatif.',
    invalidPriority: 'Prioritas harus berupa bilangan bulat.',
  },
  parameters: {
    timeQuantum: 'Time Quantum',
    timeQuantumHint: 'Setiap proses berjalan paling lama sejumlah unit waktu ini per giliran.',
    quantumRange: 'Rentang valid: 1–10.',
    priorityScale: 'Skala prioritas',
    priorityScaleDescription:
      'Angka lebih kecil berarti prioritas lebih tinggi. Setiap baris proses menampilkan kolom prioritas.',
  },
  playground: {
    title: 'Simulation Playground',
    description: 'Pratinjau timeline dan kontrol pemutaran.',
    chartTitle: 'Gantt Chart',
    chartPlaceholder: 'Visualisasi Gantt Chart tersedia pada tahap berikutnya.',
    chartReady: 'Playground Siap',
    chartErrorState: 'Playground Error, Periksa input Anda',
    arrival: 'kedatangan',
    scenario: {
      arrival: '{label} tiba pada {time}ms.',
      arrivalQueued: '{label} tiba pada {time}ms dan menunggu dalam antrian.',
      dispatch: '{label} mulai berjalan pada {time}ms setelah proses sebelumnya selesai.',
      dispatchShortest:
        '{label} berjalan berikutnya pada {time}ms sebagai proses terpendek yang menunggu.',
      dispatchPriority: '{label} (prioritas {priority}) berjalan berikutnya pada {time}ms.',
      dispatchHighestRatio:
        '{label} berjalan berikutnya pada {time}ms dengan rasio respons tertinggi.',
      dispatchResumed: '{label} dilanjutkan pada {time}ms dengan sisa {remaining}ms.',
      dispatchPriorityResumed: '{label} (prioritas {priority}) dilanjutkan pada {time}ms.',
      preempted: '{label} dihentikan paksa pada {time}ms dengan sisa {remaining}ms.',
      dispatchRoundRobin: '{label} berjalan berikutnya pada {time}ms sesuai urutan FIFO.',
      quantumExpired:
        'Kuantum berakhir pada {time}ms; {label} kembali ke belakang antrian dengan sisa {remaining}ms.',
      burst: '{label} berjalan selama {duration}ms sejak {time}ms.',
      idle: 'CPU menganggur sejak {time}ms selama {duration}ms.',
      completed: 'Simulasi selesai pada {time}ms.',
    },

    hide: 'Sembunyikan playground',
    show: 'Tampilkan playground',
    emptyTitle: 'Belum ada simulasi',
    emptyDescription: 'Siapkan minimal {min} proses untuk memulai simulasi.',
    currentTime: 'Waktu saat ini',

    idle: 'Menganggur',
    none: '—',
    queueEmpty: 'Kosong',
    states: {
      initial: 'Awal',
      ready: 'Siap',
      running: 'Berjalan',
      paused: 'Jeda',
      completed: 'Selesai',
    },
  },
  controls: {
    play: 'Putar',
    pause: 'Hentikan',
    reset: 'Atur ulang',
    previous: 'Langkah sebelumnya',
    next: 'Langkah berikutnya',
    speed: 'Kecepatan pemutaran',
    speedLabel: '{value}x',
  },
  educational: {
    sectionTitle: 'Pelajari algoritma',
    scenarioTitle: 'Skenario',
    scenarioListTitle: 'Langkah skenario',
    scenarioListDescription: 'Lompat ke langkah manapun dari simulasi saat ini.',
    scenarioJump: 'Lompat ke langkah {step}',
    scenarioCurrent: 'Langkah saat ini',
    scenarioStepOf: 'Langkah {current} dari {total}',
    scenarioOpenList: 'Buka daftar skenario',
    explanationTitle: 'Cara kerjanya',
    prosTitle: 'Kelebihan',
    consTitle: 'Kekurangan',
    resultsTitle: 'Hasil perhitungan',
    resultsDescription:
      'Dihitung dari proses Anda saat ini. Arahkan kursor atau fokus ke sebuah nilai untuk melihat rumusnya.',
    resultsPlaceholderNote: 'Nilai dihitung dari input proses saat ini.',
    average: 'Rata-rata',
    table: {
      process: 'Proses',
      arrival: 'AT',
      burst: 'BT',
      completion: 'CT',
      turnaround: 'TAT',
      waiting: 'WT',
      response: 'RT',
    },
    formulasTitle: 'Rumus',
    formulasDescription: 'Metrik di atas mengikuti definisi standar berikut.',
    formulas: {
      turnaround: 'Turnaround Time',
      turnaroundDescription: 'Total waktu sejak kedatangan hingga proses selesai.',
      waiting: 'Waiting Time',
      waitingDescription: 'Waktu yang dihabiskan menunggu di antrian siap.',
      response: 'Response Time',
      responseDescription:
        'Jeda antara kedatangan dan alokasi CPU pertama. ST adalah waktu proses pertama kali mulai dieksekusi.',
      averageTurnaround: 'Rata-rata Turnaround Time',
      averageTurnaroundDescription: 'Rata-rata turnaround time seluruh proses.',
      averageWaiting: 'Rata-rata Waiting Time',
      averageWaitingDescription: 'Rata-rata waiting time seluruh proses.',
      averageResponse: 'Rata-rata Response Time',
      averageResponseDescription: 'Rata-rata response time seluruh proses.',
    },
    empty: 'Belum ada data proses untuk ditampilkan.',
  },
  settings: {
    title: 'Pengaturan',
    description: 'Preferensi dan informasi aplikasi.',
    languageTitle: 'Bahasa',
    languageDescription: 'Pilih bahasa antarmuka.',
    english: 'English',
    indonesian: 'Bahasa Indonesia',
    dataTitle: 'Data aplikasi',
    dataDescription:
      'Atur ulang konfigurasi playground saat ini. Algoritma, proses, dan simulasi kembali ke nilai awal.',
    resetAction: 'Atur ulang data aplikasi',
    resetTitle: 'Atur ulang data aplikasi?',
    resetDescription:
      'Algoritma terpilih, mode input, proses, dan kontrol simulasi kembali ke nilai awal. Tindakan ini tidak dapat dibatalkan.',
    resetConfirm: 'Atur ulang',
    aboutTitle: 'Tentang',
    aboutDescription:
      'ProcessQueue Scheduler adalah playground edukasi penjadwalan CPU. Amati keputusan tiap algoritma langkah demi langkah dan periksa perhitungan di baliknya.',
    version: 'Versi {version}',
  },
  algorithms: {
    groups: {
      basic: 'Dasar',
      shortest: 'Shortest Job First',
      priority: 'Prioritas',
      fairness: 'Keadilan',
    },
    content: {
      fcfs: {
        scenario:
          'Proses tiba di CPU sesuai urutan kedatangan, dan penjadwal melayaninya satu per satu.',
        explanation:
          'First Come First Serve menjalankan proses berdasarkan urutan kedatangan. Setelah memperoleh CPU, proses berjalan hingga selesai sehingga tidak ada preemption. Bila CPU menganggur sementara proses berikutnya belum tiba, CPU menunggu.',
        advantages: [
          'Sederhana diterapkan dan mudah dipahami',
          'Tidak ada starvation — semua proses akhirnya berjalan',
          'Overhead penjadwalan rendah',
        ],
        disadvantages: [
          'Proses panjang menunda semua proses di belakangnya (efek konvoi)',
          'Rata-rata waktu tunggu buruk saat waktu burst bervariasi',
          'Kurang cocok untuk beban kerja interaktif',
        ],
      },
      'sjf-nonpreemptive': {
        scenario: 'Proses pendek dilayani lebih dahulu, meskipun proses panjang tiba lebih awal.',
        explanation:
          'SJF non-preemptive memilih proses dengan waktu burst terpendek di antara proses yang sudah menunggu, lalu menjalankannya hingga selesai. Bila semua proses tersedia bersamaan, algoritma ini menghasilkan rata-rata waktu tunggu minimum.',
        advantages: [
          'Rata-rata waktu tunggu minimum di antara algoritma non-preemptive',
          'Proses pendek cepat selesai',
          'Aturan sederhana: burst terpendek lebih dahulu',
        ],
        disadvantages: [
          'Waktu burst harus diketahui atau diperkirakan',
          'Proses panjang berisiko starvation',
          'Mengabaikan urutan kedatangan',
        ],
      },
      'sjf-preemptive': {
        scenario: 'Penjadwal mengevaluasi ulang antrian siap setiap kali proses baru tiba.',
        explanation:
          'Dikenal juga sebagai Shortest Remaining Time First, penjadwal membandingkan sisa waktu burst proses yang berjalan dengan waktu burst proses yang baru tiba. Bila pendatang membutuhkan waktu lebih sedikit, proses berjalan di-preempt dan dikembalikan ke antrian siap.',
        advantages: [
          'Rata-rata waktu tunggu lebih rendah daripada SJF non-preemptive',
          'Cepat merespons proses pendek yang baru tiba',
          'Baik untuk beban batch dengan waktu burst diketahui',
        ],
        disadvantages: [
          'Context switch yang sering menambah overhead',
          'Proses panjang dapat mengalami starvation',
          'Memerlukan estimasi waktu burst yang akurat',
        ],
      },
      'priority-nonpreemptive': {
        scenario:
          'Setiap proses memiliki nilai prioritas, dan penjadwal melayani proses tersedia dengan prioritas tertinggi.',
        explanation:
          'Priority scheduling non-preemptive memilih proses siap dengan prioritas terbaik dan menjalankannya hingga selesai. Makna terbaik bergantung konvensi: pada aplikasi ini angka lebih kecil berarti prioritas lebih tinggi.',
        advantages: [
          'Pekerjaan penting dapat dilayani lebih dahulu',
          'Aturan pemilihan sederhana',
          'Mendukung sistem dengan tingkat kepentingan eksplisit',
        ],
        disadvantages: [
          'Proses berprioritas rendah dapat starvation',
          'Penetapan prioritas bisa subjektif',
          'Pekerjaan panjang berprioritas tinggi memblokir yang lain',
        ],
      },
      'priority-preemptive': {
        scenario: 'Proses yang tiba dapat langsung menyela pekerjaan berprioritas lebih rendah.',
        explanation:
          'Priority scheduling preemptive membandingkan prioritas setiap proses yang tiba dengan proses yang sedang berjalan. Bila pendatang berprioritas lebih tinggi, CPU langsung berpindah. Aging sering ditambahkan untuk mencegah starvation.',
        advantages: [
          'Proses kritis langsung mendapat CPU saat tiba',
          'Cocok untuk beban real-time atau mendesak',
          'Prioritas tetap bermakna selama eksekusi',
        ],
        disadvantages: [
          'Preemption yang sering meningkatkan overhead',
          'Risiko starvation tanpa aging',
          'Priority inversion dapat terjadi pada sumber daya bersama',
        ],
      },
      'round-robin': {
        scenario: 'Setiap proses memperoleh CPU paling lama satu time quantum per giliran.',
        explanation:
          'Round Robin memakai antrian siap melingkar. Penjadwal menjalankan proses di depan antrian selama satu time quantum, lalu memindahkannya ke belakang bila masih membutuhkan waktu. Proses yang tiba tepat saat quantum habis masuk antrean sebelum proses yang baru dihentikan. Pemilihan quantum menyeimbangkan responsivitas dan overhead context switch.',
        advantages: [
          'Pembagian CPU adil untuk setiap proses',
          'Waktu respons sangat baik untuk beban interaktif',
          'Tidak ada starvation',
        ],
        disadvantages: [
          'Quantum kecil menyebabkan banyak context switch',
          'Quantum besar berperilaku seperti FCFS',
          'Rata-rata waktu tunggu lebih tinggi daripada SJF',
        ],
      },
      hrn: {
        scenario:
          'Response ratio menyeimbangkan waktu tunggu dan waktu burst agar proses pendek maupun proses lama tetap terlayani.',
        explanation:
          'Highest Response Ratio Next menghitung response ratio (waktu tunggu ditambah waktu burst, dibagi waktu burst) untuk setiap proses siap dan memilih nilai terbesar. Rasio meningkat seiring lamanya menunggu sehingga starvation terhindar, sementara proses pendek tetap bernilai tinggi.',
        advantages: [
          'Mencegah starvation melalui aging',
          'Mengutamakan proses pendek tanpa mengabaikan yang menunggu lama',
          'Kompromi baik antara SJF dan FCFS',
        ],
        disadvantages: [
          'Perlu perhitungan rasio pada setiap dispatch',
          'Tetap membutuhkan estimasi waktu burst',
          'Umumnya non-preemptive',
        ],
      },
    },
  },
}
