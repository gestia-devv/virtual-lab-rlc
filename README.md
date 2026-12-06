# Virtual Lab: Simulasi Interaktif Rangkaian AC

Web edukasi fisika untuk mempelajari perilaku resistor (R), induktor (L), dan kapasitor (C) pada rangkaian arus bolak-balik (AC), baik seri maupun paralel, secara visual dan interaktif. Berjalan sepenuhnya di browser (HTML, CSS, JavaScript), tanpa server.

> Proyek ini dibuat untuk keperluan belajar dan pengajaran. Penulis: *Gestia Deviana*, *Pendidikan Fisika, Universitas Sebelas Maret*.

## Fitur

- **Modul Teori** (9 bab): arus AC, gelombang sinusoidal, nilai RMS, phasor dan bilangan kompleks, karakter R-L-C, impedansi dan admittansi, resonansi dan daya, filter, serta glosarium. Rumus ditulis dengan KaTeX.
- **Lab RLC**:
  - rangkaian **seri** dan **paralel**, dengan slider dan pemilih komponen
  - mode **Ideal** (teori) dan **Real** (komponen nyata: DCR induktor, ESR kapasitor, toleransi, ketelitian alat ukur, serta input manual nilai aktual komponen).
  - **osiloskop** dengan pasangan sinyal Total, R, L, dan C, dilengkapi legenda LaTeX dan satuan adaptif (m, µ, k, M).
  - **kurva resonansi** (garis Ideal sebagai pembanding dan pita ketidakpastian akibat toleransi)
  - **diagram fasor** disertai penjelasan arah tiap vektor
  - **skema rangkaian** beranimasi: titik muatan bergetar maju-mundur sesuai arus sesaat (animasi diperlambat dan bersifat ilustrasi)
  - **langkah perhitungan** lengkap dengan keterangan simbol
  - **tabel praktikum** (mode Real memuat nilai teori sebagai pembanding), hapus per baris dengan Urungkan, penyimpanan otomatis di browser, dan ekspor ke Excel (.xlsx) dengan rumus statistik asli.
  - **analisis ralat**: selisih terhadap teori, ralat toleransi (metode diferensial), dan pengukuran berulang
- **Kuis** bertingkat dengan pembahasan.

## Cara menjalankan

1. Unduh atau salin seluruh folder proyek.
2. Buka folder di VS Code, pasang ekstensi **Live Server**, lalu klik **Go Live**. (Membuka `index.html` langsung dengan klik dua kali juga biasanya bisa, tetapi Live Server lebih disarankan.)
3. Butuh koneksi internet, karena beberapa pustaka dimuat dari CDN.

## Struktur berkas

```
index.html          kerangka halaman
css/style.css       gaya tambahan
js/app.js           navigasi, tema, login
js/theory.js        mini-simulasi, daftar isi, glosarium
js/quiz.js          mesin kuis
js/physics.js       rumus rangkaian (ideal dan real), resonansi, perambatan ralat
js/lab-mode.js      mode Ideal/Real, panel parameter, langkah perhitungan, penjelasan fasor, analisis ralat, osiloskop
js/circuit.js       skema rangkaian dan animasi AC
js/lab.js           logika Lab (grafik, tabel, fasor, penghubung antarbagian)
js/export-xlsx.js   ekspor tabel praktikum ke Excel (.xlsx)
```

## Rumus dan metode

Impedansi komponen (mode Real memakai $Z_L = \text{DCR} + j\omega L$ dan $Z_C = \text{ESR} - \dfrac{j}{\omega C}$):

- Seri: $Z = Z_R + Z_L + Z_C$
- Paralel: $\dfrac{1}{Z} = \dfrac{1}{Z_R} + \dfrac{1}{Z_L} + \dfrac{1}{Z_C}$
- Arus puncak $I = V/|Z|$, beda fase $\varphi = \arg Z$
- Frekuensi resonansi (ideal) $f_0 = \dfrac{1}{2\pi\sqrt{LC}}$

**Ralat toleransi** memakai metode diferensial (ralat maksimum):
$\Delta Z = \left|\dfrac{\partial Z}{\partial R}\right|\Delta R + \left|\dfrac{\partial Z}{\partial L}\right|\Delta L + \left|\dfrac{\partial Z}{\partial C}\right|\Delta C$, dengan turunan parsial dihitung numerik.

**Pengukuran berulang**: rata-rata $\bar{x}$, simpangan baku sampel $s$, ralat mutlak $\Delta x = s/\sqrt{n}$, dan ralat relatif $\Delta x/\bar{x}$. Ralat ditulis dengan 2 angka berarti.

## Validasi

Hasil `physics.js` dicocokkan dengan hitungan independen (aritmetika bilangan kompleks) pada setelan berikut: R = 100 Ω, L = 100 mH, C = 10 µF, f = 50 Hz, V = 10 V (puncak), DCR = 20 Ω, ESR = 2 Ω.

| Setelan | Z (Ω) | I (A) | φ (°) |
|---|---|---|---|
| Seri, Ideal | 303,82 | 0,0329 | −70,78 |
| Seri, Real | 311,76 | 0,0321 | −66,96 |
| Paralel, Ideal | 32,91 | 0,3038 | +70,78 |
| Paralel, Real | 31,98 | 0,3127 | +38,60 |

## Batasan

- **Login hanya kosmetik.** Nama dan email disimpan di browser perangkat itu saja (localStorage), tidak dikirim ke server, dan tidak ada verifikasi.
- Data tabel, skor kuis, dan tema tersimpan di browser masing-masing, sehingga hilang jika data browser dihapus.
- Model komponen real sederhana: DCR dan ESR dianggap konstan terhadap frekuensi, tanpa kapasitansi parasit atau induktansi parasit. Nilai tipikal pada pilihan Rendah/Sedang/Tinggi adalah perkiraan umum, bukan dari datasheet tertentu.
- Variasi "ketelitian alat" bersifat acak seragam dan merupakan model sederhana.
- Animasi muatan diperlambat dan ayunannya diperbesar agar terlihat; hanya perbandingan relatifnya yang bermakna.
- Ralat toleransi memakai ralat maksimum (jumlah nilai mutlak), yaitu perkiraan batas terburuk.
- Belum diuji menyeluruh di semua browser dan perangkat.

## Referensi

- Sadiku, C. K. Alexander & M. N. O. *Fundamentals of Electric Circuits*.
- Boylestad, R. L. *Introductory Circuit Analysis*.
- Owen, E. L. "The Origins of 60-Hz as a Power Frequency." *IEEE Industry Applications Magazine*, 1997.
- Neidhöfer, G. "50-Hz Frequency [History]." *IEEE Power & Energy Magazine*.
- Edison Papers, Rutgers University. "Myth-buster: Topsy the Elephant."

## Lisensi

Lisensi MIT — bebas digunakan dan dimodifikasi untuk keperluan pembelajaran dengan mencantumkan kredit penulis.
