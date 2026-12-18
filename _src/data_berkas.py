# Data daftar periksa berkas layanan kepegawaian. Dipakai build.py untuk halaman statis dan assets/js/berkas-data.js.
# s: kunci sumber di SUMBER (build.py). k: kondisi yang membuat butir muncul; awalan "!" berarti muncul bila kondisi TIDAK dicentang;
# daftar kondisi berarti muncul bila salah satunya dicentang. dari: pihak yang menyiapkan, bila bukan PNS sendiri.
# umum: True berarti butir lazim diminta unit kepegawaian tetapi tidak disebut dalam peraturan yang dicantumkan.

KONDISI = {
    "belum-kp": "Belum pernah naik pangkat sejak diangkat menjadi PNS",
    "pindah": "Pernah pindah instansi atau daerah",
    "pmk": "Punya SK peninjauan masa kerja",
    "golongan": "Naik pangkat pindah golongan, dari II/d ke III/a atau dari III/d ke IV/a",
    "jenjang": "Naik pangkat bersamaan dengan naik jenjang jabatan",
    "iv-a": "Naik pangkat dari III/d ke IV/a",
    "belajar-pns": "Menempuh pendidikan setelah menjadi PNS",
    "biaya-sendiri": "Kuliah dengan biaya sendiri, bukan tugas belajar yang dibiayai APBN, APBD, atau beasiswa",
    "kp-pengabdian": "Memenuhi syarat kenaikan pangkat pengabdian saat pensiun",
    "menikah": "Menikah dan pasangan tercatat sebagai tanggungan",
    "anak": "Punya anak yang masih menjadi tanggungan",
    "tewas": "Tewas, yaitu meninggal dunia karena dinas",
    "hilang": "Dinyatakan hilang",
    "keluarga-sakit": "Anggota keluarga inti sakit keras",
    "istri-melahirkan": "Istri melahirkan atau menjalani operasi caesar",
    "bencana": "Mengalami kebakaran rumah atau bencana alam",
    "gugur": "Mengalami gugur kandungan",
    "sakit-lama": "Sakit lebih dari 1 tahun sehingga cuti perlu diperpanjang",
}

FORMULIR_CUTI = {"t": "Formulir permintaan dan pemberian cuti yang sudah diisi", "ket": "Bisa dibuat di Suratku.",
                 "url": "https://rahmat24434.github.io/suratku/formulir-cuti-asn/", "s": "bkn24_2017"}

