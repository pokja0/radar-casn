# 05 · Latihan

Kerjakan dengan kalkulator atau Node REPL (`node`, lalu `Math.log`,
`Math.exp`). Kunci di bagian bawah. Jangan intip dulu.

## Soal

**1. Log dan galat.** Model menebak 50.000 pelamar, aktualnya 80.000.
(a) Berapa galat persen (APE)? (b) Berapa selisihnya dalam skala log?

**2. Rentang ke sd.** Model lama memberi rentang 70% `[10.000, 40.000]`.
Berapa `σ` di skala log?

**3. tau.** Pendaftaran buka 27 Nov 00.00, tutup 21 Des 23.59 (±25 hari).
Rilis pada 14 Des 00.00. Berapa `tau` dan `log tau`?

**4. Proyeksi dari kurva.** Pada `tau = 0,5` sebuah instansi punya 20.000
pelamar, `k = 1,2`. Kalau mengikuti kurva, berapa pelamar saat tutup?

**5. Bobot data.** Prior `log N ~ Normal(10, 0,5²)`. Pengamatan `y = 11`
dengan `sd 0,25`. Hitung (a) presisi prior, (b) presisi data, (c) bobot data,
(d) `μ_post` dan `N` di skala asli.

**6. Efek waktu.** Pakai `SD_OBS = 0,06`, `sd(k) = 0,09`,
`SD_KURVA_INSTANSI = 0,35`. Hitung `sd` pengamatan pada `tau = 0,2` dan
`tau = 0,9`. Apa artinya?

**7. Zona.** Instansi dengan kuota 1.000 diestimasi 35.000 pelamar,
interval 80% `[24.000, 51.000]`. Zona base apa? Apakah zona bisa berubah
di batas interval?

**8. Turun ke formasi.** Prior instansi `μ0 = 10,0`, posterior `μ_post = 10,5`.
Sebuah formasi prior 200 peserta SKD. Dengan `r = 0,65`, berapa estimasi
pelamar formasi?

**9. Backtest.** Galat lima instansi: 3%, 8%, 4%, 60%, 6%. Hitung MdAPE dan
rata-rata APE. Mana yang lebih mewakili, dan kenapa?

**10. Konsep.** Jelaskan dalam dua kalimat kenapa `k` tidak diestimasi
terpisah untuk tiap instansi.

**11. Talenta.** Jabatan X: ambang efektif di Kota A = 430, di Kab. B = 320
(ada 2 kursi kosong). Pelamar dengan SKD 400 gagal di Kota A. Apakah ia
talenta tersaring tempat kuat, lemah, atau bukan?

**12. Logit.** Koefisien `log(jmlJurusan)` di model keterisian = 0,35.
Apa artinya bila jumlah jurusan dilipatduakan?

---

## Kunci

**1.** (a) `|50.000/80.000 − 1| = 37,5%`. (b) `ln 80.000 − ln 50.000 = ln 1,6 = 0,47`.

**2.** `ln(40.000/10.000) / (2 × 1,0364) = 1,386 / 2,073 = 0,669`.

**3.** 17 hari dari ±25 hari, `tau ≈ 17 / 25 = 0,68`, `log tau ≈ −0,386`.

**4.** `N = C / tau^k = 20.000 / 0,5^1,2 = 20.000 / 0,435 = 45.948`.

**5.** (a) `1/0,25 = 4`. (b) `1/0,0625 = 16`. (c) `16/20 = 80%`.
(d) `μ_post = (10×4 + 11×16)/20 = 10,8`, `N = e^10,8 ≈ 49.020`.

**6.** `tau = 0,2`: `log tau = −1,609`;
ragam `= 0,0036 + 2,59 × 0,0081 + (0,35 × 1,609)² = 0,0036 + 0,021 + 0,317 = 0,342`, sd ≈ 0,58.
`tau = 0,9`: `log tau = −0,105`;
ragam `= 0,0036 + 0,011 × 0,0081 + (0,0369)² ≈ 0,0051`, sd ≈ 0,07.
Di awal pendaftaran, satu rilis masih sangat tidak pasti (±58%);
menjelang tutup, hampir pasti (±7%). Prior lebih berpengaruh di awal.

**7.** Rasio base 35 → **sedang**. Batas bawah 24 (sedang), batas atas 51
(**ketat**). Zona bisa berubah; inilah kenapa rentang ditampilkan sebagai
skenario.

**8.** `δ = 0,5`, `e^0,5 = 1,649`. `200 / 0,65 × 1,649 = 507` pelamar.

**9.** Urut: 3, 4, 6, 8, 60 → MdAPE **6%**. Rata-rata **16,2%**.
MdAPE lebih mewakili instansi "biasa"; rata-rata ditarik satu instansi aneh.
Tetap laporkan kasus 60% sebagai catatan, jangan disembunyikan.

**10.** Tiap instansi hanya punya sedikit titik rilis, sehingga `k` per
instansi akan sangat liar dan bisa menghasilkan proyeksi tak masuk akal.
Meminjam `k` nasional (dengan ruang deviasi lewat `SD_KURVA_INSTANSI`)
menukar sedikit bias dengan pengurangan ragam yang besar.

**11.** **Kuat**, dengan catatan ia lolos NAB. Kab. B punya kursi kosong,
sehingga ambang efektifnya sebenarnya NAB (bukan 320), dan SKD 400
jauh di atasnya.

**12.** Dilipatduakan berarti `log` bertambah `ln 2 = 0,693`.
Odds terisi dikali `e^(0,35 × 0,693) = e^0,243 = 1,27`, naik 27%,
faktor lain tetap. Ini asosiasi, belum tentu sebab.
