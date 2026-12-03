import type { ChapterConfig, ChapterData } from '../types/quiz';

export const SOURCE_BOOK_INFO = {
  title: 'Pendidikan Pancasila untuk SD/MI Kelas V',
  authors: 'Adi Darma Indra, Abdul Azis, dan Luh Gede Maya Wirastuti Dewi',
  publisher: 'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi (2023)',
  pdfPath: '/assets/aistudio/Pendidikan-Pancasila-BS-KLS-V_copy_compressed_eb413508.pdf',
  coverImage: '/src/assets/images/buku_pendidikan_pancasila_cover_1796214509145.jpg',
  coverAlt: 'Sampul Buku Pendidikan Pancasila untuk SD/MI Kelas V Kurikulum Merdeka',
};

export const HERO_ILLUSTRATION = {
  src: '/src/assets/images/pancasila_hero_cartoon_1796214031031.jpg',
  alt: 'Ilustrasi kartun pelajar Indonesia memegang buku belajar bersama lambang Garuda Pancasila dan pita Merah Putih',
};

export const DEFAULT_CHAPTER_CONFIGS: Record<string, ChapterConfig> = {
  'bab-1': {
    chapterId: 'bab-1',
    difficulty: 'Mudah',
    status: 'Aktif',
  },
  'bab-2': {
    chapterId: 'bab-2',
    difficulty: 'Sedang',
    status: 'Aktif',
  },
  'bab-3': {
    chapterId: 'bab-3',
    difficulty: 'Sedang',
    status: 'Aktif',
  },
  'bab-4': {
    chapterId: 'bab-4',
    difficulty: 'Sulit',
    status: 'Aktif',
  },
};