LAYANAN = [
    {
        "id": "kp", "nama": "Kenaikan pangkat", "slug": "syarat-kenaikan-pangkat/",
        "varian": [
            {
                "id": "reguler", "nama": "Reguler", "judul": "Kenaikan pangkat reguler", "ringkas": "Untuk PNS yang menduduki jabatan pelaksana.",
                "syarat": [
                    {"t": "Menduduki jabatan pelaksana.", "s": "bkn2_2025"},
                    {"t": "Paling singkat 4 tahun dalam pangkat terakhir.", "s": "se16"},
                    {"t": "Penilaian kinerja paling rendah Baik dalam 2 tahun terakhir.", "s": "se16"},
                    {"t": "Naik pangkat yang pindah golongan (II ke III atau III ke IV) wajib lulus ujian dinas, kecuali dibebaskan, misalnya karena ijazah tertentu.", "s": "se16"},
                    {"t": "Boleh melampaui pangkat atasan langsung, sampai pangkat tertinggi sesuai kualifikasi pendidikan.", "s": "bkn2_2025"},
                ],
                "berkas": [
                    {"t": "SK kenaikan pangkat terakhir"},
                    {"t": "SKP 2 tahun terakhir dengan predikat paling rendah Baik", "ket": "Pastikan SKP sudah dikirim dari e-Kinerja ke SIASN."},
                    {"t": "SK CPNS dan SK PNS", "k": "belum-kp"},
                    {"t": "SK peninjauan masa kerja", "k": "pmk"},
                    {"t": "SK pindah instansi atau daerah", "k": "pindah"},
                    {"t": "Surat tanda lulus ujian dinas, atau ijazah yang membebaskan dari ujian dinas", "k": "golongan", "s": "se16"},
                ],
                "info": [
                    {"t": "BKN menjalankan kenaikan pangkat reguler otomatis tanpa usulan instansi secara bertahap. PNS yang pindah golongan lewat ujian dinas, berstatus penugasan, atau sedang tugas belajar tetap diusulkan instansi.", "s": "sedeputi2025"},
                ],
                "sumber": ["bkn2_2025", "se16", "sedeputi2025", "bkn4"],
            },
            {
                "id": "jf", "nama": "Jabatan fungsional", "judul": "Kenaikan pangkat jabatan fungsional", "ringkas": "Untuk PNS yang menduduki jabatan fungsional.",
                "syarat": [
                    {"t": "Paling singkat 2 tahun dalam pangkat terakhir.", "s": "faq"},
                    {"t": "Memenuhi angka kredit kumulatif untuk pangkat yang lebih tinggi.", "s": "faq"},
                    {"t": "Predikat kinerja paling rendah Baik dalam 2 tahun terakhir.", "s": "faq"},
                    {"t": "Bila naik pangkat bersamaan dengan naik jenjang, lulus uji kompetensi.", "s": "se16"},
                ],
                "berkas": [
                    {"t": "SK kenaikan pangkat terakhir"},
                    {"t": "SK pengangkatan dalam jabatan fungsional terakhir"},
                    {"t": "SKP 2 tahun terakhir dengan predikat paling rendah Baik", "ket": "Pastikan SKP sudah dikirim dari e-Kinerja ke SIASN."},
                    {"t": "Penetapan angka kredit (PAK) hasil konversi predikat kinerja sejak pangkat terakhir", "ket": "Pejabat fungsional yang sudah naik jenjang memakai PAK konversi.", "s": "sedeputi2025"},
                    {"t": "PAK yang dipakai pada kenaikan pangkat terakhir"},
                    {"t": "Sertifikat lulus uji kompetensi", "k": "jenjang", "s": "se16"},
                    {"t": "SK kenaikan jenjang jabatan", "k": "jenjang"},
                    {"t": "SK CPNS dan SK PNS", "k": "belum-kp"},
                    {"t": "SK peninjauan masa kerja", "k": "pmk"},
                    {"t": "SK pindah instansi atau daerah", "k": "pindah"},
                ],
                "info": [
                    {"t": "Bila belum tersedia kebutuhan jabatan untuk naik jenjang, kenaikan pangkat setingkat lebih tinggi dapat diusulkan paling banyak 1 kali, antara lain dengan syarat lulus uji kompetensi dan tersedia peta jabatan.", "s": "se16"},
                ],
                "sumber": ["faq", "se16", "sedeputi2025", "bkn3", "kotabaru"],
            },
            {
                "id": "struktural", "nama": "Struktural", "judul": "Kenaikan pangkat jabatan struktural", "ringkas": "Untuk pejabat administrator atau pengawas yang pangkatnya masih satu tingkat di bawah jenjang pangkat terendah jabatannya.",
                "syarat": [
                    {"t": "Paling singkat 1 tahun dalam pangkat terakhir.", "s": "bukusaku"},
                    {"t": "Paling singkat 1 tahun dalam jabatan struktural, dihitung sejak tanggal pelantikan.", "s": "bukusaku"},
                    {"t": "SKP 2 tahun terakhir dengan predikat Baik.", "s": "bukusaku"},
                    {"t": "Untuk III/d ke IV/a: lulus ujian dinas tingkat II, punya sertifikat Diklatpim III atau Diklat Administrator, atau berijazah S2.", "s": "bukusaku"},
                ],
                "berkas": [
                    {"t": "SK kenaikan pangkat terakhir", "s": "bukusaku"},
                    {"t": "SK jabatan struktural", "s": "bukusaku"},
                    {"t": "Surat pernyataan pelantikan", "s": "bukusaku"},
                    {"t": "SKP 2 tahun terakhir dengan predikat Baik", "s": "bukusaku"},
                    {"t": "Surat tanda lulus ujian dinas tingkat II, sertifikat Diklatpim III atau Diklat Administrator, atau ijazah S2", "k": "iv-a", "s": "bukusaku"},
                ],
                "info": [],
                "sumber": ["bukusaku", "bkn4"],
            },
            {
                "id": "kppi", "nama": "Penyesuaian ijazah", "judul": "Kenaikan pangkat penyesuaian ijazah", "ringkas": "Untuk PNS yang memperoleh ijazah lebih tinggi daripada pangkatnya (KPPI).",
                "syarat": [
                    {"t": "Ijazah lebih tinggi daripada pangkat atau jabatan terakhir dan relevan dengan tugas jabatan.", "s": "kppi"},
                    {"t": "Ijazah dari perguruan tinggi negeri, atau swasta yang terakreditasi atau berizin dari menteri pendidikan.", "s": "kppi"},
                    {"t": "Paling singkat 1 tahun dalam pangkat terakhir.", "s": "kppi"},
                    {"t": "Lulus ujian kenaikan pangkat penyesuaian ijazah (UKPPI), kecuali tugas belajar yang dibiayai APBN, APBD, atau beasiswa pihak ketiga.", "s": "kppi"},
                    {"t": "Penilaian kinerja paling rendah Baik dalam 1 tahun terakhir.", "s": "kppi"},
                ],
                "berkas": [
                    {"t": "Surat izin belajar atau SK tugas belajar", "k": "belajar-pns", "s": "kppi"},
                    {"t": "Ijazah dan transkrip nilai", "s": "kppi"},
                    {"t": "Surat tanda lulus UKPPI", "k": "biaya-sendiri", "s": "kppi"},
                    {"t": "SKP 1 tahun terakhir", "s": "kppi"},
                    {"t": "SK kenaikan pangkat terakhir", "s": "kppi"},
                    {"t": "Uraian tugas yang ditandatangani pejabat paling rendah eselon II", "s": "kppi"},
                ],
                "info": [
                    {"t": "Pencantuman gelar tidak mengubah golongan, sedangkan KPPI mengubah golongan.", "s": "kppi"},
                ],
                "sumber": ["kppi", "bkn4"],
            },
        ],
    },
    {
        "id": "pensiun", "nama": "Pensiun", "slug": "syarat-pensiun-pns/",
        "varian": [
            {
                "id": "bup", "nama": "Batas usia pensiun", "judul": "Pensiun karena batas usia", "ringkas": "Untuk PNS yang mencapai batas usia pensiun.",
                "syarat": [
                    {"t": "Sekitar 15 bulan sebelum batas usia pensiun, BKN menyampaikan daftar nominatif dan data perorangan calon penerima pensiun (DPCP) kepada instansi.", "s": "bkn2_2018"},
                    {"t": "Instansi merekonsiliasi data paling lama 3 bulan, lalu mengusulkan pensiun paling lama 1 bulan setelahnya.", "s": "bkn2_2018"},
                ],
                "berkas": [
                    {"t": "DPCP yang sudah ditandatangani", "ket": "Data di DPCP dicocokkan dengan dokumen pendukung bila ada yang berbeda.", "s": "bkn2_2018"},
                    {"t": "SK pengangkatan pertama sebagai CPNS", "s": "bkn2_2018"},
                    {"t": "SK kenaikan pangkat terakhir", "s": "bkn2_2018"},
                    {"t": "SK peninjauan masa kerja", "k": "pmk", "s": "bkn2_2018"},
                    {"t": "Akta atau buku nikah", "k": "menikah", "s": "bkn2_2018"},
                    {"t": "Akta kelahiran anak yang masih menjadi tanggungan", "k": "anak", "s": "bkn2_2018"},
                    {"t": "Surat pernyataan tidak sedang menjalani proses pidana dan tidak pernah dipidana penjara", "s": "bkn2_2018"},
                    {"t": "Penilaian kinerja 1 tahun terakhir", "k": "kp-pengabdian", "s": "bkn2_2018"},
                    {"t": "Surat pernyataan tidak pernah dijatuhi hukuman disiplin sedang atau berat dalam 1 tahun terakhir", "k": "kp-pengabdian", "s": "bkn2_2018"},
                    {"t": "Pas foto terbaru", "umum": True},
                    {"t": "Kartu keluarga", "umum": True},
                ],
                "info": [
                    {"t": "BKN sudah menjalankan penetapan pensiun otomatis untuk sebagian PNS, jadi data di SIASN perlu dimutakhirkan jauh hari.", "s": "lkjbkn2025"},
                ],
                "sumber": ["bkn2_2018", "lkjbkn2025"],
            },
            {
                "id": "janda-duda", "nama": "Janda atau duda", "judul": "Pensiun janda atau duda", "ringkas": "Untuk suami atau istri PNS yang meninggal dunia atau dinyatakan hilang.",
                "syarat": [
                    {"t": "Instansi merekonsiliasi data paling lama 15 hari kerja, lalu mengusulkan paling lama 15 hari kerja setelahnya.", "s": "bkn2_2018"},
                ],
                "berkas": [
                    {"t": "DPCP almarhum atau almarhumah yang sudah ditandatangani", "s": "bkn2_2018"},
                    {"t": "Surat keterangan kematian dari lurah, kepala desa, atau camat", "k": "!hilang", "s": "bkn2_2018"},
                    {"t": "Keputusan penetapan tewas dari pejabat pembina kepegawaian", "k": "tewas", "s": "bkn2_2018"},
                    {"t": "Surat pernyataan hilang dari pejabat pembina kepegawaian, berdasarkan berita acara", "k": "hilang", "s": "bkn2_2018"},
                    {"t": "Akta atau buku nikah", "s": "bkn2_2018"},
                    {"t": "Akta kelahiran anak yang masih menjadi tanggungan", "k": "anak", "s": "bkn2_2018"},
                    {"t": "SK kenaikan pangkat terakhir almarhum atau almarhumah", "s": "bkn2_2018"},
                ],
                "info": [],
                "sumber": ["bkn2_2018"],
            },
            {
                "id": "aps", "nama": "Atas permintaan sendiri", "judul": "Pensiun atas permintaan sendiri", "ringkas": "Untuk PNS yang berhenti atas permintaan sendiri dengan hak pensiun.",
                "syarat": [
                    {"t": "Instansi merekonsiliasi data paling lama 15 hari kerja, lalu mengusulkan paling lama 15 hari kerja setelahnya.", "s": "bkn2_2018"},
                ],
                "berkas": [
                    {"t": "Surat permohonan berhenti atas permintaan sendiri", "s": "bkn2_2018"},
                    {"t": "DPCP yang sudah ditandatangani", "s": "bkn2_2018"},
                    {"t": "Surat pernyataan tidak sedang menjalani proses pidana dan tidak pernah dipidana penjara", "s": "bkn2_2018"},
                    {"t": "SK kenaikan pangkat terakhir", "s": "bkn2_2018"},
                    {"t": "SK peninjauan masa kerja", "k": "pmk", "s": "bkn2_2018"},
                    {"t": "Akta atau buku nikah", "k": "menikah", "s": "bkn2_2018"},
                    {"t": "Akta kelahiran anak yang masih menjadi tanggungan", "k": "anak", "s": "bkn2_2018"},
                ],
                "info": [],
                "sumber": ["bkn2_2018"],
            },
        ],
    },
    {
        "id": "mutasi", "nama": "Mutasi", "slug": "syarat-mutasi-pns/",
        "varian": [
            {
                "id": "antar-instansi", "nama": "Pindah instansi", "judul": "Mutasi pindah instansi", "ringkas": "Untuk PNS yang pindah antar-kabupaten/kota, antarprovinsi, atau antara instansi daerah dan pusat.",
                "syarat": [
                    {"t": "Berstatus PNS.", "s": "bkn5_2019"},
                    {"t": "Penilaian prestasi kerja bernilai baik dalam 2 tahun terakhir.", "s": "bkn5_2019"},
                    {"t": "Tidak sedang menjalani proses atau hukuman disiplin, proses peradilan, tugas belajar, atau ikatan dinas.", "s": "bkn5_2019"},
                    {"t": "Mutasi dilakukan paling singkat 2 tahun dan paling lama 5 tahun sekali.", "s": "bkn5_2019"},
                ],
                "berkas": [
                    {"t": "Surat permohonan mutasi dari PNS yang bersangkutan", "s": "bkn5_2019"},
                    {"t": "Salinan sah SK pangkat dan/atau jabatan terakhir", "s": "bkn5_2019"},
                    {"t": "Salinan sah penilaian prestasi kerja 2 tahun terakhir yang bernilai baik", "s": "bkn5_2019"},
                    {"t": "Surat pernyataan tidak sedang menjalani tugas belajar atau ikatan dinas", "s": "bkn5_2019"},
                    {"t": "Surat usul mutasi dari pejabat pembina kepegawaian instansi penerima", "dari": "Instansi penerima", "s": "bkn5_2019"},
                    {"t": "Analisis jabatan dan analisis beban kerja", "dari": "Instansi penerima", "s": "bkn5_2019"},
                    {"t": "Surat persetujuan mutasi dari pejabat pembina kepegawaian instansi asal", "dari": "Instansi asal", "s": "bkn5_2019"},
                    {"t": "Surat pernyataan tidak sedang menjalani proses atau hukuman disiplin dan proses peradilan, ditandatangani paling rendah pejabat pimpinan tinggi pratama", "dari": "Instansi asal", "s": "bkn5_2019"},
                    {"t": "Surat keterangan bebas temuan dari Inspektorat instansi asal", "dari": "Instansi asal", "s": "bkn5_2019"},
                ],
                "info": [
                    {"t": "Mutasi antar-kabupaten/kota dalam satu provinsi ditetapkan gubernur, antarprovinsi ditetapkan Menteri Dalam Negeri, dan antara instansi daerah dan pusat ditetapkan Kepala BKN, masing-masing setelah ada pertimbangan teknis BKN.", "s": "bkn5_2019"},
                ],
                "sumber": ["bkn5_2019"],
            },
        ],
    },
    {
        "id": "cuti", "nama": "Cuti", "slug": "syarat-cuti-pns/",
        "varian": [
            {
                "id": "tahunan", "nama": "Tahunan", "judul": "Cuti tahunan", "ringkas": "Cuti tahunan 12 hari kerja.",
                "syarat": [
                    {"t": "Telah bekerja paling kurang 1 tahun secara terus-menerus.", "s": "pp11"},
                    {"t": "Sisa cuti tahunan dapat dipakai tahun berikutnya paling lama 18 hari kerja, atau 24 hari kerja bila tidak diambil 2 tahun berturut-turut, termasuk cuti tahun berjalan.", "s": "bkn24_2017"},
                ],
                "berkas": [FORMULIR_CUTI],
                "info": [], "sumber": ["bkn24_2017", "pp11"],
            },
            {
                "id": "besar", "nama": "Besar", "judul": "Cuti besar", "ringkas": "Cuti besar paling lama 3 bulan.",
                "syarat": [
                    {"t": "Telah bekerja paling singkat 5 tahun secara terus-menerus.", "s": "bkn24_2017"},
                    {"t": "Tidak berhak atas cuti tahunan pada tahun yang sama dengan cuti besar.", "s": "bkn24_2017"},
                ],
                "berkas": [FORMULIR_CUTI],
                "info": [], "sumber": ["bkn24_2017"],
            },
            {
                "id": "sakit", "nama": "Sakit", "judul": "Cuti sakit", "ringkas": "Cuti sakit paling lama 1 tahun dan bisa ditambah paling lama 6 bulan.",
                "syarat": [
                    {"t": "Setiap PNS yang sakit, termasuk sakit 1 hari, berhak atas cuti sakit.", "s": "pp17"},
                    {"t": "Cuti sakit diberikan paling lama 1 tahun dan dapat ditambah paling lama 6 bulan berdasarkan surat keterangan tim penguji kesehatan.", "s": "pp17"},
                ],
                "berkas": [
                    FORMULIR_CUTI,
                    {"t": "Surat keterangan dokter", "ket": "Memuat perlunya cuti, lamanya cuti, dan keterangan lain yang diperlukan.", "k": "!gugur", "s": "pp17"},
                    {"t": "Surat keterangan dokter atau bidan", "ket": "Cuti sakit karena gugur kandungan paling lama satu setengah bulan.", "k": "gugur", "s": "pp11"},
                    {"t": "Surat keterangan tim penguji kesehatan", "k": "sakit-lama", "s": "pp17"},
                ],
                "info": [], "sumber": ["pp17", "pp11", "bkn24_2017", "bkn7_2021"],
            },
            {
                "id": "melahirkan", "nama": "Melahirkan", "judul": "Cuti melahirkan", "ringkas": "Cuti melahirkan paling lama 3 bulan.",
                "syarat": [
                    {"t": "Untuk kelahiran anak pertama sampai ketiga pada saat menjadi PNS.", "s": "pp11"},
                ],
                "berkas": [FORMULIR_CUTI],
                "info": [], "sumber": ["pp11", "bkn24_2017"],
            },
            {
                "id": "penting", "nama": "Alasan penting", "judul": "Cuti karena alasan penting", "ringkas": "Cuti karena alasan penting paling lama 1 bulan.",
                "syarat": [
                    {"t": "Diberikan antara lain bila ibu, bapak, suami atau istri, anak, adik, kakak, mertua, atau menantu sakit keras atau meninggal dunia, atau bila PNS melangsungkan perkawinan.", "s": "bkn24_2017"},
                ],
                "berkas": [
                    FORMULIR_CUTI,
                    {"t": "Surat keterangan rawat inap dari unit pelayanan kesehatan", "k": ["keluarga-sakit", "istri-melahirkan"], "s": "bkn24_2017"},
                    {"t": "Surat keterangan paling rendah dari ketua rukun tetangga", "k": "bencana", "s": "bkn24_2017"},
                ],
                "info": [
                    {"t": "Cuti karena alasan penting bagi PNS laki-laki yang mendampingi istri melahirkan tidak memotong cuti tahunan.", "s": "bkn24_2017"},
                ],
                "sumber": ["bkn24_2017"],
            },
            {
                "id": "cltn", "nama": "Di luar tanggungan negara", "judul": "Cuti di luar tanggungan negara", "ringkas": "Cuti di luar tanggungan negara paling lama 3 tahun dan bisa diperpanjang paling lama 1 tahun.",
                "syarat": [
                    {"t": "Telah bekerja paling singkat 5 tahun secara terus-menerus.", "s": "bkn24_2017"},
                    {"t": "Diajukan karena alasan pribadi dan mendesak.", "s": "bkn24_2017"},
                    {"t": "Diberikan setelah mendapat persetujuan Kepala BKN.", "s": "pp11"},
                ],
                "berkas": [
                    {"t": "Surat permintaan cuti di luar tanggungan negara yang memuat alasannya", "s": "bkn24_2017"},
                    FORMULIR_CUTI,
                ],
                "info": [], "sumber": ["bkn24_2017", "pp11"],
            },
        ],
    },
    {
        "id": "gelar", "nama": "Pencantuman gelar", "slug": "syarat-pencantuman-gelar/",
        "varian": [
            {
                "id": "akademik", "nama": "Gelar akademik atau vokasi", "judul": "Pencantuman gelar akademik atau vokasi", "ringkas": "Untuk ASN yang sudah memiliki ijazah dari pendidikan akademik atau vokasi.",
                "syarat": [
                    {"t": "Memiliki ijazah dari pendidikan akademik atau pendidikan vokasi.", "s": "se3_2025"},
                    {"t": "Ijazah diperoleh secara resmi dan sah. ASN bertanggung jawab secara administrasi, perdata, dan pidana atas keabsahannya.", "s": "se3_2025"},
                    {"t": "Diusulkan lewat pejabat pembina kepegawaian atau pejabat pimpinan tinggi pratama yang menangani kepegawaian kepada BKN atau Kantor Regional BKN.", "s": "se3_2025"},
                ],
                "berkas": [
                    {"t": "Ijazah", "s": "se3_2025"},
                    {"t": "Transkrip nilai", "umum": True},
                    {"t": "Bukti akreditasi program studi atau perguruan tinggi", "umum": True},
                    {"t": "Data lulusan di PDDikti", "umum": True},
                    {"t": "Surat izin belajar atau SK tugas belajar", "k": "belajar-pns", "umum": True},
                ],
                "info": [
                    {"t": "PNS yang punya ijazah setingkat lebih tinggi dan memenuhi syarat kenaikan pangkat dapat mengusulkan pencantuman gelar lebih dulu, sesuai linimasa sebelum periode kenaikan pangkat.", "s": "sedeputi2025"},
                    {"t": "Pencantuman gelar tidak mengubah golongan. Untuk naik golongan karena ijazah, gunakan kenaikan pangkat penyesuaian ijazah.", "s": "kppi"},
                ],
                "sumber": ["se3_2025", "sedeputi2025", "kppi"],
            },
        ],
    },
]

CATATAN = ("Daftar ini dirangkum dari peraturan dan pedoman BKN yang dicantumkan. Unit kepegawaian instansi Anda bisa meminta berkas lain atau lebih sedikit, "
           "karena sebagian dokumen sudah tersimpan di SIASN. Ikuti daftar dari unit kepegawaian bila berbeda.")
