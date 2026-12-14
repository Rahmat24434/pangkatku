// Data peraturan yang dipakai Pangkatku. Setiap angka disertai dasar hukumnya.

// Gaji pokok PNS menurut PP 5/2024 (Lampiran; rincian per tahun di Peraturan BKN 1/2024 Lampiran I).
// Format: golongan -> [[masa kerja golongan (tahun), gaji pokok], ...] pada tahun MKG saat gaji berubah.
export const GAJI = {
  'I/a': [[0, 1685700], [2, 1738800], [4, 1793500], [6, 1850000], [8, 1908300], [10, 1968400], [12, 2030400], [14, 2094300], [16, 2160300], [18, 2228300], [20, 2298500], [22, 2370900], [24, 2445500], [26, 2522600]],
  'I/b': [[3, 1840800], [5, 1898800], [7, 1958600], [9, 2020300], [11, 2083900], [13, 2149600], [15, 2217300], [17, 2287100], [19, 2359100], [21, 2433400], [23, 2510100], [25, 2589100], [27, 2670700]],
  'I/c': [[3, 1918700], [5, 1979100], [7, 2041500], [9, 2105800], [11, 2172100], [13, 2240500], [15, 2311100], [17, 2383900], [19, 2458900], [21, 2536400], [23, 2616300], [25, 2698700], [27, 2783700]],
  'I/d': [[3, 1999900], [5, 2062900], [7, 2127800], [9, 2194800], [11, 2264000], [13, 2335300], [15, 2408800], [17, 2484700], [19, 2562900], [21, 2643700], [23, 2726900], [25, 2812800], [27, 2901400]],
  'II/a': [[0, 2184000], [1, 2218400], [3, 2288200], [5, 2360300], [7, 2434600], [9, 2511300], [11, 2590400], [13, 2672000], [15, 2756200], [17, 2843000], [19, 2932500], [21, 3024900], [23, 3120100], [25, 3218400], [27, 3319800], [29, 3424300], [31, 3532200], [33, 3643400]],
  'II/b': [[3, 2385000], [5, 2460100], [7, 2537600], [9, 2617500], [11, 2700000], [13, 2785000], [15, 2872700], [17, 2963200], [19, 3056500], [21, 3152800], [23, 3252100], [25, 3354500], [27, 3460200], [29, 3569200], [31, 3681600], [33, 3797500]],
  'II/c': [[3, 2485900], [5, 2564200], [7, 2645000], [9, 2728300], [11, 2814200], [13, 2902800], [15, 2994300], [17, 3088600], [19, 3185800], [21, 3286200], [23, 3389700], [25, 3496400], [27, 3606500], [29, 3720100], [31, 3837300], [33, 3958200]],
  'II/d': [[3, 2591100], [5, 2672700], [7, 2756800], [9, 2843700], [11, 2933200], [13, 3025600], [15, 3120900], [17, 3219200], [19, 3320600], [21, 3425200], [23, 3533100], [25, 3644300], [27, 3759100], [29, 3877500], [31, 3999600], [33, 4125600]],
  'III/a': [[0, 2785700], [2, 2873500], [4, 2964000], [6, 3057300], [8, 3153600], [10, 3252900], [12, 3355400], [14, 3461100], [16, 3570100], [18, 3682500], [20, 3798500], [22, 3918100], [24, 4041500], [26, 4168800], [28, 4300100], [30, 4435500], [32, 4575200]],
  'III/b': [[0, 2903600], [2, 2995000], [4, 3089300], [6, 3186600], [8, 3287000], [10, 3390500], [12, 3497300], [14, 3607500], [16, 3721100], [18, 3838300], [20, 3959200], [22, 4083900], [24, 4212500], [26, 4345100], [28, 4482000], [30, 4623200], [32, 4768800]],
  'III/c': [[0, 3026400], [2, 3121700], [4, 3220000], [6, 3321400], [8, 3426000], [10, 3533900], [12, 3645200], [14, 3760100], [16, 3878500], [18, 4000600], [20, 4126600], [22, 4256600], [24, 4390700], [26, 4528900], [28, 4671600], [30, 4818700], [32, 4970500]],
  'III/d': [[0, 3154400], [2, 3253700], [4, 3356200], [6, 3461900], [8, 3571000], [10, 3683400], [12, 3799400], [14, 3919100], [16, 4042500], [18, 4169900], [20, 4301200], [22, 4436700], [24, 4576400], [26, 4720500], [28, 4869200], [30, 5022500], [32, 5180700]],
  'IV/a': [[0, 3287800], [2, 3391400], [4, 3498200], [6, 3608400], [8, 3722000], [10, 3839200], [12, 3960200], [14, 4084900], [16, 4213500], [18, 4346200], [20, 4483100], [22, 4624300], [24, 4770000], [26, 4920200], [28, 5075200], [30, 5235000], [32, 5399900]],
  'IV/b': [[0, 3426900], [2, 3534800], [4, 3646200], [6, 3761000], [8, 3879500], [10, 4001600], [12, 4127700], [14, 4257700], [16, 4391800], [18, 4530100], [20, 4672800], [22, 4819900], [24, 4971700], [26, 5128300], [28, 5289800], [30, 5456400], [32, 5628300]],
  'IV/c': [[0, 3571900], [2, 3684400], [4, 3800400], [6, 3920100], [8, 4043600], [10, 4170900], [12, 4302300], [14, 4437800], [16, 4577500], [18, 4721700], [20, 4870400], [22, 5023800], [24, 5182000], [26, 5345200], [28, 5513600], [30, 5687200], [32, 5866400]],
  'IV/d': [[0, 3723000], [2, 3840200], [4, 3961200], [6, 4085900], [8, 4214600], [10, 4347300], [12, 4484300], [14, 4625500], [16, 4771200], [18, 4921400], [20, 5076400], [22, 5236300], [24, 5401200], [26, 5571400], [28, 5746800], [30, 5927800], [32, 6114500]],
  'IV/e': [[0, 3880400], [2, 4002700], [4, 4128700], [6, 4258700], [8, 4392900], [10, 4531200], [12, 4673900], [14, 4821100], [16, 4973000], [18, 5129600], [20, 5291200], [22, 5457800], [24, 5629700], [26, 5807000], [28, 5989900], [30, 6178600], [32, 6373200]]
};

