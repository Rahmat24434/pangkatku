# Pangkatku

https://rahmat24434.github.io/pangkatku/

Kalkulator karier PNS: angka kredit jabatan fungsional dan perkiraan kenaikan pangkat serta jenjang, konversi predikat kinerja ke angka kredit, kenaikan gaji berkala, tabel gaji PNS (PP 5/2024), batas usia dan perkiraan pensiun, arti NIP, dan contoh SKP.

Situs statis untuk GitHub Pages, tanpa server dan tanpa iklan. Bukan situs resmi pemerintah. Dukung lewat [Saweria](https://saweria.co/raditsalju).

## Membangun ulang

```
python3 _src/build.py     # halaman, sitemap, manifest, dan service worker
python3 _src/gambar.py    # ikon dan og.png (perlu Playwright)
```

- `assets/js/data.js`: tabel gaji, koefisien dan kebutuhan angka kredit, batas usia pensiun, beserta dasar hukumnya.
- `assets/js/hitung.js`: rumus angka kredit, simulasi kenaikan pangkat, KGB, pensiun, dan pembaca NIP.
- `assets/js/skp.js`: contoh SKP per jabatan dan nilai BerAKHLAK.

Lisensi huruf ada di folder `LISENSI`.
