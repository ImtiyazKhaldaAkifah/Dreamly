const curatedTips = [
  {
    tag: 'Overthinking',
    keywords: ['ovt', 'overthinking', 'kepikiran', 'pikiran', 'cemas', 'khawatir', 'gelisah', 'susah tidur', 'sulit tidur'],
    title: 'Turunkan tegang dengan napas 4–6',
    body: 'Duduk atau rebahan nyaman. Tarik napas lembut selama 4 hitungan, lalu embuskan selama 6 hitungan; ulangi 8 kali. Kalau hitungannya terasa tidak nyaman, bernapas biasa saja.',
    replacesStored: true,
  },
  {
    tag: 'Overthinking',
    keywords: [],
    title: 'Pikiran ramai? Coba grounding 5–4–3–2–1',
    body: 'Tanpa perlu menulis, sebutkan pelan 5 benda yang terlihat, 4 hal yang terasa disentuh, 3 suara yang terdengar, 2 aroma yang tercium, dan 1 rasa di mulut. Tidak harus sempurna; cukup arahkan perhatian ke sekitar.',
    replacesStored: true,
  },
  {
    tag: 'Overthinking',
    keywords: [],
    title: 'Lemaskan tubuh dari kepala sampai bahu',
    body: 'Perhatikan dahi, rahang, dan bahu. Turunkan bahu, kendurkan rahang, lalu biarkan tangan beristirahat. Lakukan perlahan sambil bernapas seperti biasa.',
    replacesStored: true,
  },
  {
    tag: 'Overthinking',
    keywords: [],
    title: 'Kalau makin gelisah, ambil jeda sebentar',
    body: 'Tidak perlu memaksa diri langsung tidur. Bangun sebentar dan lakukan kegiatan tenang tanpa layar dengan cahaya redup; kembali ke kasur saat mulai mengantuk.',
    replacesStored: true,
  },
  {
    tag: 'Tugas/Laprak',
    keywords: ['tugas', 'laprak', 'deadline', 'kuliah', 'belajar', 'skripsi'],
    title: 'Cicil tugas dari siang',
    body: 'Pilih satu bagian kecil yang bisa mulai dikerjakan besok siang, lalu tentukan waktu mulainya. Simpan progres malam ini dan beri diri izin untuk berhenti.',
  },
  {
    tag: 'Tugas/Laprak',
    keywords: [],
    title: 'Tentukan batas selesai malam ini',
    body: 'Pilih jam berhenti belajar yang realistis. Saat waktunya tiba, simpan dokumen dan catat langkah berikutnya agar kamu tidak merasa harus menuntaskan semuanya sekarang.',
  },
  {
    tag: 'Tugas/Laprak',
    keywords: [],
    title: 'Siapkan satu hal untuk besok',
    body: 'Siapkan buku, berkas, atau alat yang dibutuhkan untuk langkah pertama besok. Setelah itu tutup materi kuliah dan pindah ke rutinitas sebelum tidur.',
  },
  {
    tag: 'Game',
    keywords: ['game', 'gaming', 'main game', 'mabar'],
    title: 'Tetapkan jam berhenti',
    body: 'Pasang pengingat 30 menit sebelum target tidur. Selesaikan ronde yang sedang berjalan, lalu keluar dari game saat pengingat berbunyi.',
  },
  {
    tag: 'Game',
    keywords: [],
    title: 'Matikan notifikasi permainan',
    body: 'Aktifkan mode senyap atau jangan ganggu setelah jam bermain selesai supaya ajakan mabar dan notifikasi tidak menarikmu kembali ke layar.',
  },
  {
    tag: 'Game',
    keywords: [],
    title: 'Buat jeda setelah bermain',
    body: 'Setelah menutup game, berdiri dan lakukan kegiatan santai tanpa layar—misalnya cuci muka atau peregangan ringan—sebelum masuk ke kasur.',
  },
  {
    tag: 'Sosial Media',
    keywords: ['sosmed', 'sosial media', 'media sosial', 'scroll', 'tiktok', 'instagram', 'hp'],
    title: 'Coba jeda layar 30 menit',
    body: 'Malam ini, letakkan ponsel di luar jangkauan 30 menit sebelum waktu tidur. Gunakan jeda itu untuk kegiatan santai tanpa layar dan usahakan jam tidur-bangun tetap teratur.',
    source: 'CDC — About Sleep',
    sourceUrl: 'https://www.cdc.gov/sleep/about/index.html',
  },
  {
    tag: 'Sosial Media',
    keywords: [],
    title: 'Jauhkan layar sebelum tidur',
    body: 'Isi daya ponsel di meja yang tidak terjangkau dari kasur dan aktifkan mode jangan ganggu. Alarm tetap bisa dinyalakan sebelum ponsel diletakkan.',
  },
  {
    tag: 'Sosial Media',
    keywords: [],
    title: 'Ganti scroll dengan rutinitas singkat',
    body: 'Pilih satu kegiatan tanpa layar untuk 10 menit terakhir, seperti membaca buku cetak, merapikan barang untuk besok, atau mendengarkan audio dengan layar mati.',
  },
  {
    tag: 'Lainnya',
    keywords: [],
    title: 'Jaga jam tidur konsisten',
    body: 'Pilih waktu bangun yang cukup realistis dan usahakan tetap mirip setiap hari. Dari situ, atur waktu tidur agar tubuh punya kesempatan istirahat yang cukup.',
    source: 'CDC — About Sleep',
    sourceUrl: 'https://www.cdc.gov/sleep/about/index.html',
  },
  {
    tag: 'Lainnya',
    keywords: [],
    title: 'Buat kamar lebih nyaman',
    body: 'Redupkan lampu dan buat kamar setenang serta senyaman yang kamu bisa. Coba rapikan satu hal kecil yang mengganggu sebelum berbaring.',
    source: 'CDC — About Sleep',
    sourceUrl: 'https://www.cdc.gov/sleep/about/index.html',
  },
  {
    tag: 'Lainnya',
    keywords: [],
    title: 'Cek waktu minum kopi atau teh',
    body: 'Kalau malam ini sulit tidur, coba hindari kopi, teh berkafein, atau minuman energi pada sore dan malam berikutnya, lalu perhatikan apakah pola tidurmu berubah.',
    source: 'CDC — About Sleep',
    sourceUrl: 'https://www.cdc.gov/sleep/about/index.html',
  },
]