export const GOLONGAN = Object.keys(GAJI);

export const PANGKAT = {
  'I/a': 'Juru Muda', 'I/b': 'Juru Muda Tingkat I', 'I/c': 'Juru', 'I/d': 'Juru Tingkat I',
  'II/a': 'Pengatur Muda', 'II/b': 'Pengatur Muda Tingkat I', 'II/c': 'Pengatur', 'II/d': 'Pengatur Tingkat I',
  'III/a': 'Penata Muda', 'III/b': 'Penata Muda Tingkat I', 'III/c': 'Penata', 'III/d': 'Penata Tingkat I',
  'IV/a': 'Pembina', 'IV/b': 'Pembina Tingkat I', 'IV/c': 'Pembina Utama Muda', 'IV/d': 'Pembina Utama Madya', 'IV/e': 'Pembina Utama',
};

// Konversi predikat kinerja ke angka kredit (PermenPAN-RB 1/2023, Peraturan BKN 3/2023).
export const PREDIKAT = [
  { id: 'sb', nama: 'Sangat Baik', persen: 150 },
  { id: 'b', nama: 'Baik', persen: 100 },
  { id: 'bp', nama: 'Butuh Perbaikan', persen: 75 },
  { id: 'k', nama: 'Kurang', persen: 50 },
  { id: 'sk', nama: 'Sangat Kurang', persen: 25 },
];
export const PERSEN = Object.fromEntries(PREDIKAT.map((p) => [p.id, p.persen]));

