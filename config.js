/**
 * Konfigurasi Undangan Pernikahan Digital — William & Silmi
 * Tema: Java Serenity
 *
 * Ubah data di bawah ini sesuai kebutuhan acara Anda.
 */
window.WEDDING_CONFIG = {
  // Identitas Pasangan
  couple: {
    shortTitle: "William & Silmi",
    initials: "W & S",
    displayOrder: "bride-first", // sesuai contoh referensi: "BRIDE & GROOM"
    groom: {
      nickname: "WILLIAM",
      fullName: "William Pratama, S.Kom.",
      childOrder: "Putra Kedua dari",
      parents: "Bapak Budi Santoso & Ibu Dewi Lestari",
      instagram: "https://instagram.com/williampratama",
      instagramHandle: "@williampratama",
      photo: "assets/images/groom-william.jpg",
    },
    bride: {
      nickname: "SILMI",
      fullName: "Silmi Rahmawati, S.Ds.",
      childOrder: "Putri Pertama dari",
      parents: "Bapak Hendra Wijaya & Ibu Siti Aminah",
      instagram: "https://instagram.com/silmirahmawati",
      instagramHandle: "@silmirahmawati",
      photo: "assets/images/bride-silmi.jpg",
    },
  },

  // Tanggal Utama Acara (ISO 8601 + zona waktu WIB +07:00)
  eventDateISO: "2027-02-28T08:00:00+07:00",
  eventDateDisplay: "28 . 02 . 2027",
  eventDayFull: "Minggu, 28 Februari 2027",

  // Ayat / Kutipan Pernikahan
  quote: {
    text: `"Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir."`,
    source: "QS. AR-RUM : 21",
  },

  // Detail Jadwal Acara
  events: [
    {
      id: "akad",
      title: "Akad Nikah",
      day: "Minggu",
      date: "28 Februari 2027",
      time: "08.00 – 10.00 WIB",
      venue: "Pendopo Agung Taman Sari",
      address: "Jl. Patehan Lor No. 12, Kraton, Kota Yogyakarta, DIY 55133",
      mapUrl: "https://www.google.com/maps/search/?api=1&query=-7.8099,110.3592",
      directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=-7.8099,110.3592",
      startICS: "20270228T010000Z", // 08:00 WIB = 01:00 UTC
      endICS: "20270228T030000Z",   // 10:00 WIB = 03:00 UTC
    },
    {
      id: "resepsi",
      title: "Resepsi Pernikahan",
      day: "Minggu",
      date: "28 Februari 2027",
      time: "11.00 – 14.00 WIB",
      venue: "Taman Joglo Ndalem Ngabean",
      address: "Jl. K.H. Wahid Hasyim No. 63, Notoprajan, Yogyakarta 55262",
      mapUrl: "https://www.google.com/maps/search/?api=1&query=-7.8055,110.3578",
      directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=-7.8055,110.3578",
      startICS: "20270228T040000Z", // 11:00 WIB = 04:00 UTC
      endICS: "20270228T070000Z",   // 14:00 WIB = 07:00 UTC
    },
  ],

  // Embed Peta Utama
  mapEmbedUrl:
    "https://www.openstreetmap.org/export/embed.html?bbox=110.3500%2C-7.8145%2C110.3690%2C-7.8020&layer=mapnik&marker=-7.8099%2C110.3592",
  googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Taman+Sari+Yogyakarta",
  directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=Taman+Sari+Yogyakarta",

  // Dress Code
  dressCode: {
    label: "Warm Ivory, Maroon, Sage, atau Batik Jawa",
    swatches: ["#F5EFE6", "#6E211F", "#A68247", "#4F5D46"],
  },

  // Kisah Cinta (Love Story)
  loveStory: [
    {
      year: "2021",
      title: "Pertama Bertemu",
      desc: "Di sebuah diskusi komunitas kreatif di Yogyakarta, secangkir kopi hangat dan obrolan sederhana menjadi awal perkenalan yang tak disangka.",
      icon: "flower",
    },
    {
      year: "2023",
      title: "Tumbuh Bersama",
      desc: "Jarak dan kesibukan tak menghalangi kami untuk saling menguatkan. Dari sahabat berbagi cerita, perlahan hati belajar memilih rumah yang sama.",
      icon: "heart",
    },
    {
      year: "2025",
      title: "Khithbah & Restu",
      desc: "Dengan niat tulus dan restu kedua orang tua, William hadir membawa keseriusan untuk mengikat janji dalam pertemuan keluarga yang penuh hangat.",
      icon: "ring",
    },
    {
      year: "2027",
      title: "Ikatan Suci",
      desc: "InsyaAllah, pada 28 Februari 2027 kami memulai babak baru sebagai suami istri, merajut kasih menuju keluarga yang sakinah, mawaddah, warahmah.",
      icon: "infinity",
    },
  ],

  // Galeri Foto & Video
  // Anda bisa menambah atau mengganti file di folder assets/images/
  gallery: [
    {
      id: "g0",
      type: "photo",
      src: "assets/images/prewedding-joglo.jpg",
      title: "Hangatnya Serambi Joglo",
      caption: "Bersama melangkah di bawah teduhnya ukiran Jawa menuju hari yang dinanti.",
      span: "wide",
      objectPosition: "50% 34%",
    },
    {
      id: "g1",
      type: "photo",
      src: "assets/images/bride-silmi.jpg",
      title: "Keanggunan Silmi",
      caption: "Kebaya ivory berpadu selendang merah marun dan batik sogan khas Jawa.",
      span: "normal",
      objectPosition: "50% 18%",
    },
    {
      id: "g2",
      type: "photo",
      src: "assets/images/groom-william.jpg",
      title: "Karisma William",
      caption: "Beskap gading klasik dan blangkon Jawa yang melambangkan ketenangan dan tanggung jawab.",
      span: "normal",
      objectPosition: "50% 18%",
    },
    {
      id: "g3",
      type: "photo",
      src: "assets/images/prewedding-joglo.jpg",
      title: "Senyum & Janji Setia",
      caption: "Dalam kesederhanaan tradisi, doa terbaik terpanjat untuk rumah masa depan.",
      span: "normal",
      objectPosition: "52% 28%",
    },
    {
      id: "g4",
      type: "photo",
      src: "assets/images/groom-william.jpg",
      title: "Sentuhan Emas & Bros Marun",
      caption: "Setiap detail kecil menjadi doa agar langkah bersama senantiasa dilimpahi berkah.",
      span: "normal",
      objectPosition: "55% 48%",
    },
    {
      id: "g5",
      type: "photo",
      src: "assets/images/floral-bed.jpg",
      title: "Rangkaian Mawar & Melati",
      caption: "Palet krem, marun, peach lembut, dan dedaunan zaitun dalam nuansa Java Serenity.",
      span: "wide",
      blendPaper: true,
      objectPosition: "50% 78%",
    },
  ],

  // Pengaturan Video Prewedding
  // Isi videoUrl dengan link file MP4 lokal (mis. "assets/video/prewedding.mp4")
  // atau URL YouTube embed (mis. "https://www.youtube.com/embed/VIDEO_ID").
  // Jika kosong, pemutar film sinematik built-in (Ken Burns slideshow + musik) akan tampil!
  video: {
    title: "Film Kisah Kami — William & Silmi",
    subtitle: "Sebuah perjalanan menuju ikatan suci • 00:45",
    thumbnail: "assets/images/prewedding-joglo.jpg",
    videoUrl: "",
    slides: [
      {
        src: "assets/images/prewedding-joglo.jpg",
        title: "William & Silmi",
        text: "Di bawah teduhnya Joglo, dua hati dipertemukan dalam restu-Nya.",
        objectPosition: "50% 30%",
      },
      {
        src: "assets/images/bride-silmi.jpg",
        title: "Silmi Rahmawati",
        text: "Lembut tutur kata, hangat dalam doa, dan teduh bagai senja.",
        objectPosition: "50% 18%",
      },
      {
        src: "assets/images/groom-william.jpg",
        title: "William Pratama",
        text: "Tenang dalam langkah, setia menjaga janji yang telah terucap.",
        objectPosition: "50% 18%",
      },
      {
        src: "assets/images/floral-bed.jpg",
        title: "28 . 02 . 2027",
        text: "Mohon doa restu untuk perjalanan baru kami berdua. — William & Silmi",
        blend: true,
      },
    ],
  },

  // Pengaturan Musik Latar
  // Untuk memakai lagu MP3 sendiri: simpan di assets/music/bgm.mp3 dan ubah useCustomAudioFile menjadi true.
  music: {
    title: "Gending Kasih — Java Serenity",
    artist: "Ambient Pentatonik Instrumental",
    audioFile: "assets/music/bgm.mp3",
    useCustomAudioFile: false,
  },

  // Nomor WhatsApp untuk Konfirmasi RSVP / Kado (format internasional tanpa +)
  whatsappNumber: "6281234567890",

  // URL Web App Google Apps Script (.../exec) dari deploy Code.gs & Setup.gs
  // Kosongkan jika masih uji coba lokal (otomatis memakai localStorage browser).
  gasUrl: "https://script.google.com/macros/s/AKfycbxI92ywmA6yJJj-NB3W95WPnZhQ39vBfqF6gWuxkRUz1UezYoUytr7V2EzEzP76wBQWyg/exec",

  // Amplop / Kado Digital
  gifts: {
    accounts: [
      {
        id: "bca",
        bank: "BCA",
        badge: "Bank Central Asia",
        number: "1234567890",
        displayNumber: "1234 5678 90",
        holder: "William Pratama",
      },
      {
        id: "mandiri",
        bank: "MANDIRI",
        badge: "Bank Mandiri",
        number: "9876543210987",
        displayNumber: "9876 5432 1098 7",
        holder: "Silmi Rahmawati",
      },
    ],
    physical: {
      receiver: "William & Silmi",
      phone: "0812-3456-7890",
      address: "Jl. Kaliurang KM 7,5 No. 24, Condongcatur, Depok, Sleman, DI Yogyakarta 55283",
    },
    qris: {
      merchantName: "WILLIAM & SILMI WEDDING",
      nmid: "ID1027022800001",
      // Ganti qrisImage dengan path gambar QRIS asli Anda jika ada, mis. "assets/images/qris.png"
      qrisImage: "",
    },
  },

  // Ucapan Awal di Buku Tamu Digital
  initialWishes: [
    {
      id: "w1",
      name: "Keluarga Besar Bpk. Agus Salim",
      status: "Hadir",
      message:
        "Barakallahu lakuma wa baraka 'alaikuma wa jama'a bainakuma fii khair. Semoga William & Silmi menjadi keluarga yang sakinah, mawaddah, warahmah.",
      time: "2 jam lalu",
      likes: 12,
    },
    {
      id: "w2",
      name: "Nadia Putri & Raka",
      status: "Hadir",
      message:
        "Selamat menempuh hidup baru sahabatku! Undangan bernuansa Jawa-nya cantik sekali, insyaAllah kami hadir di Joglo nanti.",
      time: "5 jam lalu",
      likes: 8,
    },
    {
      id: "w3",
      name: "Dimas Arya Saputra",
      status: "Doa Saja",
      message:
        "Selamat berbahagia William & Silmi. Mohon maaf belum bisa hadir langsung karena tugas di luar kota, doa terbaik selalu menyertai kalian berdua.",
      time: "1 hari lalu",
      likes: 6,
    },
    {
      id: "w4",
      name: "Tante Ratna & Om Wahyu",
      status: "Hadir",
      message:
        "Semoga acara akad dan resepsi berjalan lancar penuh keberkahan. Langgeng sampai kakek nenek ya Nak!",
      time: "2 hari lalu",
      likes: 15,
    },
  ],
};