function findTags(note, selectedTags) {
  const normalizedNote = note.toLocaleLowerCase('id')
  const detectedTags = curatedTips
    .filter((tip) => tip.keywords.some((keyword) => normalizedNote.includes(keyword)))
    .map((tip) => tip.tag)
  return [...new Set([...selectedTags, ...detectedTags])]
}

export function isHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function getTipSourceUrl(tip) {
  const url = tip.sourceUrl || tip.source_url
  return isHttpUrl(url) ? url : ''
}

export function getPersonalizedTips(note = '', selectedTags = [], storedTips = []) {
  const tags = findTags(note, selectedTags)
  if (!tags.length && !note.trim()) return []
  const matchingCurated = curatedTips.filter((tip) => tags.includes(tip.tag))
  const matchingStored = storedTips.filter((tip) => tags.includes(tip.tag))
  const replacedTags = new Set(
    matchingCurated.filter((tip) => tip.replacesStored).map((tip) => tip.tag),
  )
  const uniqueStored = matchingStored.filter((storedTip) =>
    (!replacedTags.has(storedTip.tag) || getTipSourceUrl(storedTip))
    && !matchingCurated.some((curatedTip) => curatedTip.title === storedTip.title),
  )
  const sourceBackedStored = uniqueStored.filter((tip) => getTipSourceUrl(tip))
  const otherStored = uniqueStored.filter((tip) => !getTipSourceUrl(tip))

  return [...sourceBackedStored, ...matchingCurated, ...otherStored].map((tip, index) => ({
    ...tip,
    id: tip.id || `${tip.tag}-${tip.title}-${index}`,
    source: tip.source || 'Tips Dreamly · langkah praktis',
  }))
}