// Jenjang jabatan fungsional: koefisien AK per tahun dan angka kredit kumulatif (Peraturan BKN 3/2023, Lampiran).
// ambang[golongan].kp = AK kumulatif dalam jenjang untuk naik ke golongan berikutnya pada jenjang yang sama.
// ambang[golongan].kj = AK kumulatif untuk naik ke jenjang berikutnya (lalu naik pangkat dengan AK yang sama).
export const JENJANG = {
  pemula: { nama: 'Pemula', kategori: 'keterampilan', koef: 3.75, gol: ['II/a'], ambang: { 'II/a': { kj: 15 } }, naik: 'terampil', bup: 58 },
  terampil: { nama: 'Terampil', kategori: 'keterampilan', koef: 5, gol: ['II/b', 'II/c', 'II/d'], ambang: { 'II/b': { kp: 20 }, 'II/c': { kp: 40 }, 'II/d': { kj: 60 } }, naik: 'mahir', bup: 58 },
  mahir: { nama: 'Mahir', kategori: 'keterampilan', koef: 12.5, gol: ['III/a', 'III/b'], ambang: { 'III/a': { kp: 50 }, 'III/b': { kj: 100 } }, naik: 'penyelia', bup: 58 },
  penyelia: { nama: 'Penyelia', kategori: 'keterampilan', koef: 25, gol: ['III/c', 'III/d'], ambang: { 'III/c': { kp: 100 } }, naik: null, bup: 58 },
  ahliPertama: { nama: 'Ahli Pertama', kategori: 'keahlian', koef: 12.5, gol: ['III/a', 'III/b'], ambang: { 'III/a': { kp: 50 }, 'III/b': { kj: 100 } }, naik: 'ahliMuda', bup: 58 },
  ahliMuda: { nama: 'Ahli Muda', kategori: 'keahlian', koef: 25, gol: ['III/c', 'III/d'], ambang: { 'III/c': { kp: 100 }, 'III/d': { kj: 200 } }, naik: 'ahliMadya', bup: 58 },
  ahliMadya: { nama: 'Ahli Madya', kategori: 'keahlian', koef: 37.5, gol: ['IV/a', 'IV/b', 'IV/c'], ambang: { 'IV/a': { kp: 150 }, 'IV/b': { kp: 300 }, 'IV/c': { kj: 450 } }, naik: 'ahliUtama', bup: 60 },
  ahliUtama: { nama: 'Ahli Utama', kategori: 'keahlian', koef: 50, gol: ['IV/d', 'IV/e'], ambang: { 'IV/d': { kp: 200 } }, naik: null, bup: 65 },
};
export const URUTAN_JENJANG = ['pemula', 'terampil', 'mahir', 'penyelia', 'ahliPertama', 'ahliMuda', 'ahliMadya', 'ahliUtama'];

// Syarat waktu kenaikan pangkat jabatan fungsional: paling singkat 2 tahun dalam pangkat terakhir (Peraturan BKN 3/2023).
export const MIN_BULAN_PANGKAT = 24;
// Tambahan AK untuk ijazah lebih tinggi: 25% dari AK kebutuhan kenaikan pangkat setingkat lebih tinggi.
export const TAMBAHAN_IJAZAH = 0.25;

// Batas usia pensiun (UU 20/2023 Pasal 55; PP 11/2017 Pasal 239 jo. PP 17/2020; jabatan yang diatur undang-undang tersendiri).
export const BUP = [
  { id: '58', usia: 58, nama: 'Pelaksana, pengawas, administrator, JF ahli pertama, ahli muda, dan keterampilan' },
  { id: '60', usia: 60, nama: 'Pimpinan tinggi (JPT), JF ahli madya, dan guru' },
  { id: '65', usia: 65, nama: 'JF ahli utama dan dosen' },
  { id: '70', usia: 70, nama: 'Profesor (guru besar)' },
];

// Pensiun pokok: 2,5% x masa kerja (tahun) x gaji pokok terakhir, paling sedikit 40% dan paling banyak 75% (UU 11/1969 Pasal 11).
export const PENSIUN = { perTahun: 0.025, min: 0.4, maks: 0.75, terendah: 1748100, minMasaKerja: 10 };
