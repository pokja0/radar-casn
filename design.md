# Desain Radar CASN — "Pagi Cerah"

Pelamar CPNS datang dengan cemas: kuota terbatas, persaingan ketat, tenggat dekat. Desain Radar CASN harus terasa seperti pagi yang cerah: lapang, hangat, dan memberi harapan, tanpa mengurangi kejujuran angka. Lencana Pitu Labs tetap dipakai di header, footer, dan ikon PWA.

## Peran warna (psikologi warna)

| Peran | Token | Nilai | Makna & pemakaian |
|---|---|---|---|
| Kertas | `paper` | `#FFFCF5` | Latar utama, putih hangat yang lapang |
| Permukaan | `surface` | `#FFFFFF` | Kartu, formulir, panel pencarian |
| Krim pagi | `cream` | `#FFF6E0` | Bidang hero, latar angka di kartu |
| Langit lembut | `surface-2` | `#EEF4FF` | Panel filter, footer, kotak catatan |
| Tinta | `ink` | `#1C2433` | Judul, angka, teks utama (navy gelap, lebih ramah dari hitam) |
| Pendamping | `muted` | `#4F596B` | Teks pendamping (≥ 6:1 di semua latar terang) |
| Biru langit | `brand-strong` | `#1F5BE0` | **Aksi utama** (tombol, tautan). Biru = rasa percaya, tenang, dan fokus belajar |
| Biru tua | `brand-deep` | `#1743B3` | Tautan, hover, garis fokus |
| Kuning matahari | `sun` | `#FFC83D` | **Sorotan & semangat**: stabilo judul, angka kursi, nilai terbaik. Kuning = optimisme |
| Hijau daun | `mint` | `#14A670` | **Peluang tinggi / berhasil / jawaban benar**. Hijau = tumbuh dan harapan |
| Koral | `coral` | `#F2674F` | **Waspada / jawaban salah**. Hangat, tidak semenakutkan merah alarm |
| Lavender | `lilac` | `#8B6CF0` | Kategori data pendamping saja (tanpa gradien) |

Aturan:

- Satu aksi utama per bagian, selalu biru dengan teks putih (5,8:1).
- Kuning untuk menyorot, bukan untuk teks. Teks di atas bidang kuning memakai `ink` atau `sun-ink`.
- Status selalu punya label teks + ikon, warna hanya penguat (`ZoneBadge`).
- Jangan memakai merah murni; peringatan memakai koral (`brick*` di kode = koral).

## Siap untuk fitur Try Out

Token status sudah tersedia di `@theme` agar halaman try out nanti konsisten:

| Status soal | Token | Pemakaian |
|---|---|---|
| Benar | `benar` (= mint) | Jawaban benar, skor lolos ambang batas |
| Salah | `salah` (= coral) | Jawaban salah, skor di bawah ambang |
| Ragu-ragu | `ragu` (= sun-strong) | Soal ditandai untuk dicek lagi |
| Aktif / dipilih | `brand-strong` | Opsi jawaban terpilih, nomor soal aktif |

Gunakan `-soft` untuk latar dan `-ink` untuk teks di atasnya (mis. `bg-mint-soft text-mint-ink`). Progres dan timer memakai bar `rounded-full` seperti grafik beranda.

## Bentuk & tipografi

- Sudut membulat ramah: kartu `18px`, kontrol `12px`, tombol & chip `rounded-full`.
- Bayangan lembut `shadow-soft` untuk kartu, `shadow-lift` (bias biru) saat disorot.
- Judul: Noto Sans 900. Kata kunci judul diberi **stabilo kuning** (`.stabilo`), bukan italic.
- Isi, kontrol, label: Plus Jakarta Sans. Angka pembanding memakai `tabular-nums`.
- Body minimal 14 px; label kecil 12 px.

## Gerak (GSAP)

Semua action ada di `src/lib/motion.ts` dan hanya berjalan bila `prefers-reduced-motion: no-preference`. Tanpa JS, konten tampil utuh.

| Action | Dipakai untuk |
|---|---|
| `motionHero` | Pembuka beranda: judul naik bergantian, stabilo tergores, panel cari memantul, bentuk dekoratif muncul lalu melayang pelan |
| `motionCount` | Angka ringkasan menghitung naik saat terlihat (teks akhir dari server) |
| `motionStagger` / `motionReveal` | Daftar & panel muncul bergiliran saat di-scroll |
| `motionGrow` | Batang grafik tumbuh dari kiri |
| `motionLift` | Kartu terangkat sedikit saat disorot (perangkat ber-hover) |
| `motionPress` | Tombol mengecil sesaat saat ditekan |
| `motionWave` | Ikon judul bagian bergoyang sekali |

Durasi 0,4–0,8 dtk, `power3.out` untuk masuk, `back.out` hanya untuk elemen yang "menyapa" (panel cari, bentuk hero). Hanya animasikan `transform` dan `opacity`.

Token ada di `src/lib/identitas.css` (`--cerah-*`) dan dipetakan lewat `@theme` di `src/app.css`. Alias `--pitu-*` dipertahankan untuk landing arsip statis.
