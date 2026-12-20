alter table public.tips add column if not exists source_url text;

update public.tips
set title = 'Atur batas berhenti belajar',
    body = 'Tentukan jam berhenti belajar, lalu sisakan waktu sebelum tidur untuk kegiatan tenang. Catat langkah berikutnya agar tugas dapat dilanjutkan besok.',
    source = 'NHLBI — Healthy Sleep Habits',
    source_url = 'https://www.nhlbi.nih.gov/health/sleep-deprivation/healthy-sleep-habits'
where tag = 'Tugas/Laprak' and title = 'Cicil tugas dari siang' and source = 'Dikurasi admin';

update public.tips
set title = 'Beri jeda dari layar setelah bermain',
    body = 'Tentukan waktu berhenti bermain dan matikan perangkat setidaknya 30 menit sebelum tidur. Isi jeda dengan kegiatan tenang.',
    source = 'CDC — About Sleep',
    source_url = 'https://www.cdc.gov/sleep/about/index.html'
where tag = 'Game' and title = 'Tetapkan jam berhenti' and source = 'Dikurasi admin';

update public.tips
set title = 'Jadwalkan waktu berhenti scroll',
    body = 'Pasang pengingat, lalu matikan perangkat setidaknya 30 menit sebelum waktu tidur. Aktifkan mode senyap agar notifikasi tidak mengajakmu membuka layar lagi.',
    source = 'CDC — About Sleep',
    source_url = 'https://www.cdc.gov/sleep/about/index.html'
where tag = 'Sosial Media' and title = 'Jauhkan layar sebelum tidur' and source = 'Dikurasi admin';

update public.tips
set title = 'Sediakan waktu tenang sebelum tidur',
    body = 'Sisihkan waktu sebelum tidur untuk aktivitas tenang. Coba teknik relaksasi yang terasa nyaman dan tidak memaksa diri untuk langsung terlelap.',
    source = 'NHLBI — Healthy Sleep Habits',
    source_url = 'https://www.nhlbi.nih.gov/health/sleep-deprivation/healthy-sleep-habits'
where tag = 'Overthinking' and title = 'Tulis pikiranmu' and source = 'Dikurasi admin';

update public.tips
set title = 'Jaga jadwal dan durasi tidur',
    body = 'Usahakan tidur dan bangun pada waktu yang sama setiap hari. Untuk orang dewasa usia 18–60 tahun, CDC merekomendasikan tidur setidaknya 7 jam per malam; kebutuhan dapat berbeda menurut usia.',
    source = 'CDC — About Sleep',
    source_url = 'https://www.cdc.gov/sleep/about/index.html'
where tag = 'Lainnya' and title = 'Jaga jam tidur konsisten' and source = 'Dikurasi admin';
