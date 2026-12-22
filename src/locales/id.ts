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
  decision: {
    title: 'Mengapa proses ini?',
    empty: 'Jalankan simulasi untuk melihat alasan di balik setiap keputusan penjadwal.',
    atTime: 'Keputusan pada {time}ms',
    candidates: 'Proses yang dibandingkan',
    chosen: 'Terpilih',
    columns: {
      process: 'Proses',
      arrivalTime: 'Kedatangan',
      burstTime: 'Burst',
      remainingTime: 'Sisa burst',
      priority: 'Prioritas',
      responseRatio: 'Response ratio',
      queuePosition: 'Posisi antrean',
    },
    only: '{label} mendapat CPU karena hanya proses itu yang siap.',
    lead: {
      dispatch: '{label} mendapat CPU',
      keeps: '{label} tetap memegang CPU',
      preempts: '{label} mengambil alih CPU dari {running}',
    },
    because: {
      arrivalTime: 'karena tiba paling awal, yaitu pada {value}ms.',
      burstTime: 'karena burst time {value}ms adalah yang terpendek.',
      remainingTime: 'karena sisa burst {value}ms adalah yang terpendek.',
      priority: 'karena prioritas {value} adalah yang tertinggi (angka lebih kecil menang).',
      responseRatio: 'karena response ratio {value} adalah yang terbesar.',
      queuePosition: 'karena berada paling depan di ready queue: {queue}.',
    },
    tie: 'Nilainya seri dengan {others}, jadi ditentukan oleh urutan kedatangan, lalu urutan input.',
    keepsTie:
      'Nilainya seri dengan {others}, dan nilai seri tidak menghentikan proses yang sedang berjalan.',
  },
  prediction: {
    toggle: 'Mode Prediksi',
    questionDispatch: 'Pada {time}ms CPU membutuhkan proses berikutnya. Proses mana yang berjalan?',
    questionArrival:
      '{running} sedang berjalan saat {arrivals} tiba pada {time}ms. Proses mana yang memegang CPU setelahnya?',
    details: {
      arrivalTime: 'AT {value}',
      burstTime: 'BT {value}',
      remainingTime: 'sisa {value}ms',
      priority: 'prioritas {value}',
    },
    skip: 'Lewati',
    continue: 'Lanjutkan',
    correct: 'Tepat!',
    incorrect: 'Belum tepat. Anda memilih {label}.',
    summary: 'Anda menebak {correct} dari {total} keputusan dengan benar.',
    noQuestions:
      'Kumpulan proses ini tidak pernah memberi penjadwal pilihan. Coba proses yang waktunya lebih bertumpuk.',
    skipped: 'Tidak dijawab: {count}.',
    review: 'Tinjau jawaban yang salah:',
    reviewAt: 'Tinjau keputusan pada {time}ms',
    restart: 'Ulangi',
    hiddenTitle: 'Hasil disembunyikan sementara',
    hidden:
      'Mode Prediksi menampilkan perhitungan dan perbandingan setelah simulasi selesai, supaya jawabannya tidak terlihat lebih dulu.',
  },
  goals: {
    title: 'Tujuan belajar',
    intro: 'Setelah mempelajari algoritma ini, Anda diharapkan mampu:',
  },
  comparison: {
    title: 'Bandingkan algoritma',
    description: 'Semua algoritma dijalankan pada proses Anda saat ini.',
    show: 'Tampilkan perbandingan',
    hide: 'Sembunyikan perbandingan',
    algorithm: 'Algoritma',
    metrics: {
      turnaroundTime: 'Rerata TAT',
      waitingTime: 'Rerata WT',
      responseTime: 'Rerata RT',
      contextSwitches: 'Context switch',
    },
    best: 'terendah',
    current: 'Dipilih',
    open: 'Simulasikan {name}',
    legend: 'menandai nilai terendah di tiap kolom. Round Robin memakai time quantum {quantum}.',
    priorities: 'Algoritma prioritas memakai: {list}.',
  },
  cases: {
    title: 'Studi kasus',
    description: 'Muat kumpulan proses yang sudah disiapkan dan amati apa yang ditunjukkannya.',
    observe: 'Yang perlu diamati',
    reflect: 'Pertanyaan refleksi',
    confirmTitle: 'Ganti proses Anda?',
    confirmDescription:
      'Memuat kasus ini mengganti proses yang Anda masukkan. Tindakan ini tidak dapat dibatalkan.',
    confirmAction: 'Muat kasus',
    items: {
      rrSimultaneous: {
        title: 'RR: datang bersamaan',
        observe:
          'Dengan quantum 3, tidak ada proses yang menguasai CPU. Proses yang belum selesai kembali ke belakang antrean.',
        reflect: 'P2 memiliki burst terpendek. Mengapa tetap menunggu 12ms?',
      },
      rrStaggered: {
        title: 'RR: datang bertahap',
        observe: 'Pada 2ms, P3 tiba tepat saat quantum P1 habis. P3 masuk antrean sebelum P1.',
        reflect: 'Bagaimana urutannya berubah jika P1 masuk antrean lebih dulu?',
      },
      rrExercise: {
        title: 'RR: latihan mandiri',
        observe: 'Mode Prediksi aktif. Tentukan sendiri setiap giliran sebelum menjawab.',
        reflect: 'Hitung CT, TAT, WT, dan RT di kertas, lalu cocokkan dengan tabel hasil.',
      },
      rrSmallQuantum: {
        title: 'Quantum terlalu kecil atau besar',
        observe:
          'Quantum 1 membuat CPU berganti proses hampir setiap milidetik. Ubah menjadi 10: urutannya sama dengan FCFS.',
        reflect: 'Jika setiap context switch memakan 1ms, quantum berapa yang Anda pilih?',
      },
      convoy: {
        title: 'Efek konvoi',
        observe:
          'P1 membutuhkan 24ms, sehingga dua proses pendek menunggu di belakangnya. Rata-rata waktu tunggunya 17ms.',
        reflect:
          'Ganti ke SJF. Mengapa rata-ratanya turun menjadi 3ms padahal total pekerjaannya sama?',
      },
      sjfPreemption: {
        title: 'Menyela demi proses pendek',
        observe:
          'P2 tiba pada 1ms dan butuh 4ms, sedangkan P1 masih butuh 7ms. P2 mengambil alih CPU.',
        reflect: 'P4 tiba pada 3ms dengan burst 5ms. Mengapa tidak menyela P2?',
      },
      starvation: {
        title: 'Risiko starvation',
        observe:
          'P1 tiba paling awal, tetapi prioritasnya paling rendah. Setiap kedatangan baru menundanya, sehingga ia selesai paling akhir.',
        reflect:
          'Apa yang terjadi pada P1 jika proses penting terus berdatangan? Bagaimana aging membantu?',
      },
      hrnBalance: {
        title: 'HRN: jalan tengah',
        observe:
          'Pada 6ms, P2 (burst 8) sudah menunggu lebih lama daripada P3 yang lebih pendek (burst 4). HRN memilih P2.',
        reflect: 'Ganti ke SJF. Proses mana yang didahulukan sekarang, dan apakah itu lebih adil?',
      },
    },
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
        goals: [
          'Menentukan urutan eksekusi dari waktu kedatangan',
          'Menghitung CT, TAT, WT, dan RT dari Gantt chart',
          'Menjelaskan bagaimana satu proses panjang menyebabkan efek konvoi',
        ],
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
        goals: [
          'Memilih proses berikutnya dengan membandingkan burst time',
          'Menjelaskan mengapa mendahulukan proses pendek menurunkan rata-rata waktu tunggu',
          'Mengenali kapan proses panjang berisiko starvation',
        ],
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
        goals: [
          'Menentukan apakah proses yang tiba menyela proses yang berjalan',
          'Melacak sisa burst time setelah setiap penyelaan',
          'Membandingkan hasilnya dengan SJF non-preemptive',
        ],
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
        goals: [
          'Memilih proses berikutnya berdasarkan nilai prioritas',
          'Menjelaskan mengapa proses yang berjalan tidak pernah disela',
          'Mengenali proses yang berisiko starvation',
        ],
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
        goals: [
          'Menentukan kapan proses yang baru tiba mengambil alih CPU',
          'Menjelaskan bagaimana starvation menimpa proses berprioritas rendah',
          'Menjelaskan bagaimana aging mencegah starvation',
        ],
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
        goals: [
          'Menjelaskan prinsip Round Robin dan sifat preemptive-nya',
          'Menjelaskan ready queue, time quantum, dan pergantian proses',
          'Menyusun Gantt chart serta menghitung CT, TAT, WT, dan RT',
          'Menilai dampak ukuran quantum terhadap respons dan overhead',
        ],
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
        goals: [
          'Menghitung response ratio pada setiap keputusan',
          'Menjelaskan mengapa rasio meningkat selama proses menunggu',
          'Membandingkan HRN dengan FCFS dan SJF',
        ],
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
