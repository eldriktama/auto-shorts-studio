// Local, deterministic story packs for the one-command workflow.
// This module deliberately avoids inventing statistics or diagnosing viewers.
const PACKS = [
  {
    category: 'Psikologi',
    match: /overthinking|kepikiran|pikiran berlebihan|ruminasi/i,
    hook: (topic) => `KENAPA ${topic.toUpperCase()} BIKIN CAPEK?`,
    scenes: [
      (t) => `${t} bisa membuat pikiran terus memutar kemungkinan, bahkan ketika belum ada masalah yang benar-benar terjadi.`,
      () => 'Otak mencoba mencari kepastian, tetapi semakin dipaksa menemukan semua jawaban, semakin banyak skenario yang muncul.',
      () => 'Coba bedakan fakta yang sudah terjadi dengan dugaan yang baru kamu bayangkan. Dua hal itu tidak sama.',
      () => 'Tulis hal yang mengganggu pikiranmu. Setelah itu, tandai mana yang bisa kamu kendalikan dan mana yang tidak.',
      () => 'Pilih satu tindakan kecil yang bisa dilakukan sekarang. Kalau belum ada tindakan, beri dirimu izin untuk berhenti memikirkannya sementara.',
      () => 'Atur napas perlahan dan pindahkan perhatian ke hal yang bisa kamu lihat, dengar, dan rasakan saat ini.',
      () => 'Kalau pikiran berulang terus mengganggu tidur atau aktivitas, bercerita kepada orang tepercaya atau tenaga profesional bisa membantu.',
      () => 'Ingat, kamu tidak harus menyelesaikan semua kemungkinan malam ini. Satu langkah nyata lebih berguna daripada seribu skenario.'
    ]
  },
  {
    category: 'Psikologi',
    match: /menunda|prokrastinasi|procrastination|malas kerja|susah mulai/i,
    hook: () => 'KAMU BUKAN CUMA MALAS!',
    scenes: [
      () => 'Menunda pekerjaan tidak selalu berarti seseorang malas. Kadang tugas terasa berat karena kita belum tahu harus mulai dari mana.',
      () => 'Ada juga saat ketika kita menghindari rasa tidak nyaman, seperti takut salah, takut dinilai, atau ingin hasil yang sempurna.',
      () => 'Semakin besar tugas terlihat di kepala, semakin mudah kita mencari kegiatan lain yang terasa lebih ringan.',
      () => 'Coba ubah target besar menjadi langkah pertama yang sangat kecil, misalnya membuka dokumen dan menulis satu kalimat.',
      () => 'Gunakan timer singkat. Fokus dulu selama sepuluh menit, bukan memaksa diri menyelesaikan semuanya sekaligus.',
      () => 'Jauhkan gangguan yang paling sering menarik perhatianmu, lalu siapkan alat yang dibutuhkan sebelum mulai.',
      () => 'Kalau terhenti, jangan habiskan energi untuk menyalahkan diri. Kembali saja ke langkah berikutnya yang paling sederhana.',
      () => 'Kuncinya bukan menunggu motivasi datang. Buat langkah pertama cukup kecil sampai kamu berani memulainya.'
    ]
  },
  {
    category: 'Psikologi',
    match: /stres|stress|burnout|tertekan|kelelahan mental/i,
    hook: () => 'JANGAN ANGGAP SEPELE STRES!',
    scenes: [
      () => 'Stres adalah respons tubuh dan pikiran ketika menghadapi tuntutan atau tekanan. Dalam kadar tertentu, respons ini bisa membantu kita bersiap.',
      () => 'Masalah muncul ketika tekanan berlangsung lama dan waktu pemulihan tidak cukup.',
      () => 'Sebagian orang mulai sulit fokus, mudah tersinggung, atau merasa kehabisan energi. Tanda setiap orang bisa berbeda.',
      () => 'Langkah awalnya, berhenti sebentar dan periksa kebutuhan paling dasar: istirahat, makan, minum, dan ruang untuk bernapas.',
      () => 'Pecah pekerjaan menjadi bagian yang realistis. Tidak semua hal harus selesai pada hari yang sama.',
      () => 'Bicarakan bebanmu dengan orang yang aman dan bisa dipercaya. Meminta bantuan bukan tanda kelemahan.',
      () => 'Jika tekanan terus mengganggu kehidupan sehari-hari, pertimbangkan bantuan tenaga kesehatan mental yang kompeten.',
      () => 'Jangan tunggu sampai benar-benar tumbang untuk memberi diri sendiri waktu pulih.'
    ]
  },
  {
    category: 'Psikologi',
    match: /percaya diri|insecure|rendah diri|self.?esteem|minder/i,
    hook: () => 'BERHENTI MEREMEHKAN DIRI SENDIRI!',
    scenes: [
      () => 'Rasa percaya diri bukan berarti merasa paling hebat atau tidak pernah takut. Itu tentang tetap mau mencoba meski belum yakin.',
      () => 'Membandingkan prosesmu dengan hasil akhir orang lain sering membuat perjalanan sendiri terasa tidak cukup.',
      () => 'Coba catat kemajuan kecil yang benar-benar kamu lakukan, bukan hanya target besar yang belum tercapai.',
      () => 'Beri dirimu kesempatan menjadi pemula. Kemampuan tumbuh melalui latihan, koreksi, dan pengalaman.',
      () => 'Saat membuat kesalahan, evaluasi tindakanmu tanpa memberi label buruk pada seluruh dirimu.',
      () => 'Latih keberanian lewat tantangan kecil yang masih terasa aman, lalu tingkatkan perlahan.',
      () => 'Pilih lingkungan yang memberi ruang untuk belajar, bukan yang terus merendahkan atau mempermalukan.',
      () => 'Percaya diri dibangun dari bukti kecil bahwa kamu bisa belajar dan bangkit lagi.'
    ]
  },
  {
    category: 'Psikologi',
    match: /tidur|insomnia|begadang|susah tidur|mimpi/i,
    hook: () => 'KENAPA OTAK SUSAH BERHENTI SAAT MALAM?',
    scenes: [
      () => 'Saat malam tiba, suasana lebih tenang dan gangguan berkurang. Karena itu, pikiran yang tertunda sepanjang hari bisa terasa lebih ramai.',
      () => 'Jadwal tidur yang berubah-ubah dapat membuat tubuh sulit mengenali kapan waktunya beristirahat.',
      () => 'Coba bangun dan tidur pada jam yang relatif konsisten, termasuk saat akhir pekan.',
      () => 'Kurangi cahaya terang dan aktivitas yang membuatmu terlalu terjaga menjelang waktu tidur.',
      () => 'Jika pikiran terus berputar, tulis daftar hal yang ingin kamu urus besok agar tidak perlu mengulangnya di kepala.',
      () => 'Jadikan kamar lebih nyaman, tenang, dan sesuai untuk beristirahat.',
      () => 'Hindari menjadikan kasur sebagai tempat bekerja atau menggulir layar tanpa henti.',
      () => 'Jika masalah tidur menetap atau mengganggu aktivitas, konsultasikan dengan tenaga kesehatan.'
    ]
  },
  {
    category: 'Teknologi',
    match: /ai|artificial intelligence|teknologi|internet|robot|gadget|digital/i,
    hook: () => 'TEKNOLOGI BERUBAH CEPAT BANGET!',
    scenes: [
      (t) => `Topik ${t} berkembang cepat dan mulai memengaruhi cara orang belajar, bekerja, serta berkomunikasi.`,
      () => 'Teknologi bisa menghemat waktu, tetapi hasilnya tetap bergantung pada tujuan dan cara manusia menggunakannya.',
      () => 'Jangan langsung percaya pada setiap informasi digital. Periksa sumber, tanggal, dan konteksnya.',
      () => 'Lindungi akun dengan kata sandi unik dan verifikasi dua langkah jika tersedia.',
      () => 'Pahami data apa yang kamu bagikan sebelum memberi izin kepada sebuah aplikasi.',
      () => 'Gunakan alat otomatis untuk membantu pekerjaan, lalu periksa kembali hasilnya sebelum dipakai.',
      () => 'Kemampuan paling penting bukan sekadar memakai teknologi baru, tetapi mampu menilai manfaat dan risikonya.',
      () => 'Tetap jadi pengguna yang kritis. Teknologi seharusnya membantu manusia, bukan mengambil alih penilaian kita.'
    ]
  },
  {
    category: 'Keuangan',
    match: /uang|keuangan|hemat|menabung|gaji|belanja|budget|finansial/i,
    hook: () => 'UANG KOK CEPAT HABIS?',
    scenes: [
      (t) => `Membahas ${t} dimulai dari satu hal sederhana: pahami dulu ke mana uangmu pergi.`,
      () => 'Pengeluaran kecil yang berulang bisa terasa tidak berarti, tetapi totalnya dapat mengejutkan di akhir bulan.',
      () => 'Catat pemasukan dan pengeluaran selama beberapa minggu untuk melihat pola yang sebenarnya.',
      () => 'Pisahkan kebutuhan rutin, kewajiban, tabungan, dan keinginan agar keputusan lebih jelas.',
      () => 'Sisihkan tabungan sesuai kemampuan setelah kebutuhan penting diperhitungkan.',
      () => 'Sebelum membeli sesuatu, beri jeda dan tanyakan apakah barang itu memang dibutuhkan sekarang.',
      () => 'Sesuaikan rencana dengan kondisi nyata. Tidak ada satu rumus anggaran yang cocok untuk semua orang.',
      () => 'Kebiasaan kecil yang konsisten lebih berguna daripada rencana besar yang tidak pernah dijalankan.'
    ]
  }
];