export const CHAPTERS_DATA: ChapterData[] = [
  {
    id: 'bab-1',
    number: 1,
    title: 'Pancasila dalam Kehidupanku',
    subtitle: 'Sejarah kelahiran Pancasila, keteladanan pendiri bangsa, dan pembiasaan perilaku Pancasila.',
    sourcePages: 'Halaman 1–34',
    illustrationSrc: '/src/assets/images/bab1_pancasila_cartoon_1796214028462.jpg',
    illustrationAlt:
      'Ilustrasi kartun siswa sekolah dasar bermusyawarah di kelas dengan lambang Garuda Pancasila dan bendera Merah Putih',
    bookHighlights: [
      {
        id: 'bab1-hl-1',
        title: 'Pembuka Bab 1: Gotong Royong di Kelas',
        caption: 'Ilustrasi pembuka bab tentang kerja sama siswa membersihkan kelas sebagai pengamalan nilai Pancasila.',
        bookPage: 'Hal. Buku 1',
        pdfPage: 19,
        imageSrc: '/src/assets/images/buku/bab1_pembuka_p19.jpg',
        imageAlt: 'Halaman pembuka Bab 1 buku Pendidikan Pancasila tentang siswa bergotong royong membersihkan kelas',
      },
      {
        id: 'bab1-hl-2',
        title: 'Komik Pancasila: Pemilihan Ketua Kelas',
        caption: 'Kisah bergambar musyawarah pemilihan ketua kelas V secara adil dan demokratis.',
        bookPage: 'Hal. Buku 7',
        pdfPage: 25,
        imageSrc: '/src/assets/images/buku/bab1_komik_p25.jpg',
        imageAlt: 'Halaman komik Pancasila buku kelas V mengenai pemilihan ketua kelas melalui musyawarah',
      },
      {
        id: 'bab1-hl-3',
        title: 'Gambar 1.6: Lambang Garuda & Kelahiran Pancasila',
        caption: 'Lambang sila-sila Pancasila beserta ringkasan sidang BPUPK 1 Juni, Piagam Jakarta 22 Juni, dan PPKI 18 Agustus 1945.',
        bookPage: 'Hal. Buku 14',
        pdfPage: 32,
        imageSrc: '/src/assets/images/buku/bab1_sejarah_p32.jpg',
        imageAlt: 'Gambar 1.6 Pancasila dan sejarah sidang BPUPK, Piagam Jakarta, serta PPKI pada halaman 14 buku',
      },
      {
        id: 'bab1-hl-4',
        title: 'Gambar 1.7: Lini Masa Sejarah Pancasila',
        caption: 'Bagan kronologi tiga tanggal penting kelahiran Pancasila: 1 Juni, 22 Juni, dan 18 Agustus 1945.',
        bookPage: 'Hal. Buku 16',
        pdfPage: 34,
        imageSrc: '/src/assets/images/buku/bab1_linimasa_p34.jpg',
        imageAlt: 'Gambar 1.7 Contoh Lini Masa kronologi sejarah lahirnya Pancasila pada halaman 16 buku',
      },
    ],
    overview:
      'Pancasila merupakan dasar negara, pandangan hidup, dan petunjuk berperilaku bangsa Indonesia dalam kehidupan sehari-hari. Pada Bab 1, peserta didik mempelajari kronologi lahirnya Pancasila melalui tiga fase (perintisan, perumusan, dan pengesahan), meneladani sikap luhur para pendiri bangsa, serta membiasakan perilaku sesuai nilai-nilai Pancasila mulai dari target kecil yang dilakukan secara konsisten.',
    keyPoints: [
      {
        title: 'Sejarah Kelahiran Pancasila (BPUPK, Piagam Jakarta, PPKI)',
        summary:
          'Sukarno berpidato tentang lima prinsip dasar negara pada sidang BPUPK tanggal 1 Juni 1945 (Hari Lahir Pancasila), dilanjutkan Piagam Jakarta oleh Panitia Sembilan pada 22 Juni 1945, hingga disahkan oleh PPKI pada 18 Agustus 1945.',
        iconName: 'compass',
      },
      {
        title: 'Tiga Fase Proses Kelahiran Pancasila',
        summary:
          'Proses kelahiran Pancasila terbagi menjadi fase perintisan (munculnya ide dasar negara), fase perumusan (pembentukan BPUPK), dan fase pengesahan (penetapan rumusan final oleh PPKI).',
        iconName: 'layers',
      },
      {
        title: 'Nilai Keteladanan Para Pendiri Bangsa',
        summary:
          'Para pendiri bangsa mencontohkan sikap beriman dan bertakwa, berakhlak mulia, nasionalisme, gotong royong, musyawarah mufakat, dan patriotisme.',
        iconName: 'sparkles',
      },
      {
        title: 'Mengutamakan Musyawarah dalam Kehidupan Sekolah',
        summary:
          'Pemilihan ketua kelas maupun diskusi kelompok dilakukan berdasarkan prinsip musyawarah untuk mencapai keputusan bersama secara adil.',
        iconName: 'git-branch',
      },
      {
        title: 'Membiasakan Perilaku Pancasila Sejak Dini',
        summary:
          'Kebiasaan baik dibentuk secara bertahap dan konsisten ("bisa karena terbiasa") dari target sangat kecil hingga besar, serta dievaluasi memakai Kartu Pancasila.',
        iconName: 'repeat',
      },
    ],
    glossary: [
      {
        term: 'Kronologi',
        languageTag: 'Glosarium Buku (hlm. 155)',
        definition:
          'Urutan waktu dari sejumlah kejadian atau peristiwa sejarah yang terjadi secara beruntun.',
        example: 'Urutan peristiwa 1 Juni 1945, 22 Juni 1945, dan 18 Agustus 1945 dalam lahirnya Pancasila.',
      },
      {
        term: 'Lini Masa',
        languageTag: 'Glosarium Buku (hlm. 155)',
        definition:
          'Gambaran atau bagan peristiwa penting yang disusun dalam urutan kronologis dari waktu ke waktu.',
        example: 'Siswa membuat lini masa sejarah kelahiran Pancasila secara berkelompok.',
      },
      {
        term: 'Pendiri Bangsa',
        languageTag: 'Glosarium Buku (hlm. 156)',
        definition:
          'Orang atau sekumpulan orang yang berjuang dan berkorban memperjuangkan kemerdekaan serta dasar suatu negara.',
        example: 'Tokoh-tokoh dalam sidang BPUPK, Panitia Sembilan, dan PPKI.',
      },
      {
        term: 'Nasionalisme',
        languageTag: 'Glosarium Buku (hlm. 155)',
        definition:
          'Paham atau ajaran untuk mencintai bangsa dan negara sendiri dengan penuh rasa bangga dan syukur.',
        example: 'Bangga terhadap potensi budaya serta menjaga persatuan bangsa Indonesia.',
      },
      {
        term: 'Patriotisme',
        languageTag: 'Glosarium Buku (hlm. 156)',
        definition:
          'Semangat cinta tanah air yang diwujudkan dengan mendahulukan kepentingan bersama di atas kepentingan pribadi atau kelompok.',
        example: 'Rela berkorban demi persatuan dan kemerdekaan bangsa Indonesia.',
      },
      {
        term: 'Keteladanan',
        languageTag: 'Glosarium Buku (hlm. 155)',
        definition:
          'Hal atau perilaku baik yang patut ditiru dan dicontoh dalam kehidupan sehari-hari.',
        example: 'Meneladani sikap jujur, kerja sama, dan menghormati orang tua serta guru.',
      },
      {
        term: 'Pembiasaan',
        languageTag: 'Glosarium Buku (hlm. 156)',
        definition:
          'Proses, cara, atau perbuatan membiasakan suatu perilaku positif secara konsisten hingga menjadi kebiasaan baik.',
        example: 'Membereskan tempat tidur dan membaca setiap hari melalui target kecil di Kartu Pancasila.',
      },
      {
        term: 'Piagam Jakarta',
        languageTag: 'Sejarah Pancasila (hlm. 14)',
        definition:
          'Naskah rancangan dasar negara hasil kerja Panitia Sembilan yang disepakati pada tanggal 22 Juni 1945 sebelum pengesahan PPKI.',
        example: 'Salah satu tonggak penting pada fase perumusan Pancasila sebelum 18 Agustus 1945.',
      },
    ],
    questionsByDifficulty: {
      Mudah: [
        {
          id: 'bab1-mudah-1',
          prompt:
            'Tanggal berapakah yang diperingati sebagai Hari Lahir Pancasila berdasarkan pidato Sukarno pada sidang BPUPK?',
          options: {
            A: '1 Juni 1945',
            B: '17 Agustus 1945',
            C: '22 Juni 1945',
            D: '28 Oktober 1928',
          },
          correctOption: 'A',
          explanation:
            'Pada halaman 14 dijelaskan bahwa Sukarno berpidato mengenai lima prinsip dasar negara dalam sidang BPUPK pada tanggal 1 Juni 1945, yang kemudian diperingati sebagai Hari Lahir Pancasila.',
          relatedTerms: ['Kronologi', 'Pendiri Bangsa'],
        },
        {
          id: 'bab1-mudah-2',
          prompt:
            'Naskah rancangan dasar negara hasil kerja Panitia Sembilan pada tanggal 22 Juni 1945 dikenal dengan nama...',
          options: {
            A: 'Kartu Pancasila',
            B: 'Piagam Jakarta',
            C: 'Lini Masa',
            D: 'Sumpah Pemuda',
          },
          correctOption: 'B',
          explanation:
            'Panitia Sembilan merumuskan dan menyepakati naskah Piagam Jakarta pada tanggal 22 Juni 1945 (hlm. 14).',
          relatedTerms: ['Piagam Jakarta', 'Pendiri Bangsa'],
        },
        {
          id: 'bab1-mudah-3',
          prompt:
            'Hal atau perilaku terpuji dari para Pendiri Bangsa yang patut kita tiru dalam kehidupan sehari-hari disebut...',
          options: {
            A: 'Lini Masa',
            B: 'Kronologi',
            C: 'Keteladanan',
            D: 'Piagam Jakarta',
          },
          correctOption: 'C',
          explanation:
            'Menurut Glosarium (hlm. 155), Keteladanan adalah hal atau perilaku baik yang patut ditiru atau dicontoh.',
          relatedTerms: ['Keteladanan', 'Pendiri Bangsa'],
        },
        {
          id: 'bab1-mudah-4',
          prompt:
            'Contoh sikap yang mencerminkan nilai musyawarah mufakat sesuai Pancasila di kelas adalah...',
          options: {
            A: 'Memaksakan pendapat sendiri kepada kelompok',
            B: 'Memilih ketua kelas melalui kesepakatan bersama dengan adil',
            C: 'Meninggalkan ruang diskusi ketika berbeda pendapat',
            D: 'Tidak mendengarkan usul teman sekelas',
          },
          correctOption: 'B',
          explanation:
            'Pada halaman 18–20 dijelaskan bahwa musyawarah mufakat dilakukan dengan berdiskusi secara adil untuk mencapai keputusan bersama.',
          relatedTerms: ['Keteladanan', 'Pembiasaan'],
        },
        {
          id: 'bab1-mudah-5',
          prompt:
            'Untuk membiasakan perilaku baik sesuai Pancasila secara konsisten, siswa diajak memulai dari...',
          options: {
            A: 'Target yang sangat kecil tetapi dilakukan rutin setiap hari',
            B: 'Menunggu hingga dewasa baru berbuat baik',
            C: 'Hanya melakukan kebaikan saat ada lomba saja',
            D: 'Membaca tanpa pernah mempraktikkan di rumah',
          },
          correctOption: 'A',
          explanation:
            'Pada halaman 26–28 dijelaskan prinsip "bisa karena terbiasa", dimulai dari target sangat kecil yang dilakukan secara konsisten.',
          relatedTerms: ['Pembiasaan', 'Keteladanan'],
        },
      ],
      Sedang: [
        {
          id: 'bab1-sedang-1',
          prompt:
            'Dalam Kronologi lahirnya Pancasila, setelah Panitia Sembilan menyepakati Piagam Jakarta (22 Juni 1945), lembaga yang mengesahkan rumusan final Pancasila pada 18 Agustus 1945 adalah...',
          options: {
            A: 'BPUPK',
            B: 'PPKI',
            C: 'Panitia Kecil',
            D: 'Komite Kelas',
          },
          correctOption: 'B',
          explanation:
            'Pada halaman 14–15, Panitia Persiapan Kemerdekaan Indonesia (PPKI) menetapkan dan mengesahkan rumusan final Pancasila sebagai dasar negara pada 18 Agustus 1945.',
          relatedTerms: ['Kronologi', 'Piagam Jakarta', 'Pendiri Bangsa'],
        },
        {
          id: 'bab1-sedang-2',
          prompt:
            'Gambaran atau bagan peristiwa penting sejarah lahirnya Pancasila yang disusun berurutan berdasarkan waktu terjadinya disebut...',
          options: {
            A: 'Kartu Pancasila',
            B: 'Lini Masa',
            C: 'Nasionalisme',
            D: 'Patriotisme',
          },
          correctOption: 'B',
          explanation:
            'Sesuai Glosarium (hlm. 155), Lini Masa adalah gambaran peristiwa penting yang disusun dalam urutan kronologis dari waktu ke waktu.',
          relatedTerms: ['Lini Masa', 'Kronologi'],
        },
        {
          id: 'bab1-sedang-3',
          prompt:
            'Paham untuk mencintai bangsa dan negara sendiri dengan rasa bangga serta menjaga kelestarian alam dan budaya di sekitar kita disebut...',
          options: {
            A: 'Patriotisme',
            B: 'Pembiasaan',
            C: 'Nasionalisme',
            D: 'Kronologi',
          },
          correctOption: 'C',
          explanation:
            'Sesuai tabel Nilai Keteladanan (hlm. 18) dan Glosarium (hlm. 155), Nasionalisme adalah paham atau ajaran untuk mencintai bangsa dan negara sendiri.',
          relatedTerms: ['Nasionalisme', 'Keteladanan'],
        },
        {
          id: 'bab1-sedang-4',
          prompt:
            'Sikap para Pendiri Bangsa yang rela berkorban dan mendahulukan kepentingan bersama di atas kepentingan pribadi atau golongan dikenal sebagai...',
          options: {
            A: 'Patriotisme',
            B: 'Lini Masa',
            C: 'Pembiasaan',
            D: 'Piagam Jakarta',
          },
          correctOption: 'A',
          explanation:
            'Dalam tabel Nilai Keteladanan (hlm. 19) dan Glosarium (hlm. 156), Patriotisme adalah semangat cinta tanah air dengan mendahulukan kepentingan bersama di atas kepentingan pribadi.',
          relatedTerms: ['Patriotisme', 'Pendiri Bangsa', 'Keteladanan'],
        },
        {
          id: 'bab1-sedang-5',
          prompt:
            'Media pengingat empat sisi yang dibuat peserta didik pada akhir Bab 1 untuk memantau komitmen Pembiasaan perilaku Pancasila adalah...',
          options: {
            A: 'Pohon Norma',
            B: 'Kartu Pancasila',
            C: 'Bagan Kronologi',
            D: 'Piagam Jakarta',
          },
          correctOption: 'B',
          explanation:
            'Pada halaman 27–29, peserta didik membuat Kartu Pancasila empat sisi untuk menuliskan target kebiasaan baik dan komitmen perilaku Pancasila.',
          relatedTerms: ['Pembiasaan', 'Piagam Jakarta'],
        },
      ],
      Sulit: [
        {
          id: 'bab1-sulit-1',
          prompt:
            'Pada bagian Pengayaan Bab 1, proses kelahiran Pancasila dibagi menjadi tiga fase. Urutan tiga fase yang tepat mulai dari munculnya gagasan dasar hingga penetapan resmi negara adalah...',
          options: {
            A: 'Fase pengesahan -> fase perumusan -> fase perintisan',
            B: 'Fase perintisan -> fase perumusan -> fase pengesahan',
            C: 'Fase perumusan -> fase pembiasaan -> fase keteladanan',
            D: 'Fase pembiasaan -> fase perintisan -> fase pengesahan',
          },
          correctOption: 'B',
          explanation:
            'Tiga fase lahirnya Pancasila (hlm. 15–16) berlangsung berurutan dari fase perintisan (munculnya ide dasar negara), fase perumusan (sidang BPUPK dan Panitia Sembilan), hingga fase pengesahan (PPKI pada 18 Agustus 1945).',
          relatedTerms: ['Kronologi', 'Lini Masa', 'Pendiri Bangsa'],
        },
        {
          id: 'bab1-sulit-2',
          prompt:
            'Saat menyusun Lini Masa perumusan Pancasila, mengapa peristiwa 1 Juni 1945, 22 Juni 1945, dan 18 Agustus 1945 harus disusun sesuai Kronologi?',
          options: {
            A: 'Agar terlihat jelas perkembangan gagasan dasar negara dari usulan hingga pengesahan resmi',
            B: 'Karena seluruh peristiwa tersebut terjadi di luar sidang BPUPK dan PPKI',
            C: 'Supaya siswa cukup menghafal satu tanggal saja tanpa memahami prosesnya',
            D: 'Agar Piagam Jakarta ditempatkan setelah pengesahan PPKI',
          },
          correctOption: 'A',
          explanation:
            'Penyusunan Kronologi dalam Lini Masa membantu memahami kesinambungan proses musyawarah para Pendiri Bangsa sejak pengusulan prinsip (1 Juni), perumusan Piagam Jakarta (22 Juni), hingga pengesahan final (18 Agustus).',
          relatedTerms: ['Kronologi', 'Lini Masa', 'Piagam Jakarta', 'Pendiri Bangsa'],
        },
        {
          id: 'bab1-sulit-3',
          prompt:
            'Raka ingin sekali menonton tayangan favorit di televisi, tetapi di saat yang sama regunya membutuhkan bantuannya menyelesaikan tugas piket agar kelas cepat rapi. Keputusan Raka mendahulukan piket kelas mencerminkan nilai Keteladanan berupa...',
          options: {
            A: 'Patriotisme dan gotong royong karena mengutamakan kepentingan bersama di atas keinginan pribadi',
            B: 'Kronologi sejarah karena mencatat jam pulang sekolah secara berurutan',
            C: 'Individualisme karena menjaga hak pribadi menonton televisi lebih dulu',
            D: 'Persaingan kelompok untuk memenangkan lomba kebersihan',
          },
          correctOption: 'A',
          explanation:
            'Mendahulukan kepentingan bersama di atas kepentingan pribadi merupakan inti nilai Patriotisme dan gotong royong yang diajarkan pada halaman 19.',
          relatedTerms: ['Patriotisme', 'Keteladanan', 'Pembiasaan'],
        },
        {
          id: 'bab1-sulit-4',
          prompt:
            'Dalam diskusi kelompok, dua pendapat sama-sama kuat dan menimbulkan perbedaan. Bagaimana penerapan nilai Keteladanan para Pendiri Bangsa saat menyikapi perbedaan pendapat tersebut?',
          options: {
            A: 'Menghentikan diskusi dan membiarkan ketua memilih tanpa mendengarkan alasan anggota',
            B: 'Mengutamakan musyawarah dengan kepala dingin, saling menghargai, hingga tercapai mufakat',
            C: 'Meniru hanya pendapat teman terdekat agar pekerjaan cepat selesai',
            D: 'Menolak seluruh usulan yang berbeda dengan pendapat kita',
          },
          correctOption: 'B',
          explanation:
            'Para Pendiri Bangsa dalam sidang BPUPK dan Panitia Sembilan menunjukkan sikap toleransi, kepala dingin, dan musyawarah untuk mufakat demi kepentingan bangsa (hlm. 18–20).',
          relatedTerms: ['Keteladanan', 'Pendiri Bangsa', 'Nasionalisme'],
        },
        {
          id: 'bab1-sulit-5',
          prompt:
            'Mengapa program Pembiasaan perilaku Pancasila menggunakan tingkatan target mulai dari sangat kecil, kecil, sedang, hingga besar pada Kartu Pancasila?',
          options: {
            A: 'Karena kebiasaan baik perlu dibangun secara konsisten dan bertahap agar mudah menjadi karakter',
            B: 'Karena target besar dilarang dilakukan oleh siswa kelas V SD',
            C: 'Agar siswa hanya menulis rencana tanpa perlu mengevaluasinya setiap pekan',
            D: 'Supaya seluruh siswa memiliki target yang persis sama tanpa menyesuaikan kondisi diri',
          },
          correctOption: 'A',
          explanation:
            'Pada halaman 26–29 dijelaskan bahwa kebiasaan baik terbentuk dari langkah kecil yang dilakukan terus-menerus ("bisa karena terbiasa") sehingga tertanam menjadi karakter Pancasila.',
          relatedTerms: ['Pembiasaan', 'Keteladanan'],
        },
      ],
    },
  },
  {
    id: 'bab-2',
    number: 2,
    title: 'Norma dalam Kehidupanku',
    subtitle: 'Macam-macam norma, keseimbangan hak dan kewajiban, serta arti penting musyawarah.',
    sourcePages: 'Halaman 35–72',
    illustrationSrc: '/src/assets/images/bab2_norma_cartoon_1796214029729.jpg',
    illustrationAlt:
      'Ilustrasi kartun siswa menyapa guru dengan sopan di gerbang sekolah dekat papan aturan kelas dan zebra cross',
    bookHighlights: [
      {
        id: 'bab2-hl-1',
        title: 'Pembuka Bab 2: Norma dalam Keluarga',
        caption: 'Ilustrasi kebersamaan anggota keluarga saling membantu menyiapkan makanan sesuai norma kesopanan.',
        bookPage: 'Hal. Buku 35',
        pdfPage: 53,
        imageSrc: '/src/assets/images/buku/bab2_pembuka_p53.jpg',
        imageAlt: 'Halaman pembuka Bab 2 buku Pendidikan Pancasila tentang penerapan norma di lingkungan keluarga',
      },
      {
        id: 'bab2-hl-2',
        title: 'Gambar 2.2: Norma, Hak & Kewajiban',
        caption: 'Contoh pelaksanaan norma sehari-hari dengan membuang sampah organik dan nonorganik pada tempatnya.',
        bookPage: 'Hal. Buku 38',
        pdfPage: 56,
        imageSrc: '/src/assets/images/buku/bab2_norma_p56.jpg',
        imageAlt: 'Gambar 2.2 Pelaksanaan norma sebagai wujud hak dan kewajiban memilah sampah pada halaman 38 buku',
      },
      {
        id: 'bab2-hl-3',
        title: 'Gambar 2.5: Pohon Norma',
        caption: 'Bagan kreatif daun-daun norma untuk menuliskan contoh norma, hak, dan kewajiban di rumah dan sekolah.',
        bookPage: 'Hal. Buku 58',
        pdfPage: 76,
        imageSrc: '/src/assets/images/buku/bab2_pohon_p76.jpg',
        imageAlt: 'Gambar 2.5 Pohon Norma berisi contoh pelaksanaan norma, hak, dan kewajiban pada halaman 58 buku',
      },
      {
        id: 'bab2-hl-4',
        title: 'Gambar 2.7 & 2.8: Musyawarah Adil',
        caption: 'Ilustrasi musyawarah kelompok belajar dan musyawarah keluarga untuk mencapai kesepakatan bersama.',
        bookPage: 'Hal. Buku 64',
        pdfPage: 82,
        imageSrc: '/src/assets/images/buku/bab2_musyawarah_p82.jpg',
        imageAlt: 'Gambar 2.7 dan 2.8 ilustrasi musyawarah siswa dan keluarga pada halaman 64 buku',
      },
    ],
    overview:
      'Norma adalah kebiasaan atau aturan yang menjadi pedoman berperilaku agar kehidupan di rumah, sekolah, dan masyarakat berjalan teratur. Bab 2 membahas empat macam norma yang berlaku di Indonesia (norma agama, kesusilaan, kesopanan, dan hukum), keterkaitan antara hak dan kewajiban, serta pentingnya musyawarah untuk mencapai keputusan adil melalui kesepakatan bersama.',
    keyPoints: [
      {
        title: 'Empat Macam Norma di Indonesia',
        summary:
          'Di Indonesia berlaku norma agama (dari kitab suci), norma kesusilaan (dari hati nurani), norma kesopanan (dari tata cara masyarakat), dan norma hukum (peraturan perundang-undangan dengan sanksi tegas).',
        iconName: 'shield',
      },
      {
        title: 'Keseimbangan Hak dan Kewajiban',
        summary:
          'Hak adalah kewenangan menerima/melakukan sesuatu, sedangkan kewajiban adalah hal yang harus dilaksanakan terlebih dahulu ("di mana ada kewajiban, di situ akan timbul hak").',
        iconName: 'layers',
      },
      {
        title: 'Penerapan Norma di Rumah dan Sekolah',
        summary:
          'Contoh praktik norma meliputi membantu orang tua di rumah, menyapa guru, berbaris tertib sebelum masuk kelas, serta menyeberang melalui zebra cross.',
        iconName: 'compass',
      },
      {
        title: 'Menumbuhkan Karakter lewat Pohon Norma',
        summary:
          'Peserta didik menuliskan contoh pelaksanaan norma, hak, dan kewajiban pada daun-daun karton untuk menginspirasi kebaikan bersama.',
        iconName: 'sparkles',
      },
      {
        title: 'Musyawarah untuk Keputusan yang Adil',
        summary:
          'Musyawarah merupakan pembahasan bersama untuk mencapai mufakat yang adil, seperti pembagian tugas bersih-bersih di rumah atau pemilihan ketua RT dan ketua kelas.',
        iconName: 'git-branch',
      },
    ],
    glossary: [
      {
        term: 'Norma',
        languageTag: 'Glosarium Buku (hlm. 156)',
        definition:
          'Kebiasaan atau aturan yang menjadi pedoman berperilaku bagi manusia dalam kehidupan sehari-hari agar hidup lebih teratur.',
        example: 'Mengucapkan permisi saat melewati orang lain dan mematuhi tata tertib sekolah.',
      },
      {
        term: 'Norma Agama',
        languageTag: 'Glosarium Buku (hlm. 156)',
        definition:
          'Seperangkat aturan yang bersumber dari kitab suci berisi perintah, larangan, dan anjuran Tuhan Yang Maha Esa.',
        example: 'Melaksanakan ibadah sesuai agama masing-masing dan menghormati teman yang sedang beribadah.',
      },
      {
        term: 'Norma Kesusilaan',
        languageTag: 'Glosarium Buku (hlm. 156)',
        definition:
          'Norma atau aturan perilaku yang bersumber dari hati nurani manusia untuk membedakan perbuatan baik dan buruk.',
        example: 'Selalu bersikap jujur dan menolong atau menjenguk teman yang sedang sakit.',
      },
      {
        term: 'Norma Kesopanan',
        languageTag: 'Glosarium Buku (hlm. 156)',
        definition:
          'Norma yang bersumber dari kebiasaan dan tata cara hidup bermasyarakat yang mengajarkan tata krama dan saling menghormati.',
        example: 'Menyapa guru saat bertemu dan mengucap permisi ketika berjalan di depan orang yang lebih tua.',
      },
      {
        term: 'Norma Hukum',
        languageTag: 'Glosarium Buku (hlm. 156)',
        definition:
          'Seperangkat aturan yang mengikat seluruh warga negara, bersumber dari peraturan perundang-undangan yang berlaku, dan memiliki sanksi yang tegas.',
        example: 'Menyeberang jalan raya melalui zebra cross dan menaati aturan lalu lintas.',
      },
      {
        term: 'Hak',
        languageTag: 'Glosarium Buku (hlm. 155)',
        definition:
          'Kewenangan seseorang untuk mendapatkan, memiliki, atau melakukan sesuatu berdasarkan ketentuan yang berlaku.',
        example: 'Setiap anak berhak memperoleh kasih sayang orang tua dan berhak melaksanakan ibadah.',
      },
      {
        term: 'Kewajiban',
        languageTag: 'Glosarium Buku (hlm. 155)',
        definition:
          'Segala sesuatu yang harus dilaksanakan dengan penuh tanggung jawab oleh seseorang berdasarkan aturan yang berlaku.',
        example: 'Menyayangi orang tua, mematuhi peraturan sekolah, dan menghormati perbedaan agama.',
      },
      {
        term: 'Musyawarah',
        languageTag: 'Glosarium Buku (hlm. 155)',
        definition:
          'Proses pembahasan bersama tentang suatu hal dengan maksud mencapai keputusan bersama yang adil melalui kesepakatan.',
        example: 'Berdiskusi bersama keluarga untuk membagi jadwal tugas membersihkan rumah.',
      },
    ],
    questionsByDifficulty: {
      Mudah: [
        {
          id: 'bab2-mudah-1',
          prompt:
            'Kebiasaan atau aturan yang menjadi pedoman berperilaku bagi manusia dalam kehidupan sehari-hari disebut...',
          options: {
            A: 'Norma',
            B: 'Musyawarah',
            C: 'Hak',
            D: 'Hadiah',
          },
          correctOption: 'A',
          explanation:
            'Sesuai halaman 41 dan Glosarium (hlm. 156), Norma adalah kebiasaan atau aturan yang menjadi pedoman berperilaku dalam kehidupan sehari-hari.',
          relatedTerms: ['Norma'],
        },
        {
          id: 'bab2-mudah-2',
          prompt:
            'Melaksanakan ibadah sesuai agama masing-masing dan berdoa sebelum belajar merupakan contoh penerapan dari...',
          options: {
            A: 'Norma Kesopanan',
            B: 'Norma Agama',
            C: 'Norma Hukum',
            D: 'Norma Kesusilaan',
          },
          correctOption: 'B',
          explanation:
            'Norma Agama bersumber dari kitab suci Tuhan Yang Maha Esa yang mengatur kewajiban beribadah serta menghormati pemeluk agama lain (hlm. 42).',
          relatedTerms: ['Norma Agama', 'Norma'],
        },
        {
          id: 'bab2-mudah-3',
          prompt:
            'Mengucapkan "permisi" saat lewat di depan orang tua dan menyapa guru ketika bertemu di gerbang sekolah adalah wujud dari...',
          options: {
            A: 'Norma Hukum',
            B: 'Norma Agama',
            C: 'Norma Kesopanan',
            D: 'Musyawarah',
          },
          correctOption: 'C',
          explanation:
            'Pada halaman 43 dijelaskan bahwa menyapa guru dan mengucap permisi adalah contoh perilaku sesuai Norma Kesopanan.',
          relatedTerms: ['Norma Kesopanan', 'Norma'],
        },
        {
          id: 'bab2-mudah-4',
          prompt:
            'Contoh menaati Norma Hukum ketika berjalan menuju sekolah adalah...',
          options: {
            A: 'Menyeberang jalan raya melalui zebra cross',
            B: 'Menjenguk teman yang sakit di rumah',
            C: 'Membagi tugas piket bersama teman',
            D: 'Mengucap salam sebelum masuk rumah',
          },
          correctOption: 'A',
          explanation:
            'Menyeberang di zebra cross dan mematuhi rambu lalu lintas adalah contoh kepatuhan terhadap Norma Hukum (hlm. 43).',
          relatedTerms: ['Norma Hukum', 'Norma'],
        },
        {
          id: 'bab2-mudah-5',
          prompt:
            'Kewenangan seseorang untuk menerima atau memperoleh sesuatu sesuai aturan, seperti mendapat kasih sayang orang tua dan belajar di kelas, disebut...',
          options: {
            A: 'Kewajiban',
            B: 'Hak',
            C: 'Norma Hukum',
            D: 'Musyawarah',
          },
          correctOption: 'B',
          explanation:
            'Menurut Glosarium (hlm. 155) dan halaman 44, Hak adalah kewenangan untuk mendapatkan atau melakukan sesuatu.',
          relatedTerms: ['Hak', 'Kewajiban'],
        },
      ],
      Sedang: [
        {
          id: 'bab2-sedang-1',
          prompt:
            'Seperangkat aturan yang mengikat seluruh warga negara, bersumber dari peraturan perundang-undangan yang berlaku, dan memiliki sanksi tegas adalah...',
          options: {
            A: 'Norma Kesopanan',
            B: 'Norma Hukum',
            C: 'Norma Kesusilaan',
            D: 'Norma Agama',
          },
          correctOption: 'B',
          explanation:
            'Sesuai halaman 43 dan Glosarium (hlm. 156), Norma Hukum bersumber dari peraturan perundang-undangan dan memiliki sanksi yang tegas.',
          relatedTerms: ['Norma Hukum', 'Norma Kesopanan', 'Norma Kesusilaan', 'Norma Agama'],
        },
        {
          id: 'bab2-sedang-2',
          prompt:
            'Selalu mengedepankan sikap jujur serta berempati menjenguk teman yang sakit merupakan penerapan norma yang bersumber dari hati nurani manusia, yaitu...',
          options: {
            A: 'Norma Kesusilaan',
            B: 'Norma Hukum',
            C: 'Norma Kesopanan',
            D: 'Norma Agama',
          },
          correctOption: 'A',
          explanation:
            'Pada halaman 42–43 dan 55, Norma Kesusilaan bersumber dari hati nurani manusia, contohnya bersikap jujur dan menjenguk teman yang sakit.',
          relatedTerms: ['Norma Kesusilaan', 'Norma Hukum', 'Norma Kesopanan', 'Norma Agama'],
        },
        {
          id: 'bab2-sedang-3',
          prompt:
            'Pada halaman 44 ditegaskan prinsip keseimbangan: "di mana ada kewajiban, di situ akan timbul hak." Pengertian dari Kewajiban adalah...',
          options: {
            A: 'Kewenangan menerima hadiah tanpa melakukan aturan apa pun',
            B: 'Segala sesuatu yang harus dilaksanakan dengan tanggung jawab berdasarkan aturan yang berlaku',
            C: 'Kebebasan memakai fasilitas sekolah tanpa menjaga kebersihan',
            D: 'Aturan tertulis yang hanya berlaku di jalan raya',
          },
          correctOption: 'B',
          explanation:
            'Dalam buku halaman 44 dan Glosarium (hlm. 155), Kewajiban adalah segala sesuatu yang harus dilaksanakan berdasarkan aturan yang berlaku.',
          relatedTerms: ['Hak', 'Kewajiban', 'Norma'],
        },
        {
          id: 'bab2-sedang-4',
          prompt:
            'Keluarga Andi berdiskusi bersama ayah, ibu, kakak, dan adik untuk membagi jadwal membersihkan rumah sehingga semua anggota setuju. Kegiatan ini disebut...',
          options: {
            A: 'Hak',
            B: 'Norma Hukum',
            C: 'Kewajiban',
            D: 'Musyawarah',
          },
          correctOption: 'D',
          explanation:
            'Pada halaman 63–65 dan Glosarium (hlm. 155), Musyawarah adalah proses pembahasan bersama untuk mencapai keputusan yang adil.',
          relatedTerms: ['Musyawarah', 'Hak', 'Norma Hukum', 'Kewajiban'],
        },
        {
          id: 'bab2-sedang-5',
          prompt:
            'Dalam kegiatan kreatif membuat "Pohon Norma" pada Bab 2, siswa menuliskan contoh pelaksanaan norma serta hak dan kewajiban pada daun karton dengan tujuan...',
          options: {
            A: 'Menghafal sanksi penjara untuk anak-anak',
            B: 'Menginspirasi kebaikan bersama dan membiasakan perilaku taat aturan',
            C: 'Menggantikan jadwal pelajaran matematika di kelas',
            D: 'Membandingkan kesalahan teman satu kelas',
          },
          correctOption: 'B',
          explanation:
            'Pada halaman 54–56 dijelaskan bahwa Pohon Norma menjadi media refleksi dan pengingat positif agar seluruh warga kelas menerapkan norma, hak, dan kewajiban.',
          relatedTerms: ['Norma', 'Hak', 'Kewajiban'],
        },
      ],
      Sulit: [
        {
          id: 'bab2-sulit-1',
          prompt:
            'Sinta menemukan dompet berisi uang di halaman sekolah. Hati nuraninya mendorong agar ia segera mengembalikan dompet tersebut kepada pemiliknya melalui guru. Sikap Sinta terutama digerakkan oleh...',
          options: {
            A: 'Norma Kesusilaan karena bersumber dari hati nurani tentang kejujuran dan perbuatan baik',
            B: 'Norma Kesopanan karena hanya berkaitan dengan cara berpakaian di sekolah',
            C: 'Norma Hukum karena takut langsung ditilang polisi lalu lintas',
            D: 'Hak pribadi untuk menyimpan barang temuan',
          },
          correctOption: 'A',
          explanation:
            'Bersikap jujur dan terdorong oleh suara hati nurani untuk membedakan tindakan baik dan buruk merupakan ciri utama Norma Kesusilaan (hlm. 42–43).',
          relatedTerms: ['Norma Kesusilaan', 'Norma Kesopanan', 'Norma Hukum', 'Hak'],
        },
        {
          id: 'bab2-sulit-2',
          prompt:
            'Mengapa pelaksanaan Kewajiban harus didahulukan atau diseimbangkan dengan penuntutan Hak di sekolah maupun di rumah?',
          options: {
            A: 'Karena hak setiap orang hanya dapat terjamin tertib jika semua pihak menjalankan kewajibannya',
            B: 'Karena kewajiban menghapus seluruh hak anak untuk bermain dan beristirahat',
            C: 'Karena hak baru boleh diberikan setelah siswa lulus dari sekolah dasar',
            D: 'Karena norma hanya mengatur kewajiban tanpa melindungi hak warga',
          },
          correctOption: 'A',
          explanation:
            'Pada halaman 44–46 dijelaskan bahwa Hak dan Kewajiban saling bergantung ("di mana ada kewajiban, di situ akan timbul hak"): misalnya kelas bersih (hak) tercipta bila semua melaksanakan piket (kewajiban).',
          relatedTerms: ['Hak', 'Kewajiban', 'Norma'],
        },
        {
          id: 'bab2-sulit-3',
          prompt:
            'Perbedaan mendasar antara Norma Hukum dan Norma Kesopanan terletak pada sumber aturan serta sanksinya, yaitu...',
          options: {
            A: 'Norma Hukum berasal dari peraturan perundang-undangan dengan sanksi tegas, sedangkan Norma Kesopanan dari tata cara masyarakat dengan sanksi sosial seperti teguran',
            B: 'Norma Hukum hanya berlaku di rumah, sedangkan Norma Kesopanan hanya berlaku di jalan raya',
            C: 'Norma Hukum tidak mengikat warga negara, sedangkan Norma Kesopanan memiliki denda negara',
            D: 'Norma Kesopanan bersumber dari kitab suci, sedangkan Norma Hukum dari hati nurani',
          },
          correctOption: 'A',
          explanation:
            'Sesuai halaman 42–43, Norma Hukum bersumber dari perundang-undangan negara dan bersanksi tegas, sedangkan Norma Kesopanan bersumber dari kebiasaan masyarakat dengan sanksi berupa teguran atau rasa malu.',
          relatedTerms: ['Norma Hukum', 'Norma Kesopanan', 'Norma Agama', 'Norma Kesusilaan'],
        },
        {
          id: 'bab2-sulit-4',
          prompt:
            'Dalam Musyawarah pemilihan ketua kelas V, sebagian kecil siswa mengusulkan aturan baru yang berbeda dengan mayoritas. Sikap yang paling adil sesuai prinsip Musyawarah adalah...',
          options: {
            A: 'Menolak usulan mereka sebelum selesai berbicara agar rapat cepat ditutup',
            B: 'Memberi kesempatan menyampaikan alasan secara tertib lalu mencari kesepakatan bersama terbaik',
            C: 'Mengabaikan hasil kesepakatan bersama jika pilihan sendiri tidak menang',
            D: 'Menyerahkan keputusan sepenuhnya tanpa melibatkan siswa',
          },
          correctOption: 'B',
          explanation:
            'Pada halaman 63–66 dijelaskan bahwa Musyawarah mengutamakan kesetaraan, menghargai setiap pendapat, dan menerima keputusan bersama secara lapang dada.',
          relatedTerms: ['Musyawarah', 'Hak', 'Kewajiban'],
        },
        {
          id: 'bab2-sulit-5',
          prompt:
            'Ketika sebuah aturan di masyarakat dilanggar secara terus-menerus tanpa penegakan Norma, dampak yang paling mungkin terjadi menurut Bab 2 adalah...',
          options: {
            A: 'Kehidupan bersama menjadi kacau, hak orang lain terganggu, dan rasa aman berkurang',
            B: 'Semua warga otomatis mendapat hak yang lebih besar tanpa bekerja',
            C: 'Musyawarah tidak lagi diperlukan karena semua orang sepakat',
            D: 'Lingkungan menjadi semakin tertib secara sendirinya',
          },
          correctOption: 'A',
          explanation:
            'Norma hadir sebagai pedoman agar kehidupan tertib, harmonis, dan adil (hlm. 41–44). Tanpa kepatuhan norma, konflik dan gangguan hak orang lain mudah terjadi.',
          relatedTerms: ['Norma', 'Hak', 'Musyawarah'],
        },
      ],
    },
  },
  {
    id: 'bab-3',
    number: 3,
    title: 'Keragaman Budaya Indonesiaku',
    subtitle: 'Kekayaan suku bangsa, bahasa daerah, dan budaya Nusantara serta upaya pelestariannya.',
    sourcePages: 'Halaman 73–120',
    illustrationSrc: '/src/assets/images/bab3_budaya_cartoon_1796214029343.jpg',
    illustrationAlt:
      'Ilustrasi kartun anak-anak Indonesia mengenakan pakaian adat daerah dan memainkan alat musik Sasando di depan rumah tradisional Baileo',
    bookHighlights: [
      {
        id: 'bab3-hl-1',
        title: 'Pembuka Bab 3: Ragam Budaya Nusantara',
        caption: 'Ilustrasi kekayaan lagu daerah (Yamko Rambe Yamko), tarian, alat musik, dan rumah adat Indonesia.',
        bookPage: 'Hal. Buku 73',
        pdfPage: 91,
        imageSrc: '/src/assets/images/buku/bab3_pembuka_p91.jpg',
        imageAlt: 'Halaman pembuka Bab 3 buku Pendidikan Pancasila menampilkan keragaman budaya daerah Indonesia',
      },
      {
        id: 'bab3-hl-2',
        title: 'Gambar 3.3: Peta Provinsi Indonesia',
        caption: 'Peta lengkap wilayah provinsi di Indonesia dari Sabang sampai Merauke untuk mengenal letak daerah.',
        bookPage: 'Hal. Buku 80',
        pdfPage: 98,
        imageSrc: '/src/assets/images/buku/bab3_peta_p98.jpg',
        imageAlt: 'Gambar 3.3 Peta Indonesia dengan nama-nama provinsi pada halaman 80 buku',
      },
      {
        id: 'bab3-hl-3',
        title: 'Komik Pancasila: Kuliner Daerah di TMII',
        caption: 'Percakapan seru siswa kelas V mengenal jajanan tradisional Segubal (Lampung) dan Embal (Maluku).',
        bookPage: 'Hal. Buku 83',
        pdfPage: 101,
        imageSrc: '/src/assets/images/buku/bab3_komik_p101.jpg',
        imageAlt: 'Komik Pancasila Perayaan Hari Anak di TMII mengenal makanan daerah pada halaman 83 buku',
      },
      {
        id: 'bab3-hl-4',
        title: 'Gambar 3.4: Peta Persebaran Suku Bangsa',
        caption: 'Peta bergambar pakaian adat tradisional dari 17 wilayah persebaran suku bangsa di Nusantara.',
        bookPage: 'Hal. Buku 88',
        pdfPage: 106,
        imageSrc: '/src/assets/images/buku/bab3_suku_p106.jpg',
        imageAlt: 'Gambar 3.4 Peta Indonesia dan Persebaran Suku Bangsa lengkap dengan pakaian adat pada halaman 88 buku',
      },
    ],
    overview:
      'Indonesia memiliki 1.340 suku bangsa dan 718 bahasa daerah yang tersebar di 38 provinsi, dipersatukan oleh semboyan Bhinneka Tunggal Ika ("berbeda-beda tetapi tetap satu jua"). Bab 3 mengenalkan keragaman budaya daerah—mulai dari pakaian, rumah, tarian, senjata, makanan, minuman, alat musik, hingga lagu daerah—serta mengajak siswa aktif melestarikannya melalui pertunjukan seni dan sikap toleransi.',
    keyPoints: [
      {
        title: 'Kekayaan Suku Bangsa dan Bahasa Daerah',
        summary:
          'Indonesia memiliki sekitar 1.340 suku bangsa dan 718 bahasa daerah di 38 provinsi, dengan Bahasa Indonesia sebagai salah satu alat pemersatu bangsa.',
        iconName: 'globe',
      },
      {
        title: 'Semboyan Bhinneka Tunggal Ika & Toleransi',
        summary:
          'Meskipun memiliki latar budaya beragam, seluruh warga bersatu dalam semangat Bhinneka Tunggal Ika dan menjunjung toleransi seperti pesan K.H. Abdurrahman Wahid.',
        iconName: 'sparkles',
      },
      {
        title: 'Ragam Kuliner & Rumah Tradisional Daerah',
        summary:
          'Setiap provinsi memiliki ciri khas, misalnya Maluku (Ikan Kuah Pala Banda, rumah Baileo), Gorontalo (Binte Buluhuta, rumah Dulohupa), Lampung (Seruit, Nuwou Sesat), dan Jawa Timur (Sate Madura, Joglo).',
        iconName: 'layers',
      },
      {
        title: 'Tarian, Senjata, Alat Musik & Lagu Daerah',
        summary:
          'Contoh kekayaan seni Nusantara meliputi Tari Woleka dan alat musik Sasando dari NTT, Tari Cakelele dan Tahuri dari Maluku, senjata Mandau dari Kalimantan Utara, serta lagu Yamko Rambe Yamko dan Gundul Pacul.',
        iconName: 'compass',
      },
      {
        title: 'Aksi Nyata Melestarikan Budaya Daerah',
        summary:
          'Pelestarian budaya dapat dilakukan lewat pentas seni medley lagu daerah, peragaan busana tradisional, pembuatan poster, buku mini, hingga pemandu wisata budaya.',
        iconName: 'repeat',
      },
    ],
    glossary: [
      {
        term: 'Keragaman',
        languageTag: 'Glosarium Buku (hlm. 155)',
        definition:
          'Keadaan yang berjenis-jenis dan mempunyai banyak ragam dalam suku bangsa, bahasa, serta adat istiadat.',
        example: 'Indonesia memiliki 1.340 suku bangsa dan 718 bahasa daerah di 38 provinsi.',
      },
      {
        term: 'Suku Bangsa',
        languageTag: 'Glosarium Buku (hlm. 156)',
        definition:
          'Golongan orang-orang atau keluarga yang seturunan; golongan bangsa sebagai bagian dari bangsa Indonesia yang besar.',
        example: 'Suku Batak, Dayak, Jawa, Sasak, Bugis, Alor, dan Asmat/Kamoro.',
      },
      {
        term: 'Bahasa Daerah',
        languageTag: 'Glosarium Buku (hlm. 155)',
        definition:
          'Bahasa yang lazim dipakai di suatu daerah tertentu sebagai bahasa komunikasi suku bangsa setempat.',
        example: 'Ungkapan "Nyow kabar?" dari Lampung atau "De remmah kabherreh?" dari Madura.',
      },
      {
        term: 'Rumah Tradisional',
        languageTag: 'Glosarium Buku (hlm. 156)',
        definition:
          'Rumah khas suatu daerah yang mencerminkan arsitektur, nilai adat, dan budaya setempat.',
        example: 'Rumah Dulohupa (Gorontalo), Baileo (Maluku), Nuwou Sesat (Lampung), dan Joglo (Jawa Timur).',
      },
      {
        term: 'Alat Musik Tradisional',
        languageTag: 'Glosarium Buku (hlm. 155)',
        definition:
          'Alat musik khas yang berasal dan berkembang turun-temurun di suatu daerah tertentu.',
        example: 'Sasando (NTT), Tahuri (Maluku), Polopalo (Gorontalo), dan Bonang (Jawa Timur).',
      },
      {
        term: 'Senjata Tradisional',
        languageTag: 'Glosarium Buku (hlm. 156)',
        definition:
          'Alat khas suatu daerah yang dahulu dipakai untuk berperang, berburu, atau bertahan hidup dan kini menjadi warisan budaya.',
        example: 'Parang Salawaku (Maluku), Badik Lampung, Mandau (Kalimantan Utara), dan Clurit (Jawa Timur).',
      },
      {
        term: 'Lagu Daerah',
        languageTag: 'Glosarium Buku (hlm. 155)',
        definition:
          'Lagu yang berasal dari suatu daerah tertentu dengan bahasa serta irama khas daerah tersebut.',
        example: 'Rasa Sayange (Maluku), Yamko Rambe Yamko (Papua), Gundul Pacul (Jawa), dan Rek Ayo Rek (Jawa Timur).',
      },
      {
        term: 'Melestarikan',
        languageTag: 'Glosarium Buku (hlm. 155)',
        definition:
          'Menjaga dan mempertahankan kelangsungan budaya daerah agar tetap hidup dan dikenal oleh generasi mendatang.',
        example: 'Menampilkan pentas seni tari tradisional dan menyanyikan lagu daerah di sekolah.',
      },
    ],
    questionsByDifficulty: {
      Mudah: [
        {
          id: 'bab3-mudah-1',
          prompt:
            'Semboyan persatuan bangsa Indonesia "Bhinneka Tunggal Ika" memiliki arti...',
          options: {
            A: 'Berbeda-beda tetapi tetap satu jua',
            B: 'Semua daerah wajib memakai satu baju adat',
            C: 'Satu bahasa daerah untuk seluruh dunia',
            D: 'Sama persis tanpa ada perbedaan budaya',
          },
          correctOption: 'A',
          explanation:
            'Pada halaman 75 dijelaskan bahwa Bhinneka Tunggal Ika berarti berbeda-beda tetapi tetap satu jua.',
          relatedTerms: ['Keragaman', 'Suku Bangsa'],
        },
        {
          id: 'bab3-mudah-2',
          prompt:
            'Bahasa yang digunakan sebagai pemersatu antarwarga dari berbagai Suku Bangsa di Indonesia adalah...',
          options: {
            A: 'Bahasa Indonesia',
            B: 'Bahasa Jawa saja',
            C: 'Bahasa Asing',
            D: 'Bahasa Isyarat Lalu Lintas',
          },
          correctOption: 'A',
          explanation:
            'Meskipun Indonesia memiliki 718 Bahasa Daerah, Bahasa Indonesia menjadi bahasa persatuan seluruh bangsa (hlm. 75).',
          relatedTerms: ['Bahasa Daerah', 'Suku Bangsa'],
        },
        {
          id: 'bab3-mudah-3',
          prompt:
            'Lagu Daerah terkenal berjudul "Rasa Sayange" berasal dari provinsi...',
          options: {
            A: 'Jawa Timur',
            B: 'Maluku',
            C: 'Lampung',
            D: 'Gorontalo',
          },
          correctOption: 'B',
          explanation:
            'Sesuai profil provinsi pada halaman 94, lagu Rasa Sayange berasal dari Maluku.',
          relatedTerms: ['Lagu Daerah', 'Keragaman'],
        },
        {
          id: 'bab3-mudah-4',
          prompt:
            'Alat Musik Tradisional petik khas Provinsi Nusa Tenggara Timur (NTT) yang dimainkan Daniel pada cerita Pentas Seni adalah...',
          options: {
            A: 'Sasando',
            B: 'Bonang',
            C: 'Polopalo',
            D: 'Angklung',
          },
          correctOption: 'A',
          explanation:
            'Sasando adalah Alat Musik Tradisional khas Nusa Tenggara Timur (hlm. 95 & 107).',
          relatedTerms: ['Alat Musik Tradisional'],
        },
        {
          id: 'bab3-mudah-5',
          prompt:
            'Rumah Tradisional khas masyarakat Jawa Timur yang terkenal dengan atap berbentuk limasan/joglo bernama...',
          options: {
            A: 'Baileo',
            B: 'Dulohupa',
            C: 'Joglo',
            D: 'Nuwou Sesat',
          },
          correctOption: 'C',
          explanation:
            'Pada halaman 95, Rumah Tradisional Provinsi Jawa Timur adalah Joglo.',
          relatedTerms: ['Rumah Tradisional', 'Keragaman'],
        },
      ],
      Sedang: [
        {
          id: 'bab3-sedang-1',
          prompt:
            'Pada halaman 75 disebutkan bahwa Indonesia merupakan negara yang sangat majemuk karena memiliki sekitar...',
          options: {
            A: '1.340 suku bangsa dan 718 bahasa daerah di 38 provinsi',
            B: '38 suku bangsa dan 10 bahasa daerah saja',
            C: '100 suku bangsa yang semuanya memakai bahasa sama',
            D: '5 provinsi dengan 12 bahasa daerah',
          },
          correctOption: 'A',
          explanation:
            'Pada halaman 75 tertulis Indonesia memiliki 1.340 Suku Bangsa dan 718 Bahasa Daerah yang tersebar di 38 provinsi.',
          relatedTerms: ['Suku Bangsa', 'Bahasa Daerah', 'Keragaman'],
        },
        {
          id: 'bab3-sedang-2',
          prompt:
            'Berdasarkan profil keragaman budaya halaman 94, provinsi Maluku memiliki makanan khas Ikan Kuah Pala Banda serta Rumah Tradisional yang bernama...',
          options: {
            A: 'Baileo',
            B: 'Dulohupa',
            C: 'Nuwou Sesat',
            D: 'Baloy',
          },
          correctOption: 'A',
          explanation:
            'Pada halaman 94, Rumah Tradisional Maluku adalah Baileo (sedangkan Dulohupa dari Gorontalo, Nuwou Sesat dari Lampung, dan Baloy dari Kalimantan Utara).',
          relatedTerms: ['Rumah Tradisional', 'Lagu Daerah', 'Keragaman'],
        },
        {
          id: 'bab3-sedang-3',
          prompt:
            'Berikut ini pasangan provinsi dan Senjata Tradisional yang tepat sesuai daftar keragaman budaya pada halaman 94–95 adalah...',
          options: {
            A: 'Jawa Timur — Mandau',
            B: 'Kalimantan Utara — Parang Salawaku',
            C: 'Gorontalo — Clurit',
            D: 'Lampung — Badik Lampung',
          },
          correctOption: 'D',
          explanation:
            'Pada halaman 94–95: Badik Lampung berasal dari Lampung, Mandau dari Kalimantan Utara, Parang Salawaku dari Maluku, Clurit dari Jawa Timur, dan Baladu dari Gorontalo.',
          relatedTerms: ['Senjata Tradisional', 'Keragaman'],
        },
        {
          id: 'bab3-sedang-4',
          prompt:
            'Ungkapan sapaan "Nyow kabar?" berasal dari Bahasa Daerah Lampung, sedangkan sapaan "De remmah kabherreh?" berasal dari bahasa...',
          options: {
            A: 'Madura',
            B: 'Maluku',
            C: 'NTT',
            D: 'Papua',
          },
          correctOption: 'A',
          explanation:
            'Pada halaman 86–87 dikenalkan beragam sapaan Bahasa Daerah Nusantara, di antaranya "De remmah kabherreh?" dari Madura.',
          relatedTerms: ['Bahasa Daerah', 'Keragaman'],
        },
        {
          id: 'bab3-sedang-5',
          prompt:
            'Cara terbaik untuk Melestarikan budaya daerah oleh peserta didik di lingkungan sekolah seperti dicontohkan pada Bab 3 bagian B adalah...',
          options: {
            A: 'Menghapus penggunaan Bahasa Daerah di lingkungan keluarga',
            B: 'Mengadakan pentas seni medley Lagu Daerah dan peragaan pakaian tradisional',
            C: 'Menganggap budaya daerah sendiri lebih unggul daripada budaya daerah lain',
            D: 'Melarang pertunjukan Alat Musik Tradisional dari luar provinsi',
          },
          correctOption: 'B',
          explanation:
            'Bab 3 bagian B (hlm. 104–115) mendorong siswa Melestarikan budaya melalui pentas seni medley lagu daerah, tari daerah, musik tradisional, dan poster budaya.',
          relatedTerms: ['Melestarikan', 'Bahasa Daerah', 'Lagu Daerah', 'Alat Musik Tradisional'],
        },
      ],
      Sulit: [
        {
          id: 'bab3-sulit-1',
          prompt:
            'Perhatikan pasangan budaya berikut: (1) Gorontalo: Rumah Dulohupa & makanan Binte Buluhuta; (2) Kalimantan Utara: Rumah Baloy & senjata Mandau; (3) Maluku: Tahuri & Tari Cakelele. Manakah pernyataan yang benar sesuai profil provinsi di buku?',
          options: {
            A: 'Hanya nomor (1) yang benar',
            B: 'Hanya nomor (2) dan (3) yang benar',
            C: 'Nomor (1), (2), dan (3) semuanya benar',
            D: 'Semuanya salah karena tertukar dengan Jawa Timur',
          },
          correctOption: 'C',
          explanation:
            'Sesuai tabel profil budaya halaman 94–95, Gorontalo (Dulohupa, Binte Buluhuta), Kalimantan Utara (Baloy, Mandau), dan Maluku (Tahuri, Tari Cakelele) semuanya tepat.',
          relatedTerms: ['Rumah Tradisional', 'Senjata Tradisional', 'Alat Musik Tradisional'],
        },
        {
          id: 'bab3-sulit-2',
          prompt:
            'Di kelas V terdapat siswa dari Suku Batak, Sasak, Dayak, dan Jawa. Saat teman dari daerah lain berlatih Tari Woleka, sikap toleransi sesuai pesan K.H. Abdurrahman Wahid pada Bab 3 adalah...',
          options: {
            A: 'Menertawakan gerakan tarian karena berbeda dari tarian daerah sendiri',
            B: 'Mengapresiasi, mempelajari maknanya dengan hormat, serta ikut mendukung penampilannya',
            C: 'Meminta guru menghapus seluruh tari daerah selain tarian mayoritas',
            D: 'Tidak mau menonton pertunjukan budaya teman',
          },
          correctOption: 'B',
          explanation:
            'Bab 3 (hlm. 76–77 & 105) menanamkan toleransi dalam Keragaman budaya: saling menghormati, mengapresiasi, dan bangga terhadap budaya saudara sebangsa.',
          relatedTerms: ['Keragaman', 'Suku Bangsa', 'Melestarikan'],
        },
        {
          id: 'bab3-sulit-3',
          prompt:
            'Mengapa pembuatan poster budaya, buku mini budaya daerah, dan pementasan medley Lagu Daerah di sekolah dianggap langkah efektif untuk Melestarikan budaya?',
          options: {
            A: 'Karena generasi muda mengenal, mencintai, dan mewariskan budaya Nusantara agar tidak punah',
            B: 'Karena poster hanya berfungsi sebagai hiasan dinding tanpa perlu dibaca',
            C: 'Supaya seluruh Bahasa Daerah segera diganti dengan bahasa asing',
            D: 'Agar budaya setiap daerah dipisahkan dan tidak boleh dipelajari daerah lain',
          },
          correctOption: 'A',
          explanation:
            'Melestarikan berarti menjaga kelangsungan budaya agar tetap hidup, dikenal, dan dicintai generasi penerus melalui karya dan praktik nyata (hlm. 104–115, 155).',
          relatedTerms: ['Melestarikan', 'Lagu Daerah', 'Bahasa Daerah'],
        },
        {
          id: 'bab3-sulit-4',
          prompt:
            'Manakah kelompok budaya yang seluruhnya berasal dari Provinsi Nusa Tenggara Timur (NTT) dan Maluku secara berurutan pada halaman 94–95?',
          options: {
            A: 'Sasando & Tari Woleka (NTT); Parang Salawaku & Tari Cakelele (Maluku)',
            B: 'Polopalo & Sate Madura (NTT); Mandau & Nuwou Sesat (Maluku)',
            C: 'Clurit & Joglo (NTT); Badik Lampung & Seruit (Maluku)',
            D: 'Bonang & Rek Ayo Rek (NTT); Dulohupa & Binte Buluhuta (Maluku)',
          },
          correctOption: 'A',
          explanation:
            'Pada halaman 94–95: NTT memiliki Alat Musik Tradisional Sasando dan Tari Woleka, sedangkan Maluku memiliki Senjata Tradisional Parang Salawaku dan Tari Cakelele.',
          relatedTerms: ['Alat Musik Tradisional', 'Senjata Tradisional', 'Keragaman'],
        },
        {
          id: 'bab3-sulit-5',
          prompt:
            'Jika suatu daerah tidak lagi mengenalkan Bahasa Daerah, Alat Musik Tradisional, maupun Lagu Daerah kepada anak-anak, risiko terbesar bagi kekayaan bangsa adalah...',
          options: {
            A: 'Warisan budaya luhur terancam punah dan jati diri daerah perlahan memudar',
            B: 'Jumlah suku bangsa bertambah secara otomatis menjadi dua kali lipat',
            C: 'Rumah Tradisional akan berubah menjadi gedung bertingkat di desa',
            D: 'Semua lagu daerah berubah menjadi lagu pop modern dengan sendirinya',
          },
          correctOption: 'A',
          explanation:
            'Tanpa upaya Melestarikan dari generasi muda, bahasa dan kesenian daerah akan dilupakan dan punah, sehingga kita perlu aktif merawatnya (hlm. 104–110).',
          relatedTerms: ['Melestarikan', 'Bahasa Daerah', 'Alat Musik Tradisional', 'Lagu Daerah'],
        },
      ],
    },
  },
  {
    id: 'bab-4',
    number: 4,
    title: 'Aku dan Lingkungan Sekitarku',
    subtitle: 'Karakteristik wilayah Indonesia, objek khas daerah, NKRI, dan praktik gotong royong.',
    sourcePages: 'Halaman 121–153',
    illustrationSrc: '/src/assets/images/bab4_lingkungan_cartoon_1796214030860.jpg',
    illustrationAlt:
      'Ilustrasi kartun siswa SD bergotong royong menanam pohon, menyapu taman bersih, dan bermain egrang dengan latar pegunungan serta kepulauan Indonesia',
    bookHighlights: [
      {
        id: 'bab4-hl-1',
        title: 'Pembuka Bab 4: Lingkungan Tempat Tinggal',
        caption: 'Ilustrasi bentang alam Indonesia dari perkotaan, pedesaan, persawahan, pantai nelayan, hingga pegunungan.',
        bookPage: 'Hal. Buku 121',
        pdfPage: 139,
        imageSrc: '/src/assets/images/buku/bab4_pembuka_p139.jpg',
        imageAlt: 'Halaman pembuka Bab 4 buku Pendidikan Pancasila tentang ragam lingkungan tempat tinggal di Indonesia',
      },
      {
        id: 'bab4-hl-2',
        title: 'Karakteristik Berbagai Wilayah Indonesia',
        caption: 'Perbandingan gambar ciri daerah pantai, perkotaan, persawahan, pedesaan, dan dataran tinggi pegunungan.',
        bookPage: 'Hal. Buku 131',
        pdfPage: 149,
        imageSrc: '/src/assets/images/buku/bab4_wilayah_p149.jpg',
        imageAlt: 'Ilustrasi karakteristik wilayah pantai, perkotaan, persawahan, pedesaan, dan pegunungan pada halaman 131 buku',
      },
      {
        id: 'bab4-hl-3',
        title: 'Gambar 4.4: Objek Khas Daerah Indonesia',
        caption: 'Ilustrasi ikon bersejarah kebanggaan daerah di Indonesia seperti Monas (Jakarta) dan Gedung Sate (Bandung).',
        bookPage: 'Hal. Buku 136',
        pdfPage: 154,
        imageSrc: '/src/assets/images/buku/bab4_objek_p154.jpg',
        imageAlt: 'Gambar 4.4 Objek Khas Daerah menampilkan Monumen Nasional dan Gedung Sate pada halaman 136 buku',
      },
      {
        id: 'bab4-hl-4',
        title: 'Gambar 4.7: Kampanye Kotaku Bersih',
        caption: 'Siswa bekerja sama mengampanyekan kebersihan kota dan menjaga lingkungan sebagai wujud gotong royong.',
        bookPage: 'Hal. Buku 143',
        pdfPage: 161,
        imageSrc: '/src/assets/images/buku/bab4_kampanye_p161.jpg',
        imageAlt: 'Gambar 4.7 Kampanye Kotaku Bersih oleh siswa sekolah dasar pada halaman 143 buku',
      },
    ],
    overview:
      'Setiap wilayah tempat tinggal di Indonesia memiliki karakteristik geografis dan objek khas daerah yang berbeda—mulai dari pantai, dataran rendah/persawahan, pedesaan, pegunungan, hingga perkotaan—semuanya merupakan bagian utuh dari Negara Kesatuan Republik Indonesia (NKRI). Bab 4 menekankan pentingnya mengenal wilayah sekitar serta mempraktikkan semangat gotong royong dalam kegiatan kelas, kampanye kebersihan, dan permainan tradisional.',
    keyPoints: [
      {
        title: 'Mengenal Ragam Karakteristik Wilayah',
        summary:
          'Wilayah Indonesia meliputi kawasan pantai berpasir, pedesaan agraris, area persawahan berlumpur, pegunungan berlereng curam dan beriklim dingin, serta perkotaan dengan gedung tinggi dan tingkat polusi lebih tinggi.',
        iconName: 'compass',
      },
      {
        title: 'Keutuhan NKRI & Pembukaan UUD 1945',
        summary:
          'Indonesia adalah negara kepulauan terbesar di dunia. Kemerdekaan NKRI merupakan rahmat Tuhan Yang Maha Esa dan tekad perjuangan bangsa sebagaimana tercantum dalam Alinea ke-3 Pembukaan UUD 1945.',
        iconName: 'globe',
      },
      {
        title: 'Mengenal Objek Khas Daerah & Peninggalan Sejarah',
        summary:
          'Berbagai kota/kabupaten memiliki ikon bersejarah dan ruang publik penting seperti kantor pemerintahan kota/kabupaten, Monas, Gedung Sate, Candi Borobudur, Jembatan Ampera, Jam Gadang, dan GWK.',
        iconName: 'database',
      },
      {
        title: 'Gotong Royong sebagai Jati Diri Bangsa',
        summary:
          'Gotong royong dilakukan secara sukarela untuk tujuan bersama di rumah, sekolah, dan masyarakat—seperti kerja bakti, diskusi kelas, membantu sesama, serta kampanye "Kotaku Bersih".',
        iconName: 'layers',
      },
      {
        title: 'Merancang Kegiatan Kelas & Permainan Tradisional',
        summary:
          'Siswa berlatih menyusun panitia kegiatan kelas melalui tahap persiapan, pelaksanaan, dan evaluasi, serta melestarikan permainan tradisional bersama teman.',
        iconName: 'repeat',
      },
    ],
    glossary: [
      {
        term: 'Negara Kesatuan',
        languageTag: 'Glosarium Buku (hlm. 155)',
        definition:
          'Negara yang kedaulatan ke luar dan ke dalam serta kekuasaan untuk mengatur dan memimpin seluruh daerah berada pada pemerintah pusat (NKRI).',
        example: 'Seluruh provinsi dari Sabang sampai Merauke bersatu dalam Negara Kesatuan Republik Indonesia.',
      },
      {
        term: 'Karakteristik Wilayah',
        languageTag: 'Materi Bab 4 (hlm. 130–131)',
        definition:
          'Ciri khas kondisi alam, iklim, bangunan, dan mata pencaharian masyarakat pada suatu daerah tempat tinggal.',
        example: 'Wilayah perkotaan memiliki banyak gedung perkantoran, sedangkan pegunungan berlereng curam dan dingin.',
      },
      {
        term: 'Gotong Royong',
        languageTag: 'Glosarium Buku (hlm. 155)',
        definition:
          'Kegiatan yang dilakukan secara bersama-sama dan sukarela dalam hal tertentu berdasarkan prinsip persatuan dan kesatuan.',
        example: 'Kerja bakti mingguan membersihkan selokan dan merancang pentas kelas bersama.',
      },
      {
        term: 'Kampanye',
        languageTag: 'Glosarium Buku (hlm. 155)',
        definition:
          'Gerakan serentak yang terencana untuk mengajak orang lain melakukan aksi positif, seperti kampanye "Kotaku Bersih".',
        example: 'Siswa membuat poster dan yel-yel mengajak warga sekolah membuang sampah pada tempatnya.',
      },
      {
        term: 'Identifikasi',
        languageTag: 'Glosarium Buku (hlm. 155)',
        definition:
          'Kegiatan menentukan atau mengenali identitas, ciri-ciri penanda lokasi, maupun objek khas suatu tempat.',
        example: 'Mengidentifikasi rute dari rumah ke sekolah serta kantor pemerintahan kota/kabupaten.',
      },
      {
        term: 'Permainan Tradisional',
        languageTag: 'Glosarium Buku (hlm. 156)',
        definition:
          'Permainan khas suatu daerah yang dimainkan secara turun-temurun dan menumbuhkan kebersamaan serta gotong royong.',
        example: 'Egrang, congklak, dan gasing yang dipraktikkan siswa bersama di halaman sekolah.',
      },
      {
        term: 'Objek Khas Daerah',
        languageTag: 'Materi Bab 4 (hlm. 136–138)',
        definition:
          'Peninggalan bersejarah, bangunan ikonik, atau tempat penting yang menjadi ciri pengenal suatu kabupaten/kota atau provinsi.',
        example: 'Monumen Nasional (Monas), Gedung Sate, Candi Borobudur, dan Jam Gadang.',
      },
      {
        term: 'Asesmen',
        languageTag: 'Glosarium Buku (hlm. 155)',
        definition:
          'Proses penilaian atau pengukuran pemahaman dan hasil belajar peserta didik terhadap materi yang telah dipelajari.',
        example: 'Permainan Jelajah Nusantara digunakan sebagai asesmen sumatif di akhir bab.',
      },
    ],
    questionsByDifficulty: {
      Mudah: [
        {
          id: 'bab4-mudah-1',
          prompt:
            'Wilayah yang memiliki lereng curam, udara sejuk/dingin, serta perkebunan teh atau sayur adalah ciri dari wilayah...',
          options: {
            A: 'Pegunungan',
            B: 'Pesisir pantai',
            C: 'Perkotaan padat gedung',
            D: 'Pelabuhan laut',
          },
          correctOption: 'A',
          explanation:
            'Pada halaman 130–131 dijelaskan bahwa wilayah pegunungan bercirikan lereng curam dan iklim dingin/sejuk.',
          relatedTerms: ['Karakteristik Wilayah', 'Identifikasi'],
        },
        {
          id: 'bab4-mudah-2',
          prompt:
            'Kepanjangan dari singkatan NKRI sebagai bentuk negara Indonesia adalah...',
          options: {
            A: 'Negara Kesatuan Republik Indonesia',
            B: 'Negara Kepulauan Rakyat Indonesia',
            C: 'Nusantara Kesatuan Raya Indonesia',
            D: 'Negara Kebangsaan Resmi Indonesia',
          },
          correctOption: 'A',
          explanation:
            'Indonesia adalah Negara Kesatuan Republik Indonesia (NKRI) yang utuh dari Sabang sampai Merauke (hlm. 134 & 155).',
          relatedTerms: ['Negara Kesatuan'],
        },
        {
          id: 'bab4-mudah-3',
          prompt:
            'Manakah yang termasuk contoh Objek Khas Daerah berupa bangunan ikonik bersejarah di Indonesia?',
          options: {
            A: 'Monas (Jakarta), Gedung Sate (Bandung), dan Jam Gadang (Bukittinggi)',
            B: 'Buku tulis dan pensil warna di dalam tas',
            C: 'Papan tulis dan kapur di ruang guru',
            D: 'Lampu lalu lintas di perempatan jalan',
          },
          correctOption: 'A',
          explanation:
            'Pada halaman 136–138 ditampilkan berbagai Objek Khas Daerah seperti Monas, Gedung Sate, Candi Borobudur, Jembatan Ampera, dan Jam Gadang.',
          relatedTerms: ['Objek Khas Daerah', 'Identifikasi'],
        },
        {
          id: 'bab4-mudah-4',
          prompt:
            'Kegiatan bekerja bersama-sama secara sukarela untuk membersihkan lingkungan sekolah agar bersih dan sehat disebut...',
          options: {
            A: 'Gotong Royong',
            B: 'Asesmen',
            C: 'Perlombaan individu',
            D: 'Identifikasi peta',
          },
          correctOption: 'A',
          explanation:
            'Menurut Glosarium (hlm. 155), Gotong Royong adalah kegiatan yang dilakukan bersama-sama dan sukarela berdasarkan persatuan dan kesatuan.',
          relatedTerms: ['Gotong Royong'],
        },
        {
          id: 'bab4-mudah-5',
          prompt:
            'Contoh Permainan Tradisional Indonesia yang dimainkan bersama teman di halaman sekolah untuk melatih keseimbangan dan kebersamaan adalah...',
          options: {
            A: 'Egrang, congklak, dan gasing',
            B: 'Permainan gim daring sendirian di kamar',
            C: 'Menonton televisi sepanjang hari',
            D: 'Mengisi formulir pendaftaran sekolah',
          },
          correctOption: 'A',
          explanation:
            'Permainan Tradisional seperti egrang, congklak, dan gasing menumbuhkan keceriaan, kerja sama, dan gotong royong (hlm. 149–150).',
          relatedTerms: ['Permainan Tradisional', 'Gotong Royong'],
        },
      ],
      Sedang: [
        {
          id: 'bab4-sedang-1',
          prompt:
            'Berdasarkan materi Karakteristik Wilayah pada halaman 131, wilayah yang memiliki gedung-gedung tinggi untuk perkantoran atau perumahan serta tingkat polusi udara lebih tinggi adalah ciri wilayah...',
          options: {
            A: 'Perkotaan',
            B: 'Pegunungan',
            C: 'Pesisir pantai',
            D: 'Persawahan',
          },
          correctOption: 'A',
          explanation:
            'Pada halaman 131, wilayah perkotaan dicirikan oleh gedung-gedung tinggi untuk perkantoran dan perumahan serta tingkat polusi yang lebih tinggi.',
          relatedTerms: ['Karakteristik Wilayah', 'Identifikasi'],
        },
        {
          id: 'bab4-sedang-2',
          prompt:
            'Pada halaman 134 dijelaskan bahwa lahirnya NKRI merupakan rahmat Tuhan Yang Maha Esa sekaligus tekad perjuangan bangsa, sebagaimana tertulis dalam...',
          options: {
            A: 'Alinea ke-1 Pembukaan UUD Negara Republik Indonesia Tahun 1945',
            B: 'Alinea ke-3 Pembukaan UUD Negara Republik Indonesia Tahun 1945',
            C: 'Daftar Isi Buku Siswa Kelas V',
            D: 'Peraturan Permainan Tradisional',
          },
          correctOption: 'B',
          explanation:
            'Halaman 134 mengutip langsung Alinea ke-3 Pembukaan UUD Negara Republik Indonesia Tahun 1945 ("Atas berkat rahmat Allah Yang Maha Kuasa...").',
          relatedTerms: ['Negara Kesatuan', 'Permainan Tradisional'],
        },
        {
          id: 'bab4-sedang-3',
          prompt:
            'Kegiatan melakukan gerakan serentak secara berkelompok seperti "Kotaku Bersih" menggunakan poster, puisi, atau yel-yel untuk mengajak menjaga kebersihan lingkungan disebut...',
          options: {
            A: 'Asesmen',
            B: 'Identifikasi',
            C: 'Kampanye',
            D: 'Objek Khas Daerah',
          },
          correctOption: 'C',
          explanation:
            'Sesuai halaman 142–143 dan Glosarium (hlm. 155), Kampanye adalah gerakan serentak untuk mengadakan aksi nyata seperti Kampanye Kotaku Bersih.',
          relatedTerms: ['Kampanye', 'Asesmen', 'Identifikasi', 'Objek Khas Daerah'],
        },
        {
          id: 'bab4-sedang-4',
          prompt:
            'Kegiatan menandai lokasi penting di lingkungan sekitar seperti kantor pemerintahan kota/kabupaten, sekolah, serta rumah sakit pada peta sederhana termasuk proses...',
          options: {
            A: 'Identifikasi',
            B: 'Asesmen',
            C: 'Kampanye',
            D: 'Permainan Tradisional',
          },
          correctOption: 'A',
          explanation:
            'Menurut Glosarium (hlm. 155), Identifikasi adalah kegiatan menentukan atau mengenali identitas dan penanda lokasi suatu tempat.',
          relatedTerms: ['Identifikasi', 'Objek Khas Daerah'],
        },
        {
          id: 'bab4-sedang-5',
          prompt:
            'Permainan edukatif "Jelajah Nusantara" yang digunakan guru pada akhir Bab 4 untuk mengukur pemahaman siswa terhadap materi bab tersebut merupakan bentuk...',
          options: {
            A: 'Asesmen',
            B: 'Kampanye',
            C: 'Karakteristik Wilayah',
            D: 'Negara Kesatuan',
          },
          correctOption: 'A',
          explanation:
            'Asesmen (hlm. 150–155) adalah proses penilaian atau pengukuran pemahaman peserta didik atas materi yang sudah dipelajari.',
          relatedTerms: ['Asesmen', 'Permainan Tradisional'],
        },
      ],
      Sulit: [
        {
          id: 'bab4-sulit-1',
          prompt:
            'Saat menyusun kegiatan kelas berdasar nilai Gotong Royong bersama seluruh anggota kelas (hlm. 146), tiga tahap utama yang harus dilalui secara berurutan adalah...',
          options: {
            A: 'Persiapan, pelaksanaan, dan evaluasi (Asesmen)',
            B: 'Kampanye, perlombaan, dan hadiah',
            C: 'Identifikasi Objek Khas Daerah, menggambar peta, dan berlibur',
            D: 'Pemilihan walikota, bupati, dan gubernur',
          },
          correctOption: 'A',
          explanation:
            'Pada halaman 146 ditegaskan bahwa merancang kegiatan kelas melalui tiga tahap utama, yaitu persiapan, pelaksanaan, dan evaluasi dengan bimbingan guru.',
          relatedTerms: ['Gotong Royong', 'Asesmen', 'Kampanye', 'Identifikasi', 'Objek Khas Daerah'],
        },
        {
          id: 'bab4-sulit-2',
          prompt:
            'Mengapa Indonesia sebagai Negara Kesatuan yang terdiri atas ribuan pulau dengan Karakteristik Wilayah berbeda—dari pantai hingga pegunungan—harus tetap menjaga persatuan?',
          options: {
            A: 'Karena seluruh daerah saling melengkapi sumber daya dan merupakan satu kesatuan utuh NKRI',
            B: 'Karena hanya wilayah perkotaan saja yang termasuk bagian dari Indonesia',
            C: 'Supaya penduduk pesisir tidak boleh mengunjungi daerah pegunungan',
            D: 'Agar seluruh daerah memiliki kondisi alam yang seragam',
          },
          correctOption: 'A',
          explanation:
            'Perbedaan Karakteristik Wilayah justru memperkaya NKRI dan mendorong kerja sama antardaerah dalam bingkai Negara Kesatuan (hlm. 130–135).',
          relatedTerms: ['Negara Kesatuan', 'Karakteristik Wilayah', 'Gotong Royong'],
        },
        {
          id: 'bab4-sulit-3',
          prompt:
            'Kelompok siswa kelas V melihat banyak sampah plastik berserakan di selokan sekitar sekolah. Jika menerapkan kombinasi Gotong Royong dan Kampanye dari Bab 4, tindakan paling tepat adalah...',
          options: {
            A: 'Bekerja bakti membersihkan selokan bersama sekaligus membuat poster ajakan "Kotaku Bersih"',
            B: 'Memotret selokan tanpa membersihkan atau mengajak teman menjaga kebersihan',
            C: 'Menunggu petugas kebersihan kota tanpa melakukan aksi apa pun',
            D: 'Membuang sampah ke halaman kelas sebelah agar lingkungan kelas sendiri tampak bersih',
          },
          correctOption: 'A',
          explanation:
            'Bab 4 memadukan aksi nyata Gotong Royong kerja bakti dengan Kampanye "Kotaku Bersih" melalui poster/yel-yel agar kesadaran kebersihan berkelanjutan (hlm. 140–144).',
          relatedTerms: ['Gotong Royong', 'Kampanye'],
        },
        {
          id: 'bab4-sulit-4',
          prompt:
            'Dalam mengenali wilayah kabupaten/kota tempat tinggal, mengapa siswa perlu melakukan Identifikasi terhadap kantor pemerintahan daerah dan Objek Khas Daerah setempat?',
          options: {
            A: 'Untuk menumbuhkan kepedulian terhadap lingkungan sekitar, layanan publik, dan kebanggaan sebagai bagian NKRI',
            B: 'Agar siswa hanya menghafal nama gedung tanpa memahami fungsinya bagi warga',
            C: 'Karena Objek Khas Daerah hanya dimiliki oleh ibu kota negara saja',
            D: 'Supaya siswa tidak perlu mengikuti kegiatan kerja bakti di lingkungan rumah',
          },
          correctOption: 'A',
          explanation:
            'Mengenal letak pemerintahan daerah dan Objek Khas Daerah menumbuhkan kecintaan terhadap tanah air dimulai dari lingkungan tempat tinggal sendiri (hlm. 135–138).',
          relatedTerms: ['Identifikasi', 'Objek Khas Daerah', 'Negara Kesatuan'],
        },
        {
          id: 'bab4-sulit-5',
          prompt:
            'Setelah panitia kelas menyelesaikan acara permainan tradisional dan pameran kebersihan, mengapa tahap evaluasi bersama guru menjadi penutup yang penting?',
          options: {
            A: 'Untuk menilai keberhasilan kerja sama, memperbaiki kekurangan, dan menjaga semangat Gotong Royong ke depan',
            B: 'Untuk mencari siapa anggota panitia yang paling banyak melakukan kesalahan saja',
            C: 'Agar kegiatan kelas tidak perlu diadakan lagi di semester berikutnya',
            D: 'Karena evaluasi menggantikan seluruh kegiatan persiapan',
          },
          correctOption: 'A',
          explanation:
            'Tahap evaluasi/Asesmen pada halaman 146–148 bertujuan merefleksikan jalannya acara, menghargai usaha bersama, dan meningkatkan kualitas gotong royong berikutnya.',
          relatedTerms: ['Asesmen', 'Gotong Royong', 'Permainan Tradisional'],
        },
      ],
    },
  },
];