const GENERAL_PACK = {
  category: 'Edukasi',
  hook: () => 'TOPIK INI PERLU KAMU PAHAMI!',
  scenes: [
    (t) => `Sebelum membahas ${t}, kita perlu memahami dulu arti dan konteksnya, bukan hanya ikut-ikutan judul yang ramai.`,
    (t) => `Pertanyaan pertama tentang ${t} adalah: apa yang sudah diketahui, dan bagian mana yang masih perlu diperiksa?`,
    () => 'Pisahkan informasi yang punya sumber jelas dari opini, dugaan, atau cerita yang belum bisa diverifikasi.',
    () => 'Cari penjelasan dari lebih dari satu sumber tepercaya, lalu perhatikan apakah konteksnya benar-benar sama.',
    () => 'Jangan buru-buru mengambil kesimpulan dari satu contoh, karena pengalaman seseorang belum tentu berlaku untuk semua orang.',
    () => 'Kalau menemukan informasi baru, periksa tanggal, pembuat, bukti pendukung, dan tujuan kontennya.',
    () => 'Gunakan informasi yang sudah diperiksa untuk mengambil keputusan yang masuk akal sesuai keadaanmu.',
    (t) => `Itulah cara awal memahami ${t} dengan lebih kritis. Selalu cek sumber sebelum membagikan informasi.`
  ]
};

const cleanTopic = (topic) => String(topic || '').trim().replace(/\s+/g, ' ').slice(0, 100);

export function createAutoPackage(topic, options = {}) {
  const normalized = cleanTopic(topic);
  if (!normalized) throw new Error('Masukkan topik video terlebih dahulu.');
  const pack = PACKS.find((item) => item.match.test(normalized)) || GENERAL_PACK;
  const hook = pack.hook(normalized);
  const scenes = pack.scenes.map((makeLine) => makeLine(normalized));
  scenes.push('Kalau kamu pernah mengalami hal ini, tulis pendapatmu di komentar. Follow FAP untuk cerita dan psikologi berikutnya!');
  return {
    topic: normalized,
    category: pack.category,
    hookTitle: hook,
    script: scenes.join('\n'),
    targetDuration: [60, 90, 120].includes(Number(options.duration)) ? Number(options.duration) : 90,
    source: 'local-editorial-template',
    notice: 'Naskah dibuat dari template editorial lokal. Periksa fakta dan sesuaikan dengan sumber tepercaya sebelum dipublikasikan.'
  };
}
