#!/usr/bin/env python3
"""Membangun situs statis Pangkatku (GitHub Pages: urusanku.id/pangkatku/).
Jalankan dari akar repo:  python3 _src/build.py
"""
import base64, hashlib, html, json, os, re, subprocess, datetime

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITUS = "https://urusanku.id/pangkatku/"
SAWERIA = "https://saweria.co/raditsalju"
HARI_INI = datetime.date.today().isoformat()
SAUDARA = [
    ("https://urusanku.id/bendaharaku/", "Bendaharaku", "Pajak belanja, honorarium, dan perjalanan dinas"),
    ("https://urusanku.id/suratku/", "Suratku", "Nota dinas, KAK, RAB, dan formulir cuti"),
    ("https://urusanku.id/hitungku/", "Hitungku", "Kalkulator gaji, PPh 21, dan THR"),
    ("https://urusanku.id/siapcpns/", "SiapCPNS", "Latihan soal dan simulasi CAT"),
    ("https://urusanku.id/alatku/", "Alatku", "Kompres PDF dan foto, ubah ukuran gambar"),
    ("https://urusanku.id/pasfotoku/", "PasFotoku", "Ganti latar pas foto merah atau biru"),
    ("https://urusanku.id/cvku/", "CVku", "Buat CV ATS dan surat lamaran"),
    ("https://urusanku.id/psikotesku/", "Psikotesku", "Latihan psikotes Kraepelin dan Pauli"),
    ("https://urusanku.id/tanahku/", "Tanahku", "Hitung luas tanah dan satuan daerah"),
]
SUMBER = {
    "permenpan1": ("PermenPAN-RB 1/2023 tentang Jabatan Fungsional", "https://peraturan.go.id/files/bn54-2023.pdf"),
    "bkn3": ("Peraturan BKN 3/2023 tentang Angka Kredit, Kenaikan Pangkat, dan Jenjang JF", "https://jdih.kemenkoinfra.go.id/cfind/source/files/peraturan-bkn/2023/peraturan-bkn-nomor-3-tahun-2023.pdf"),
    "panduan": ("Panduan Teknis Peraturan BKN 3/2023", "https://www.bkn.go.id/unggahan/2024/04/Buku-Panduan-Teknis-PerBKN-3-Tahun-2023.pdf"),
    "faq": ("BKN: E-booklet FAQ Kenaikan Pangkat JF (Desember 2025)", "https://www.bkn.go.id/wp-content/uploads/2025/12/E-booklet-FAQ-KP-JF.pdf"),
    "bkn4": ("Peraturan BKN 4/2025 tentang Periodisasi Kenaikan Pangkat PNS", "https://peraturan.bpk.go.id/Details/330957/peraturan-bkn-no-4-tahun-2025"),
    "pp5": ("PP 5/2024 tentang Perubahan Kesembilan Belas Peraturan Gaji PNS", "https://peraturan.bpk.go.id/Details/276755/pp-no-5-tahun-2024"),
    "bkn1": ("Peraturan BKN 1/2024, Lampiran I (gaji pokok per tahun masa kerja)", "https://jdih.bkn.go.id/common/dokumen/2024peraturanlembagapemerintahnonkementerian1-2577.pdf"),
    "uu20": ("UU 20/2023 tentang Aparatur Sipil Negara", "https://peraturan.bpk.go.id/Details/269470/uu-no-20-tahun-2023"),
    "pp17": ("PP 17/2020 tentang Perubahan PP 11/2017 Manajemen PNS", "https://peraturan.bpk.go.id/Details/134462/pp-no-17-tahun-2020"),
    "uu11": ("UU 11/1969 tentang Pensiun Pegawai", "https://jdih.kemenkeu.go.id/fulltext/1969/11TAHUN~1969UU.htm"),
    "pp8": ("PP 8/2024 tentang Penetapan Pensiun Pokok Pensiunan PNS", "https://peraturan.bpk.go.id/Details/276760/pp-no-8-tahun-2024"),
    "permenpan6": ("PermenPAN-RB 6/2022 tentang Pengelolaan Kinerja Pegawai ASN", "https://www.peraturan.go.id/files/bn155-2022.pdf"),
    "skpbkn": ("BKN: Panduan Penyusunan SKP", "https://bkd.kalteng.go.id/wp-content/uploads/2023/10/Pengelolaan-Kinerja-ASN-Panduan-Penyusunan-SKP.pdf"),
    "pp94": ("PP 94/2021 tentang Disiplin PNS", "https://peraturan.bpk.go.id/Details/177031/pp-no-94-tahun-2021"),
    "pp11": ("PP 11/2017 tentang Manajemen PNS", "https://jdih.kemenkeu.go.id/FullText/2017/11TAHUN2017PP.pdf"),
    "permenpan38": ("PermenPAN-RB 38/2017 tentang Standar Kompetensi Jabatan ASN", "https://peraturan.bpk.go.id/Details/132633/permen-pan-rb-no-38-tahun-2017"),
    "uu25_2009": ("UU 25/2009 tentang Pelayanan Publik", "https://peraturan.bpk.go.id/Details/38748/uu-no-25-tahun-2009"),
    "uu25_2004": ("UU 25/2004 tentang Sistem Perencanaan Pembangunan Nasional", "https://peraturan.bpk.go.id/Details/40694/uu-no-25-tahun-2004"),
    "uu43": ("UU 43/2009 tentang Kearsipan", "https://peraturan.go.id/files/uu43-2009.pdf"),
    "sebkn10": ("SE Kepala BKN 10/2024 tentang Pedoman Ujian Dinas dan UPKP dengan Metode CAT BKN", "https://cat.bkn.go.id/assets/doc/se_no_10_tahun_2024.pdf"),
    "bkn2_2026": ("Peraturan BKN 2/2026 tentang Layanan e-Kinerja BKN", "https://jdih.bkn.go.id/common/dokumen/2026peraturanlembagapemerintahnonkementerian2-2642.pdf"),
    "panduanekin": ("Bappenas: Panduan Penggunaan Aplikasi e-Kinerja (2024)", "https://komens.bappenas.go.id/public/storage/files/1712304970_Panduan_Penggunaan_Aplikasi_e-Kinerja.pdf"),
    "renaksidki": ("BKD DKI Jakarta: langkah menyusun rencana aksi SKP", "https://bkddki.jakarta.go.id/minio/webbkd/filemanager/userfiles/file/1762483505_e14b072bef7db2371f85.pdf"),
    "bkn2_2025": ("Peraturan BKN 2/2025 tentang Kenaikan Pangkat Reguler PNS", "https://peraturan.go.id/files/peraturan-bkn-no-2-tahun-2025.pdf"),
    "se16": ("SE Kepala BKN 16/2023 tentang Penjelasan atas Periodisasi Kenaikan Pangkat PNS", "https://www.bkn.go.id/unggahan/2023/05/SE-16-TAHUN-2023.pdf"),
    "sedeputi2025": ("Surat Deputi BKN 10844/B-MP.01.01/SD/D/2024 tentang Layanan Kenaikan Pangkat dan Pencantuman Gelar Tahun 2025", "https://bkn.go.id/unggahan/2025/01/Surat-Edara-Deputi_Layanan-Kenaikan-Pangkat-dan-Pencantuman-Gelar-Tahun-2025-_10844_B-MP.01.01_SD_D_202.pdf"),
    "bukusaku": ("BKN: Buku Saku Kenaikan Pangkat Jabatan Struktural", "https://www.bkn.go.id/wp-content/uploads/2025/10/Buku-Saku-Kenaikan-Pangkat-Jabatan-Struktural-dan-Pangkatnya-masih-satu-tingkat-dibawah-Jenjang-Pangkat-Terendah.pdf"),
    "kppi": ("BKN: Booklet Tanya-Jawab Kenaikan Pangkat Penyesuaian Ijazah (Desember 2025)", "https://www.bkn.go.id/wp-content/uploads/2025/12/Booklet-Kenaikan-Pangkat-Penyesuaian-Ijazah-KPPI.pdf"),
    "kotabaru": ("Contoh daftar persyaratan usul kenaikan pangkat jabatan fungsional, BKPSDM Kabupaten Kotabaru", "https://bkpsdm.kotabarukab.go.id/web/ceklist/mp_2025-05-22_06-05-1607-PERSYARATAN%20USUL%20KENAIKAN%20PANGKAT%20JABATAN%20FUNGSIONAL%20TERTENTU.pdf"),
    "bkn2_2018": ("Peraturan BKN 2/2018 tentang Pedoman Pertimbangan Teknis Pensiun PNS dan Pensiun Janda/Duda PNS", "https://peraturan.go.id/files/bn387-2018.pdf"),
    "lkjbkn2025": ("BKN: Laporan Kinerja Tahun 2025", "https://www.bkn.go.id/storage/2026/06/Laporan-Kinerja-BKN-Tahun-2025.pdf"),
    "bkn5_2019": ("Peraturan BKN 5/2019 tentang Tata Cara Pelaksanaan Mutasi", "https://peraturan.go.id/files/BN+391-2019.pdf"),
    "bkn24_2017": ("Peraturan BKN 24/2017 tentang Tata Cara Pemberian Cuti PNS", "https://peraturan.bpk.go.id/Details/140909/peraturan-bkn-no-24-tahun-2017"),
    "bkn7_2021": ("Peraturan BKN 7/2021 tentang Perubahan atas Peraturan BKN 24/2017", "https://peraturan.go.id/files/bn842-2021.pdf"),
    "se3_2025": ("SE Kepala BKN 3/2025 tentang Penjelasan terkait Layanan Pencantuman Gelar ASN", "https://manokwari.bkn.go.id/uploads/documents/01JZ9JGHMRJD7ZM400QV0DY14Q.pdf"),
    "permenpan89": ("PermenPAN-RB 89/2021 tentang Penjenjangan Kinerja Instansi Pemerintah", "https://peraturan.go.id/files/bn1570-2021.pdf"),
    "ikubkn": ("BKN: Pedoman IKU dan Cascading", "https://www.bkn.go.id/wp-content/uploads/2022/09/Pedoman-IKU-dan-Cascading.pdf"),
    "se3_2023": ("Setkab: SE Menteri PANRB 3/2023 tentang Tata Cara Penetapan Predikat Kinerja Pegawai ASN", "https://setkab.go.id/ketentuan-menteri-panrb-terbaru-terkait-tata-cara-penetapan-predikat-kinerja-pegawai-asn/"),
    "sema3_2026": ("SE Sekretaris Mahkamah Agung 3/2026, contoh penerapan pola distribusi predikat", "https://www.mahkamahagung.go.id/media/14519"),
    "modulbkn": ("BKN: Modul Evaluasi Kinerja Pegawai sesuai PermenPAN-RB 6/2022", "https://www.bkn.go.id/wp-content/uploads/2022/09/MODUL-EVALUASI-KINERJA-PEGAWAI-SESUAI-PERMENPAN-RB-NOMOR-6-TAHUN-2022.pdf"),
}


def baca(p, mode="r"):
    with open(os.path.join(AKAR, p), mode) as f:
        return f.read()


def tulis(p, isi):
    full = os.path.join(AKAR, p)
    os.makedirs(os.path.dirname(full) or AKAR, exist_ok=True)
    with open(full, "wb" if isinstance(isi, bytes) else "w", encoding=None if isinstance(isi, bytes) else "utf-8") as f:
        f.write(isi)


def sidik(b):
    return hashlib.sha1(b if isinstance(b, bytes) else b.encode()).hexdigest()[:10]


import data_berkas as DB


def _id_butir(t):
    return hashlib.sha1(t.encode()).hexdigest()[:8]


for _l in DB.LAYANAN:
    for _v in _l["varian"]:
        for _b in _v["syarat"] + _v["berkas"]:
            _b["id"] = _id_butir(_l["id"] + _v["id"] + _b["t"])
tulis("assets/js/berkas-data.js", "// Dibuat oleh _src/build.py dari _src/data_berkas.py. Jangan diubah langsung.\n"
      f"export const LAYANAN = {json.dumps(DB.LAYANAN, ensure_ascii=False)};\n"
      f"export const KONDISI = {json.dumps(DB.KONDISI, ensure_ascii=False)};\n"
      f"export const SUMBER_BERKAS = {json.dumps({k: v[0] for k, v in SUMBER.items()}, ensure_ascii=False)};\n")

URUT = ["angka", "data", "hitung", "skp", "soal", "uji", "kinerja", "berkas-data", "berkas", "pohon", "kalender", "predikat", "app"]
V = {}
for n in URUT:
    p = f"assets/js/{n}.js"
    s = re.sub(r"from '\./([\w-]+)\.js(\?v=[0-9a-f]+)?'", lambda m: f"from './{m.group(1)}.js?v={V[m.group(1)]}'", baca(p))
    tulis(p, s)
    V[n] = sidik(s)
V["css"] = sidik(baca("assets/css/style.css"))
VERSI = sidik(json.dumps(V, sort_keys=True))

# tabel gaji dibaca langsung dari data.js agar satu sumber
_m = re.search(r"export const GAJI = \{(.*?)\n\};", baca("assets/js/data.js"), re.S)
GAJI = json.loads("{" + _m.group(1).replace("'", '"') + "}")
GOL = list(GAJI.keys())
PANGKAT = {'I/a': 'Juru Muda', 'I/b': 'Juru Muda Tingkat I', 'I/c': 'Juru', 'I/d': 'Juru Tingkat I', 'II/a': 'Pengatur Muda', 'II/b': 'Pengatur Muda Tingkat I',
           'II/c': 'Pengatur', 'II/d': 'Pengatur Tingkat I', 'III/a': 'Penata Muda', 'III/b': 'Penata Muda Tingkat I', 'III/c': 'Penata', 'III/d': 'Penata Tingkat I',
           'IV/a': 'Pembina', 'IV/b': 'Pembina Tingkat I', 'IV/c': 'Pembina Utama Muda', 'IV/d': 'Pembina Utama Madya', 'IV/e': 'Pembina Utama'}


# contoh SKP dibaca dari skp.js agar satu sumber dengan alatnya (butuh node)
_skp = "data:text/javascript;base64," + base64.b64encode(baca("assets/js/skp.js").encode()).decode()
JABATAN = json.loads(subprocess.run(["node", "--input-type=module", "-e", f"import {{ JABATAN }} from '{_skp}'; console.log(JSON.stringify(JABATAN))"],
                                    capture_output=True, text=True, check=True).stdout)


def rp(n):
    return "Rp" + f"{n:,}".replace(",", ".")


LOGO = ('<svg viewBox="0 0 36 36" aria-hidden="true"><rect x="3" y="3" width="30" height="30" rx="5" fill="#17305C"/>'
        '<path d="M9 25h18M9 19.5h18M9 14h18" stroke="#D8B25A" stroke-width="3.2" stroke-linecap="round"/><path d="M18 6.5 22 10.5h-8z" fill="#D8B25A"/></svg>')
NAV = [("", "Angka kredit"), ("kenaikan-gaji-berkala/", "Gaji berkala"), ("pensiun-pns/", "Pensiun"), ("contoh-skp/", "SKP"), ("rencana-aksi-e-kinerja/", "e-Kinerja"), ("berkas-kepegawaian/", "Syarat berkas"), ("latihan-uji-kompetensi/", "Latihan soal")]
BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]


def opsi_bulan(pilih=1):
    return "".join(f'<option value="{i + 1}"{" selected" if i + 1 == pilih else ""}>{b}</option>' for i, b in enumerate(BULAN))


def opsi_jenjang():
    k = [("ahliPertama", "Ahli Pertama"), ("ahliMuda", "Ahli Muda"), ("ahliMadya", "Ahli Madya"), ("ahliUtama", "Ahli Utama")]
    t = [("pemula", "Pemula"), ("terampil", "Terampil"), ("mahir", "Mahir"), ("penyelia", "Penyelia")]
    return ('<optgroup label="Keahlian">' + "".join(f'<option value="{i}">{n}</option>' for i, n in k) + "</optgroup>"
            '<optgroup label="Keterampilan">' + "".join(f'<option value="{i}">{n}</option>' for i, n in t) + "</optgroup>")


def opsi_predikat(pilih="b"):
    p = [("sb", "Sangat Baik (150%)"), ("b", "Baik (100%)"), ("bp", "Butuh Perbaikan (75%)"), ("k", "Kurang (50%)"), ("sk", "Sangat Kurang (25%)")]
    return "".join(f'<option value="{i}"{" selected" if i == pilih else ""}>{n}</option>' for i, n in p)


def opsi_gol(pilih="III/a"):
    return "".join(f'<option value="{g}"{" selected" if g == pilih else ""}>{g} {PANGKAT[g]}</option>' for g in GOL)


def bulan_tahun(id_, label, bantu="", bulan=1, tahun=""):
    b = f'<p class="bantu" id="{id_}-b">{bantu}</p>' if bantu else ""
    return f"""<fieldset class="medan bt"><legend>{label}</legend><div class="pasang">
<select id="{id_}-bln" aria-label="Bulan">{opsi_bulan(bulan)}</select>
<input id="{id_}-thn" type="number" inputmode="numeric" min="1960" max="2100" placeholder="Tahun" aria-label="Tahun" value="{tahun}"{f' aria-describedby="{id_}-b"' if bantu else ''}></div>{b}</fieldset>"""


def saudara_html():
    return '<div class="saudara">' + "".join(f'<a href="{u}" target="_blank" rel="noopener"><strong>{n}</strong><span>{d}</span></a>' for u, n, d in SAUDARA) + "</div>"


def faq(d):
    return '<dl class="faq">' + "".join(f"<dt>{q}</dt><dd>{a}</dd>" for q, a in d) + "</dl>"


def sumber(*kunci):
    return '<p class="sumber">Dasar hukum dan sumber: ' + "; ".join(f'<a href="{SUMBER[k][1]}" target="_blank" rel="noopener">{SUMBER[k][0]}</a>' for k in kunci) + ".</p>"


def kepala_artikel(h1, lede):
    return f'<section class="isi kepala-artikel"><h1 id="judul">{h1}</h1><p class="lede">{lede}</p></section>'


DUKUNG = f'<aside class="dukung" hidden><p>Hitungan ini membantu? Pangkatku gratis dan tanpa iklan. <a href="{SAWERIA}" target="_blank" rel="noopener">Dukung lewat Saweria</a> agar tetap diperbarui saat aturan berubah.</p></aside>'


# ---------------------------------------------------------------- halaman
def h_beranda(akar):
    alat = f"""
<section class="alat alat-karier" data-alat="karier" aria-labelledby="judul">
  <div class="alat-kepala"><h1 id="judul">Kapan saya naik pangkat?</h1>
  <p class="lede">Hitung angka kredit jabatan fungsional dan perkirakan kenaikan pangkat serta jenjang berikutnya, sesuai PermenPAN-RB 1/2023 dan Peraturan BKN 3/2023.</p></div>
  <form class="isian" autocomplete="off" onsubmit="return false">
    <div class="medan"><label for="k-jenjang">Jenjang jabatan fungsional</label><select id="k-jenjang">{opsi_jenjang()}</select></div>
    <div class="medan"><label for="k-gol">Pangkat dan golongan sekarang</label><select id="k-gol"></select></div>
    {bulan_tahun("k-tmt", "TMT pangkat sekarang", "Lihat SK kenaikan pangkat terakhir.")}
    <div class="medan"><label for="k-ak">Angka kredit kumulatif di jenjang ini</label><input id="k-ak" type="text" inputmode="decimal" placeholder="Contoh: 37,5" aria-describedby="k-ak-b"><p class="bantu" id="k-ak-b">Lihat PAK terakhir. Isi 0 bila baru diangkat atau baru naik jenjang.</p></div>
    {bulan_tahun("k-per", "Angka kredit itu dihitung sampai", "Akhir periode penilaian di PAK terakhir.", 12)}
    <div class="medan"><label for="k-predikat">Perkiraan predikat kinerja ke depan</label><select id="k-predikat">{opsi_predikat()}</select></div>
    <details class="per-tahun"><summary>Atur predikat per tahun</summary><div class="predikat-tahun"></div></details>
  </form>
  <div class="hasil" aria-live="polite"></div>
  <div class="papan-wadah"><h2 class="papan-judul">Tangga pangkat</h2><ol class="papan"></ol><p class="papan-ket">Perkiraan memakai predikat yang dipilih. Kenaikan jenjang juga mensyaratkan lulus uji kompetensi dan tersedia kebutuhan jabatan.</p></div>
</section>"""
    isi = f"""
{DUKUNG}
<section><h2>Cara menghitung angka kredit</h2>
<p>Sejak PermenPAN-RB 1/2023, angka kredit tidak lagi dikumpulkan dari butir kegiatan. Angka kredit diperoleh dari <b>konversi predikat kinerja</b> pada SKP: koefisien tahunan jenjang dikalikan persentase predikat.</p>
<p class="rumus">Angka kredit = koefisien jenjang × persentase predikat × (jumlah bulan ÷ 12)</p>
<p>Contoh: Ahli Pertama (koefisien 12,5) dengan predikat Baik (100%) selama setahun mendapat 12,5. Dengan predikat Sangat Baik (150%) mendapat 18,75. Untuk penilaian triwulan, hitung sepertiganya per tiga bulan: 3,125 untuk Baik. Hitung beberapa periode sekaligus di <a href="{akar}konversi-angka-kredit/">konversi predikat ke angka kredit</a>.</p></section>
<section><h2>Syarat naik pangkat dan naik jenjang</h2>
<div class="dua-kolom"><div><h3>Kenaikan pangkat</h3><ul>
<li>Angka kredit kumulatif cukup untuk pangkat setingkat lebih tinggi.</li>
<li>Paling singkat 2 tahun dalam pangkat terakhir.</li>
<li>Predikat kinerja paling rendah Baik dalam 2 tahun terakhir.</li></ul></div>
<div><h3>Kenaikan jenjang</h3><ul>
<li>Angka kredit kumulatif cukup untuk jenjang berikutnya.</li>
<li>Lulus <a href="{akar}latihan-uji-kompetensi/">uji kompetensi</a>.</li>
<li>Tersedia kebutuhan jabatan pada jenjang tujuan.</li>
<li>Predikat kinerja paling rendah Baik dalam 1 tahun terakhir.</li></ul></div></div>
<p>Sejak 1 Oktober 2025, usul kenaikan pangkat PNS bisa diajukan setiap bulan dengan TMT tanggal 1 (Peraturan BKN 4/2025). Kebutuhan angka kredit lengkap ada di <a href="{akar}tabel-angka-kredit/">tabel angka kredit</a>, dan berkas yang perlu disiapkan ada di <a href="{akar}syarat-kenaikan-pangkat/#jf">daftar periksa kenaikan pangkat</a>.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Apakah sisa angka kredit terbawa setelah naik pangkat?", "Ya, selama masih di jenjang yang sama. Angka kredit dihitung kumulatif dalam satu jenjang, misalnya Ahli Madya butuh 150 untuk IV/b dan 300 untuk IV/c. Setelah naik jenjang, sisa angka kredit tidak dipakai lagi untuk kenaikan pangkat berikutnya."),
        ("Naik jenjang dan naik pangkat jatuh bersamaan, mana dulu?", "Kenaikan jenjang diproses lebih dulu, lalu kenaikan pangkat memakai angka kredit yang sama. Contoh: Ahli Pertama III/b dengan angka kredit 100 naik jenjang ke Ahli Muda, kemudian naik pangkat ke III/c."),
        ("Bagaimana bila saya punya ijazah lebih tinggi?", "Ijazah satu tingkat lebih tinggi yang belum pernah dinilai dapat diberi tambahan angka kredit sebesar 25% dari angka kredit kebutuhan kenaikan pangkat setingkat lebih tinggi, dengan predikat kinerja paling rendah Baik. Gelar perlu dicantumkan lebih dulu."),
        ("Hasil di sini resmi?", "Tidak. Ini perkiraan untuk perencanaan. Angka kredit resmi ditetapkan dalam PAK oleh pejabat yang berwenang, dan kenaikan pangkat ditetapkan oleh BKN atau pejabat pembina kepegawaian.")])}
{sumber("permenpan1", "bkn3", "panduan", "faq", "bkn4")}</section>"""
    return {"slug": "", "judul": "Pangkatku: Kalkulator Angka Kredit dan Kenaikan Pangkat PNS",
            "desk": "Hitung angka kredit jabatan fungsional dari predikat kinerja dan perkirakan kapan naik pangkat serta naik jenjang. Sesuai PermenPAN-RB 1/2023 dan Peraturan BKN 3/2023.",
            "jenis": "alat", "alat": alat, "isi": isi}


def h_konversi(akar):
    alat = f"""
<section class="alat alat-tunggal" data-alat="konversi" aria-labelledby="judul">
  <div class="alat-kepala"><h1 id="judul">Konversi predikat kinerja ke angka kredit</h1>
  <p class="lede">Masukkan setiap periode penilaian, misalnya per triwulan atau per tahun. Angka kredit dihitung proporsional per bulan.</p></div>
  <div class="periode-daftar" role="list"></div>
  <p class="periode-jumlah">Jumlah angka kredit dari periode di atas: <b class="jumlah-ak">0</b></p>
  <div class="tombol-baris"><button type="button" class="tombol tambah-periode">Tambah periode</button><button type="button" class="tombol tombol-teks isi-tahunan">Isi 4 triwulan tahun ini</button></div>
  <div class="medan sempit"><label for="kv-awal">Angka kredit sebelumnya di jenjang ini</label><input id="kv-awal" type="text" inputmode="decimal" value="0"></div>
  <div class="hasil-konversi" aria-live="polite"></div>
</section>"""
    isi = f"""
{DUKUNG}
<section><h2>Koefisien dan persentase predikat</h2>
<div class="dua-kolom"><div class="tabel-wadah"><table><thead><tr><th>Jenjang</th><th class="angka">Koefisien per tahun</th></tr></thead><tbody>
<tr><td>Ahli Utama</td><td class="angka">50</td></tr><tr><td>Ahli Madya</td><td class="angka">37,5</td></tr><tr><td>Ahli Muda</td><td class="angka">25</td></tr><tr><td>Ahli Pertama</td><td class="angka">12,5</td></tr>
<tr><td>Penyelia</td><td class="angka">25</td></tr><tr><td>Mahir</td><td class="angka">12,5</td></tr><tr><td>Terampil</td><td class="angka">5</td></tr><tr><td>Pemula</td><td class="angka">3,75</td></tr></tbody></table></div>
<div class="tabel-wadah"><table><thead><tr><th>Predikat kinerja</th><th class="angka">Persentase</th></tr></thead><tbody>
<tr><td>Sangat Baik</td><td class="angka">150%</td></tr><tr><td>Baik</td><td class="angka">100%</td></tr><tr><td>Butuh Perbaikan</td><td class="angka">75%</td></tr><tr><td>Kurang</td><td class="angka">50%</td></tr><tr><td>Sangat Kurang</td><td class="angka">25%</td></tr></tbody></table></div></div>
<p>Contoh penilaian triwulan untuk Ahli Muda dengan predikat Baik: 25 × 100% × 3/12 = 6,25 angka kredit per triwulan. Bila penilaian tahunan Sangat Baik: 25 × 150% = 37,5.</p>
<p>Predikatnya sendiri ditentukan dari rating hasil kerja dan perilaku kerja. Cek kuadran dan pola distribusinya di <a href="{akar}predikat-kinerja/">kalkulator predikat kinerja</a>.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Apakah penilaian periodik bisa langsung dikonversi?", "Bisa. Konversi predikat ke angka kredit dapat dihitung proporsional, baik periodik maupun tahunan. Kekurangan angka kredit juga dapat dikonversi per triwulan, tidak harus menunggu akhir tahun."),
        ("Predikat sebelum diangkat ke jabatan fungsional dihitung?", "Menurut FAQ BKN, predikat kinerja sebelum diangkat ke jabatan fungsional dapat diperhitungkan dalam penetapan angka kredit setelah pegawai menduduki jabatan fungsional."),
        ("Berapa batas angka kredit dari predikat?", "Persentase tertinggi adalah 150% dari koefisien, yaitu untuk predikat Sangat Baik.")])}
{sumber("permenpan1", "bkn3", "panduan", "faq")}</section>"""
    return {"slug": "konversi-angka-kredit/", "judul": "Konversi Predikat Kinerja ke Angka Kredit per Triwulan dan Tahunan | Pangkatku",
            "desk": "Hitung angka kredit dari predikat kinerja SKP per triwulan atau per tahun untuk semua jenjang jabatan fungsional, lengkap dengan koefisien dan persentase predikat.",
            "jenis": "alat", "alat": alat, "isi": isi}


def h_tabel_ak(akar):
    isi = f"""
<section><h2>Kebutuhan angka kredit kumulatif</h2>
<p>Angka di bawah adalah angka kredit kumulatif dalam satu jenjang. Contoh: Ahli Madya butuh 150 untuk naik dari IV/a ke IV/b, lalu 300 untuk naik ke IV/c, dan 450 untuk naik jenjang ke Ahli Utama.</p>
<div class="tabel-wadah"><table class="tabel-ak"><thead><tr><th>Kategori</th><th>Jenjang</th><th>Golongan</th><th class="angka">Kenaikan pangkat</th><th class="angka">Kenaikan jenjang</th></tr></thead><tbody>
<tr><td rowspan="4">Keahlian</td><td>Ahli Utama</td><td>IV/d sampai IV/e</td><td class="angka">200</td><td class="angka">-</td></tr>
<tr><td>Ahli Madya</td><td>IV/a sampai IV/c</td><td class="angka">150</td><td class="angka">450</td></tr>
<tr><td>Ahli Muda</td><td>III/c sampai III/d</td><td class="angka">100</td><td class="angka">200</td></tr>
<tr><td>Ahli Pertama</td><td>III/a sampai III/b</td><td class="angka">50</td><td class="angka">100</td></tr>
<tr><td rowspan="4">Keterampilan</td><td>Penyelia</td><td>III/c sampai III/d</td><td class="angka">100</td><td class="angka">-</td></tr>
<tr><td>Mahir</td><td>III/a sampai III/b</td><td class="angka">50</td><td class="angka">100</td></tr>
<tr><td>Terampil</td><td>II/b sampai II/d</td><td class="angka">20</td><td class="angka">60</td></tr>
<tr><td>Pemula</td><td>II/a</td><td class="angka">15</td><td class="angka">15</td></tr>
</tbody></table></div></section>
<section><h2>Angka kredit di awal setiap pangkat</h2>
<p>Karena dihitung kumulatif, angka kredit yang sudah dipakai untuk naik pangkat dalam jenjang yang sama tetap tercatat. Posisi awal setiap pangkat:</p>
<div class="tabel-wadah"><table><thead><tr><th>Jenjang</th><th>Golongan</th><th class="angka">Angka kredit awal</th><th class="angka">Target berikutnya</th></tr></thead><tbody>
<tr><td>Ahli Pertama</td><td>III/a</td><td class="angka">0</td><td class="angka">50 (ke III/b)</td></tr><tr><td>Ahli Pertama</td><td>III/b</td><td class="angka">50</td><td class="angka">100 (ke Ahli Muda)</td></tr>
<tr><td>Ahli Muda</td><td>III/c</td><td class="angka">0</td><td class="angka">100 (ke III/d)</td></tr><tr><td>Ahli Muda</td><td>III/d</td><td class="angka">100</td><td class="angka">200 (ke Ahli Madya)</td></tr>
<tr><td>Ahli Madya</td><td>IV/a</td><td class="angka">0</td><td class="angka">150 (ke IV/b)</td></tr><tr><td>Ahli Madya</td><td>IV/b</td><td class="angka">150</td><td class="angka">300 (ke IV/c)</td></tr>
<tr><td>Ahli Madya</td><td>IV/c</td><td class="angka">300</td><td class="angka">450 (ke Ahli Utama)</td></tr><tr><td>Ahli Utama</td><td>IV/d</td><td class="angka">0</td><td class="angka">200 (ke IV/e)</td></tr>
<tr><td>Terampil</td><td>II/b</td><td class="angka">0</td><td class="angka">20 (ke II/c)</td></tr><tr><td>Terampil</td><td>II/c</td><td class="angka">20</td><td class="angka">40 (ke II/d)</td></tr>
<tr><td>Terampil</td><td>II/d</td><td class="angka">40</td><td class="angka">60 (ke Mahir)</td></tr><tr><td>Mahir</td><td>III/a</td><td class="angka">0</td><td class="angka">50 (ke III/b)</td></tr>
<tr><td>Mahir</td><td>III/b</td><td class="angka">50</td><td class="angka">100 (ke Penyelia)</td></tr><tr><td>Penyelia</td><td>III/c</td><td class="angka">0</td><td class="angka">100 (ke III/d)</td></tr>
</tbody></table></div></section>
<section><h2>Berapa lama sampai naik pangkat?</h2>
<p>Dengan predikat yang sama setiap tahun, lamanya bisa dihitung dari koefisien. Ahli Pertama butuh 50 angka kredit untuk III/b: dengan Baik (12,5 per tahun) butuh 4 tahun, dengan Sangat Baik (18,75 per tahun) sekitar 2 tahun 8 bulan. Hitung posisi Anda sendiri di <a href="{akar}">kalkulator kenaikan pangkat</a>.</p>
<p>Periode kenaikan pangkat PNS sekarang setiap bulan, dengan TMT tanggal 1 (Peraturan BKN 4/2025, berlaku 1 Oktober 2025). Syarat waktu paling singkat 2 tahun dalam pangkat terakhir tetap berlaku.</p>
{sumber("bkn3", "permenpan1", "faq", "bkn4")}</section>"""
    return {"slug": "tabel-angka-kredit/", "judul": "Tabel Kebutuhan Angka Kredit Kenaikan Pangkat dan Jenjang Jabatan Fungsional | Pangkatku",
            "desk": "Tabel angka kredit kumulatif untuk kenaikan pangkat dan jenjang semua jenjang jabatan fungsional menurut Peraturan BKN 3/2023, dengan contoh perhitungan.",
            "jenis": "artikel", "alat": kepala_artikel("Tabel kebutuhan angka kredit", "Angka kredit kumulatif untuk naik pangkat dan naik jenjang jabatan fungsional, keahlian dan keterampilan."), "isi": isi}


def h_kgb(akar):
    alat = f"""
<section class="alat alat-tunggal" data-alat="kgb" aria-labelledby="judul">
  <div class="alat-kepala"><h1 id="judul">Kenaikan gaji berkala (KGB)</h1>
  <p class="lede">Isi golongan dan masa kerja golongan dari SK terakhir. Kami hitung gaji pokok sekarang, kapan KGB berikutnya, dan berapa gaji pokok barunya menurut PP 5/2024.</p></div>
  <form class="isian isian-baris" autocomplete="off" onsubmit="return false">
    <div class="medan"><label for="g-gol">Golongan</label><select id="g-gol">{opsi_gol()}</select></div>
    <fieldset class="medan bt"><legend>Masa kerja golongan di SK</legend><div class="pasang">
      <input id="g-mkg-t" type="number" inputmode="numeric" min="0" max="33" value="0" aria-label="Tahun"><span>tahun</span>
      <input id="g-mkg-b" type="number" inputmode="numeric" min="0" max="11" value="0" aria-label="Bulan"><span>bulan</span></div></fieldset>
    {bulan_tahun("g-tmt", "TMT SK tersebut", "SK KGB, SK kenaikan pangkat, atau SK CPNS.")}
  </form>
  <div class="hasil hasil-kgb" aria-live="polite"></div>
</section>"""
    isi = f"""
{DUKUNG}
<section><h2>Cara kerja kenaikan gaji berkala</h2>
<p>Gaji pokok PNS ditentukan oleh golongan ruang dan masa kerja golongan (MKG). Kenaikan gaji berkala diberikan setiap kali MKG mencapai anak tangga berikutnya pada tabel gaji, umumnya setiap 2 tahun, dengan syarat penilaian kinerja paling rendah Baik. TMT KGB jatuh pada tanggal 1.</p>
<p>Golongan I/a, III, dan IV naik pada MKG genap (0, 2, 4, dan seterusnya). Golongan I/b sampai I/d serta II/b sampai II/d mulai dari MKG 3 dan naik pada MKG ganjil. Golongan II/a naik pada MKG 1, lalu 3, 5, dan seterusnya. Daftar lengkapnya ada di <a href="{akar}tabel-gaji-pns/">tabel gaji PNS</a>.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Apakah masa kerja golongan sama dengan masa kerja sejak CPNS?", "Tidak selalu. MKG bisa berbeda karena peninjauan masa kerja atau perpindahan golongan, misalnya dari golongan II ke III. Pakai angka MKG yang tertulis di SK terakhir."),
        ("Bagaimana bila naik pangkat?", "Saat naik pangkat dalam golongan yang sama, MKG tetap berlanjut dan gaji pokok mengikuti kolom golongan yang baru. Masukkan golongan baru dan MKG di SK kenaikan pangkat untuk menghitung KGB berikutnya."),
        ("Apakah gaji pokok naik pada 2026?", "Sampai Desember 2026 belum ada peraturan baru yang mengubah tabel gaji pokok, sehingga PP 5/2024 masih berlaku.")])}
{sumber("pp5", "bkn1")}</section>"""
    return {"slug": "kenaikan-gaji-berkala/", "judul": "Kalkulator Kenaikan Gaji Berkala (KGB) PNS 2026 Sesuai PP 5/2024 | Pangkatku",
            "desk": "Hitung kapan kenaikan gaji berkala PNS berikutnya dan berapa gaji pokok barunya dari golongan dan masa kerja golongan, sesuai tabel PP 5/2024.",
            "jenis": "alat", "alat": alat, "isi": isi}


def h_tabel_gaji(akar):
    def tabel(gols):
        mkgs = sorted({m for g in gols for m, _ in GAJI[g]})
        kepala = "".join(f'<th class="angka" scope="col" data-gol="{g}">{g}</th>' for g in gols)
        baris = ""
        for m in mkgs:
            sel = ""
            for g in gols:
                v = dict(GAJI[g]).get(m)
                sel += f'<td class="angka" data-gol="{g}">{rp(v) if v else ""}</td>'
            baris += f'<tr data-mkg="{m}"><th scope="row">{m}</th>{sel}</tr>'
        return f'<div class="tabel-wadah"><table class="tabel-gaji"><thead><tr><th scope="col">MKG</th>{kepala}</tr></thead><tbody>{baris}</tbody></table></div>'
    alat = f"""
<section class="alat alat-tunggal" data-alat="tabel-gaji" aria-labelledby="judul">
  <div class="alat-kepala"><h1 id="judul">Tabel gaji pokok PNS 2026</h1>
  <p class="lede">Gaji pokok menurut golongan dan masa kerja golongan (MKG) berdasarkan PP 5/2024, yang sampai Desember 2026 masih berlaku.</p></div>
  <form class="isian isian-baris" autocomplete="off" onsubmit="return false">
    <div class="medan"><label for="t-gol">Golongan</label><select id="t-gol">{opsi_gol()}</select></div>
    <div class="medan"><label for="t-mkg">Masa kerja golongan (tahun)</label><input id="t-mkg" type="number" inputmode="numeric" min="0" max="33" value="0"></div>
  </form>
  <div class="hasil hasil-gaji" aria-live="polite"></div>
</section>"""
    isi = f"""
<section><h2>Golongan I (Juru)</h2>{tabel(GOL[0:4])}</section>
<section><h2>Golongan II (Pengatur)</h2>{tabel(GOL[4:8])}</section>
<section><h2>Golongan III (Penata)</h2>{tabel(GOL[8:12])}</section>
<section><h2>Golongan IV (Pembina)</h2>{tabel(GOL[12:17])}</section>
<section><h2>Catatan</h2>
<p>Angka pada satu baris berlaku untuk MKG tersebut sampai MKG baris berikutnya. Contoh: III/a dengan MKG 3 tahun memakai gaji MKG 2, yaitu {rp(dict(GAJI['III/a'])[2])}. CPNS menerima 80% dari gaji pokok.</p>
<p>Gaji pokok belum termasuk tunjangan keluarga, tunjangan pangan, tunjangan jabatan, dan tunjangan kinerja. Untuk menghitung gaji bersih dan PPh 21, pakai <a href="https://urusanku.id/hitungku/" target="_blank" rel="noopener">Hitungku</a>.</p>
{sumber("pp5", "bkn1")}</section>"""
    return {"slug": "tabel-gaji-pns/", "judul": "Tabel Gaji Pokok PNS 2026 Lengkap per Golongan dan Masa Kerja (PP 5/2024) | Pangkatku",
            "desk": "Tabel lengkap gaji pokok PNS golongan I sampai IV untuk setiap masa kerja golongan menurut PP 5/2024 yang masih berlaku pada 2026.",
            "jenis": "alat", "alat": alat, "isi": isi}


def h_pensiun(akar):
    bup = "".join(f'<option value="{u}"{" selected" if u == 58 else ""}>{u} tahun: {n}</option>' for u, n in [
        (58, "pelaksana, pengawas, administrator, JF ahli pertama, ahli muda, keterampilan"), (60, "JPT, JF ahli madya, guru"), (65, "JF ahli utama, dosen"), (70, "profesor")])
    alat = f"""
<section class="alat alat-tunggal" data-alat="pensiun" aria-labelledby="judul">
  <div class="alat-kepala"><h1 id="judul">Kapan saya pensiun?</h1>
  <p class="lede">Hitung tanggal batas usia pensiun, TMT pensiun, sisa masa kerja, dan perkiraan pensiun pokok. Isi NIP untuk mengisi tanggal lahir dan TMT CPNS sekaligus.</p></div>
  <form class="isian" autocomplete="off" onsubmit="return false">
    <div class="medan"><label for="p-nip">NIP (boleh dikosongkan)</label><input id="p-nip" type="text" inputmode="numeric" placeholder="18 angka" aria-describedby="p-nip-b"><p class="bantu" id="p-nip-b">NIP hanya dibaca di perangkat ini dan tidak dikirim ke mana pun.</p></div>
    <div class="medan"><label for="p-lahir">Tanggal lahir</label><input id="p-lahir" type="date"></div>
    <div class="medan"><label for="p-bup">Batas usia pensiun</label><select id="p-bup">{bup}</select></div>
    {bulan_tahun("p-cpns", "TMT CPNS")}
    <div class="medan"><label for="p-gol">Golongan sekarang</label><select id="p-gol">{opsi_gol()}</select></div>
    <fieldset class="medan bt"><legend>Masa kerja golongan sekarang</legend><div class="pasang">
      <input id="p-mkg" type="number" inputmode="numeric" min="0" max="33" value="0" aria-label="Tahun"><span>tahun</span></div></fieldset>
  </form>
  <div class="hasil hasil-pensiun" aria-live="polite"></div>
</section>"""
    isi = f"""
{DUKUNG}
<section><h2>Batas usia pensiun PNS</h2>
<div class="tabel-wadah"><table><thead><tr><th>Jabatan</th><th class="angka">Batas usia</th></tr></thead><tbody>
<tr><td>Pelaksana, pengawas, administrator</td><td class="angka">58 tahun</td></tr>
<tr><td>Jabatan fungsional ahli pertama, ahli muda, dan keterampilan</td><td class="angka">58 tahun</td></tr>
<tr><td>Jabatan pimpinan tinggi (utama, madya, pratama)</td><td class="angka">60 tahun</td></tr>
<tr><td>Jabatan fungsional ahli madya</td><td class="angka">60 tahun</td></tr>
<tr><td>Jabatan fungsional ahli utama</td><td class="angka">65 tahun</td></tr>
<tr><td>Jabatan fungsional yang diatur undang-undang tersendiri (misalnya guru, dosen)</td><td class="angka">sesuai undang-undangnya</td></tr>
</tbody></table></div>
<p>PNS yang mencapai batas usia pensiun diberhentikan dengan hormat, dan pensiun diberikan mulai bulan berikutnya. Contoh: lahir 15 Mei 1970 dengan batas usia 58 tahun, mencapai batas usia pada 15 Mei 2028, sehingga TMT pensiun 1 Juni 2028.</p></section>
<section><h2>Rumus pensiun pokok</h2>
<p class="rumus">Pensiun pokok = 2,5% × masa kerja (tahun) × gaji pokok terakhir</p>
<p>Hasilnya paling sedikit 40% dan paling banyak 75% dari gaji pokok terakhir, sehingga masa kerja 30 tahun atau lebih sudah mencapai batas 75%. Pensiun pokok terendah saat ini Rp1.748.100 (PP 8/2024). Hak pensiun karena batas usia mensyaratkan masa kerja untuk pensiun paling sedikit 10 tahun.</p>
<p>Perkiraan di sini memakai tabel gaji yang berlaku sekarang dan menganggap golongan tidak berubah sampai pensiun. Penetapan resmi dilakukan BKN dan pembayarannya oleh Taspen. Berkas usul pensiun bisa dicek di <a href="{akar}syarat-pensiun-pns/">daftar periksa pensiun</a>.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Bisakah pensiun lebih awal?", "Bisa melalui pemberhentian atas permintaan sendiri. Untuk tetap mendapat hak pensiun, PP 11/2017 mensyaratkan usia paling rendah 45 tahun dengan masa kerja paling sedikit 20 tahun."),
        ("Apakah masa honorer dihitung?", "Masa kerja untuk pensiun dihitung sejak pengangkatan sebagai CPNS. Masa kerja lain hanya dihitung bila sudah ditetapkan melalui peninjauan masa kerja."),
        ("Bagaimana dengan PPPK?", "UU 20/2023 juga memberi hak pensiun bagi PPPK, tetapi aturan pelaksananya mengikuti ketentuan tersendiri. Kalkulator ini memakai rumus pensiun PNS.")])}
{sumber("uu20", "pp17", "uu11", "pp8", "pp5")}</section>"""
    return {"slug": "pensiun-pns/", "judul": "Kalkulator Pensiun PNS: Batas Usia, TMT Pensiun, dan Perkiraan Pensiun Pokok | Pangkatku",
            "desk": "Hitung kapan PNS pensiun menurut batas usia jabatan, TMT pensiun, sisa masa kerja, dan perkiraan pensiun pokok berdasarkan gaji pokok PP 5/2024.",
            "jenis": "alat", "alat": alat, "isi": isi}


def h_nip(akar):
    alat = f"""
<section class="alat alat-tunggal" data-alat="nip" aria-labelledby="judul">
  <div class="alat-kepala"><h1 id="judul">Arti NIP PNS dan PPPK</h1>
  <p class="lede">Ketik 18 angka NIP untuk melihat tanggal lahir, TMT CPNS atau tahun pengangkatan, jenis kelamin, dan nomor urutnya.</p></div>
  <form class="isian" autocomplete="off" onsubmit="return false">
    <div class="medan"><label for="n-nip">NIP</label><input id="n-nip" type="text" inputmode="numeric" placeholder="Contoh: 198208112007101003" aria-describedby="n-nip-b"><p class="bantu" id="n-nip-b">Dibaca di perangkat ini saja.</p></div>
  </form>
  <div class="hasil hasil-nip" aria-live="polite"></div>
</section>"""
    isi = f"""
<section><h2>Susunan 18 angka NIP</h2>
<div class="nip-peta" aria-hidden="true"><span class="n1">19820811</span><span class="n2">200710</span><span class="n3">1</span><span class="n4">003</span></div>
<div class="tabel-wadah"><table><thead><tr><th>Angka ke</th><th>Arti</th><th>Contoh</th></tr></thead><tbody>
<tr><td>1 sampai 8</td><td>Tanggal lahir (tahun, bulan, tanggal)</td><td>19820811 = 11 Agustus 1982</td></tr>
<tr><td>9 sampai 14</td><td>Tahun dan bulan TMT CPNS</td><td>200710 = Oktober 2007</td></tr>
<tr><td>15</td><td>Jenis kelamin: 1 laki-laki, 2 perempuan</td><td>1 = laki-laki</td></tr>
<tr><td>16 sampai 18</td><td>Nomor urut</td><td>003</td></tr>
</tbody></table></div>
<p>Pada NIP PPPK, angka ke-9 sampai ke-12 umumnya berisi tahun pengangkatan dan angka ke-13 sampai ke-14 berisi kode 21, sebagai pengganti bulan TMT CPNS.</p>
<p>Dari NIP, Anda bisa langsung menghitung <a href="{akar}pensiun-pns/">tanggal pensiun</a>.</p></section>"""
    return {"slug": "cek-nip/", "judul": "Arti NIP PNS dan PPPK: Cek Tanggal Lahir, TMT CPNS, dan Jenis Kelamin | Pangkatku",
            "desk": "Baca arti 18 angka NIP PNS dan PPPK: tanggal lahir, TMT CPNS atau tahun pengangkatan, jenis kelamin, dan nomor urut. Diproses di perangkat Anda.",
            "jenis": "alat", "alat": alat, "isi": isi}


def contoh_skp(j, akar, buka=False):
    isi = ""
    for n, r in enumerate(j["rhk"], 1):
        isi += f'<tbody><tr class="rhk"><th colspan="3" scope="rowgroup">{n}. {html.escape(r["teks"])}</th></tr>' + "".join(
            f"<tr><td>{a}</td><td>{html.escape(i)}</td><td>{html.escape(t)}</td></tr>" for a, i, t in r["iki"]) + "</tbody>"
    bukti = list(dict.fromkeys(b for r in j["rhk"] for b in r["bukti"]))
    nama = html.escape(j["nama"])
    return f"""<details class="contoh-ra contoh-skp"{" open" if buka else ""}><summary>Contoh SKP {nama}</summary>
<div class="tabel-wadah"><table><thead><tr><th>Aspek</th><th>Indikator kinerja individu</th><th>Target</th></tr></thead>{isi}</table></div>
<p><strong>Bukti dukung:</strong> {html.escape(", ".join(b[0].lower() + b[1:] for b in bukti))}.</p>
<p><a href="#judul" data-jabatan="{j["id"]}">Ubah dan salin contoh SKP {nama}</a></p></details>"""


def h_skp(akar):
    alat = f"""
<section class="alat alat-skp" data-alat="skp" aria-labelledby="judul">
  <div class="alat-kepala"><h1 id="judul">Contoh SKP 2027 per jabatan</h1>
  <p class="lede">Pilih jabatan untuk mendapat contoh rencana hasil kerja (RHK), indikator, target, rencana aksi, dan bukti dukung. Teksnya bisa langsung diubah, lalu disalin ke e-Kinerja atau dicetak.</p></div>
  <form class="isian isian-baris" autocomplete="off" onsubmit="return false">
    <div class="medan"><label for="s-jabatan">Jabatan</label><select id="s-jabatan"></select></div>
    <div class="medan"><label for="s-unit">Unit kerja</label><input id="s-unit" type="text" placeholder="Contoh: Bidang Aplikasi Informatika"></div>
    <div class="medan"><label for="s-tahun">Tahun</label><input id="s-tahun" type="number" inputmode="numeric" min="2023" max="2100"></div>
    <div class="medan lebar"><label for="s-atasan">RHK atasan yang diintervensi</label><input id="s-atasan" type="text" placeholder="Salin dari SKP atasan langsung"></div>
  </form>
  <div class="tombol-baris"><button type="button" class="tombol tombol-utama salin-skp">Salin teks SKP</button><button type="button" class="tombol cetak-skp">Cetak</button><a class="tombol tombol-teks" href="#contoh">Baca contoh {len(JABATAN)} jabatan</a></div>
  <div class="skp-lembar" id="skp-lembar"></div>
</section>"""
    urutan = ["guru", "perawat", "penata-layanan-operasional"]
    daftar = [next(j for j in JABATAN if j["id"] == x) for x in urutan] + [j for j in JABATAN if j["id"] not in urutan]
    contoh = "".join(contoh_skp(j, akar, k == 0) for k, j in enumerate(daftar))
    isi = f"""
{DUKUNG}
<section><h2 id="contoh">Contoh RHK, indikator, dan target per jabatan</h2>
<p>Setiap contoh memuat tiga rencana hasil kerja (RHK), masing-masing dengan indikator kuantitas, kualitas, dan waktu. Angkanya hanya gambaran, jadi sesuaikan dengan beban kerja unit dan hasil pembicaraan dengan atasan.</p>
{contoh}</section>
<section><h2 id="cara-menulis">Cara menulis RHK dan indikator</h2>
<p>RHK menyebut hasil yang diserahkan, bukan kegiatan yang dilakukan. Indikator menjelaskan cara mengukurnya, dan target menyebut angkanya.</p>
<div class="tabel-wadah"><table class="banding"><thead><tr><th>Kurang tepat</th><th>Lebih baik</th><th>Alasannya</th></tr></thead><tbody>
<tr><td><strong>RHK:</strong> Melakukan pemeliharaan jaringan</td><td>Terkelolanya jaringan dan server yang andal</td><td>Menyebut hasil, bukan kegiatan</td></tr>
<tr><td><strong>RHK:</strong> Membuat laporan</td><td>Tersusunnya laporan evaluasi capaian kinerja triwulanan</td><td>Jelas laporan apa yang dihasilkan</td></tr>
<tr><td><strong>Indikator:</strong> Pekerjaan baik</td><td>SPJ dinyatakan lengkap saat diverifikasi bendahara</td><td>Ada pihak yang memeriksa hasilnya</td></tr>
<tr><td><strong>Target:</strong> Sesuai kebutuhan</td><td>12 laporan, paling lambat tanggal 5 bulan berikutnya</td><td>Bisa dihitung dan dibuktikan</td></tr>
</tbody></table></div>
<h3>Empat aspek ukuran</h3>
<p>PermenPAN-RB 6/2022 menyebut empat ukuran keberhasilan. Biaya boleh dilewati bila Anda tidak mengelola anggaran.</p>
<div class="contoh-ra" style="border:0"><div class="tabel-wadah"><table><thead><tr><th>Aspek</th><th>Contoh indikator</th><th>Target</th></tr></thead><tbody>
<tr><td>Kuantitas</td><td>Jumlah laporan pemeliharaan infrastruktur TI</td><td>12 laporan</td></tr>
<tr><td>Kualitas</td><td>Dokumen yang disetujui tanpa perbaikan besar</td><td>90%</td></tr>
<tr><td>Waktu</td><td>Laporan disampaikan</td><td>Paling lama 5 hari kerja setelah kegiatan</td></tr>
<tr><td>Biaya</td><td>Realisasi anggaran kegiatan</td><td>Paling sedikit 95%</td></tr>
</tbody></table></div></div></section>
<section><h2 id="cara-menyusun">Cara menyusun SKP 2027</h2>
<ol>
<li>Mulai dari SKP atasan langsung dan matriks pembagian peran dan hasil (MPH) unit Anda. Pilih RHK atasan yang Anda dukung, lalu turunkan menjadi hasil kerja Anda sendiri. Untuk memetakan seluruh unit, susun dulu <a href="{akar}pohon-kinerja/">pohon kinerja</a>.</li>
<li>Tulis tiga sampai lima RHK utama, lalu beri indikator dan target untuk setiap aspek.</li>
<li>Pastikan target bisa dibuktikan. Siapkan bukti dukung sejak awal, misalnya laporan, berita acara, atau tangkapan layar sistem.</li>
<li>Bicarakan dengan atasan dalam dialog kinerja, lalu ajukan di e-Kinerja sampai disetujui.</li>
<li>Setelah SKP ditetapkan, pecah setiap RHK menjadi langkah per bulan atau triwulan. Lihat <a href="{akar}rencana-aksi-e-kinerja/">contoh rencana aksi SKP</a>.</li>
</ol>
<h3 id="batas-waktu">Kapan SKP 2027 harus ditetapkan?</h3>
<p><strong>Paling lambat akhir Januari 2027.</strong> Batas ini diatur dalam Pasal 14 PermenPAN-RB 6/2022. Ada instansi yang memberi batas lebih awal, jadi periksa surat edaran di kantor Anda.</p>
<p>CPNS, PPPK, dan PPPK Paruh Waktu yang baru diangkat menyusun SKP sejak tanggal surat pernyataan melaksanakan tugas, bukan menunggu awal tahun.</p>
<p>Di akhir periode, atasan menetapkan rating hasil kerja dan perilaku kerja. Lihat predikat yang dihasilkan di <a href="{akar}predikat-kinerja/">kalkulator predikat kinerja</a>.</p></section>
<section><h2>Perilaku kerja BerAKHLAK</h2>
<p>Selain hasil kerja, SKP memuat perilaku kerja berdasarkan nilai dasar ASN BerAKHLAK. Atasan dapat menambahkan ekspektasi khusus untuk tiap nilai, misalnya "menanggapi permintaan layanan paling lama satu hari kerja" untuk nilai Berorientasi Pelayanan.</p>
<div class="berakhlak"></div></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Berapa jumlah RHK yang ideal?", "Tidak ada angka baku. Yang penting setiap RHK mendukung RHK atasan dan bisa diukur. Tiga sampai lima RHK utama sudah lazim untuk jabatan fungsional dan pelaksana."),
        ("Apa beda RHK utama dan tambahan?", "RHK utama mencerminkan prioritas tinggi dan diturunkan dari kinerja atasan. RHK tambahan berisi tugas berprioritas rendah atau penugasan di luar tugas pokok."),
        ("Apa beda SKP dan rencana aksi?", f'SKP berisi hasil yang ingin dicapai setahun beserta ukurannya. Rencana aksi berisi langkah per bulan atau triwulan untuk mencapainya. Contohnya ada di halaman <a href="{akar}rencana-aksi-e-kinerja/">rencana aksi e-Kinerja</a>.'),
        ("Apakah PPPK juga menyusun SKP?", "Ya. Pengelolaan kinerja berlaku untuk PNS dan PPPK. Bagi PPPK, ekspektasi kinerjanya juga mengacu pada perjanjian kerja."),
        ("Apakah SKP bisa diubah di tengah tahun?", "Bisa. Pimpinan dapat menyesuaikan ekspektasi, misalnya karena ada penugasan baru atau sumber daya yang disepakati tidak tersedia. Bicarakan dulu dengan atasan, lalu perbarui SKP Anda."),
        ("Jabatan saya tidak ada di daftar. Bagaimana?", "Pilih jabatan yang tugasnya paling dekat, lalu ubah teks dan angkanya langsung di tabel. Perubahan tersimpan di perangkat Anda."),
        ("Apakah contoh ini bisa langsung dipakai?", "Pakai sebagai titik awal. Atasan menilai kesesuaian SKP dengan tugas yang sebenarnya, jadi ubah hasil kerja dan angka targetnya sesuai kondisi unit Anda.")])}
{sumber("permenpan6", "bkn2_2026", "skpbkn")}</section>"""
    return {"slug": "contoh-skp/", "judul": "Contoh SKP 2027 per Jabatan: RHK, Indikator, Target | Pangkatku",
            "desk": f"Contoh SKP 2027 untuk {len(JABATAN)} jabatan ASN, dari guru dan perawat sampai pelaksana: RHK, indikator, target, dan bukti dukung. Ubah sesuai tugas Anda, lalu salin.",
            "jenis": "alat", "alat": alat, "isi": isi}


def alat_uji(h1, lede, preset):
    return f"""
<section class="alat alat-tunggal alat-uji" data-alat="uji" data-preset="{preset}" aria-labelledby="judul">
  <div class="alat-kepala"><h1 id="judul">{h1}</h1><p class="lede">{lede}</p></div>
  <div class="uji-panggung"><p class="bantu">Memuat soal…</p></div>
  <p class="sr uji-umum" aria-live="polite"></p>
</section>"""


KOMPETENSI = ["Integritas", "Kerja sama", "Komunikasi", "Orientasi pada hasil", "Pelayanan publik", "Pengembangan diri dan orang lain", "Mengelola perubahan", "Pengambilan keputusan"]


def h_uji_kompetensi(akar):
    alat = alat_uji("Latihan soal uji kompetensi ASN",
                    "Latihan dengan pembahasan dan dasar hukum: peraturan kepegawaian, disiplin, SKP dan angka kredit, pelayanan publik, serta soal situasional manajerial dan sosial kultural bernilai 1 sampai 4.",
                    "uji-kompetensi")
    isi = f"""
{DUKUNG}
<section><h2>Apa yang diuji</h2>
<p>Standar kompetensi jabatan ASN terdiri atas kompetensi teknis, manajerial, dan sosial kultural. Kompetensi teknis berbeda untuk tiap jabatan, jadi pelajari standar kompetensi dan pedoman uji dari instansi pembina jabatan fungsional Anda.</p>
<p>Latihan di halaman ini mencakup bagian yang berlaku untuk semua ASN: peraturan kepegawaian, kinerja dan angka kredit, pelayanan publik, serta soal situasional untuk delapan kompetensi manajerial dan satu kompetensi sosial kultural.</p>
<div class="dua-kolom"><div><h3>Kompetensi manajerial</h3><ul>{"".join(f"<li>{k}</li>" for k in KOMPETENSI)}</ul></div>
<div><h3>Kompetensi sosial kultural</h3><ul><li>Perekat bangsa</li></ul><p>Setiap kompetensi manajerial dan sosial kultural punya lima level. Makin tinggi jenjang jabatan, makin tinggi level yang dipersyaratkan.</p></div></div></section>
<section><h2>Cara menjawab soal situasional</h2>
<ul>
<li>Semua pilihan tampak masuk akal karena nilainya berjenjang dari 1 sampai 4, bukan benar atau salah. Pada seleksi kompetensi PPPK, misalnya, setiap pilihan soal manajerial dan sosial kultural juga dinilai 1 sampai 4.</li>
<li>Pilihan bernilai tinggi biasanya menyelesaikan masalah sampai tuntas, sesuai aturan, dan tetap menjaga hubungan kerja.</li>
<li>Pilihan yang menunggu, menghindar, atau melempar masalah kepada orang lain biasanya bernilai rendah.</li>
<li>Baca pembahasannya, termasuk untuk soal yang sudah benar, agar terbiasa dengan pola penilaiannya.</li>
</ul>
<p>Menghadapi ujian dinas atau ujian penyesuaian kenaikan pangkat? Lihat <a href="{akar}latihan-soal-ujian-dinas/">latihan soal ujian dinas</a> beserta susunan tes dan nilai ambang batasnya.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Apakah ini soal resmi atau bocoran?", "Bukan. Soal disusun sendiri dari peraturan yang disebut di setiap pembahasan, untuk melatih pemahaman aturan. Kisi-kisi dan soal resmi hanya berasal dari penyelenggara ujian."),
        ("Mengapa soal situasional tidak punya jawaban salah?", "Setiap pilihan mencerminkan tingkat kompetensi yang berbeda. Nilai 4 untuk tindakan yang paling efektif dan nilai 1 untuk yang paling kurang efektif."),
        ("Apakah hasil latihan tersimpan?", "Lima hasil terakhir disimpan di peramban perangkat Anda dan tidak dikirim ke server.")])}
{sumber("uu20", "pp94", "pp11", "permenpan6", "permenpan1", "permenpan38", "uu25_2009", "uu25_2004", "uu43")}</section>"""
    return {"slug": "latihan-uji-kompetensi/", "judul": "Latihan Soal Uji Kompetensi ASN dengan Pembahasan: Manajerial, Sosial Kultural, dan Kepegawaian | Pangkatku",
            "desk": "Latihan soal uji kompetensi PNS dan PPPK dengan pembahasan dan dasar hukum: UU ASN 20/2023, disiplin PNS, SKP, angka kredit, pelayanan publik, serta soal situasional bernilai 1 sampai 4.",
            "jenis": "alat", "alat": alat, "isi": isi}


def tabel_ujian(baris):
    return '<div class="tabel-wadah"><table><thead><tr><th>Tes</th><th>Materi</th><th class="angka">Soal</th><th class="angka">Nilai maksimal</th><th class="angka">Ambang batas</th></tr></thead><tbody>' + \
        "".join(f'<tr><td><b>{a}</b></td><td>{b}</td><td class="angka">{c}</td><td class="angka">{d}</td><td class="angka">{e}</td></tr>' for a, b, c, d, e in baris) + "</tbody></table></div>"


def h_ujian_dinas(akar):
    alat = alat_uji("Latihan soal ujian dinas dan UPKP",
                    "Berlatih materi tes pengetahuan umum ujian dinas: peraturan kepegawaian, perencanaan pembangunan, pelayanan publik, kearsipan, dan literasi digital. Nilainya dihitung seperti CAT BKN: jawaban benar bernilai 5.",
                    "ujian-dinas")
    twk = "Pancasila, UUD 1945, sejarah Indonesia, bahasa Indonesia"
    tsi = "Renstra instansi atau sistem perencanaan pembangunan daerah, susunan organisasi dan tata kerja (SOTK)"
    isi = f"""
{DUKUNG}
<section><h2>Ujian Dinas Tingkat I</h2>
<p>Untuk PNS berpangkat Pengatur Tingkat I (II/d) yang akan naik ke Penata Muda (III/a). Terdiri atas 100 soal dengan waktu 90 menit.</p>
{tabel_ujian([("TWK", twk, 40, 200, 100), ("TPU", "Sistem perencanaan pembangunan nasional, peraturan kepegawaian, pelayanan publik, perkantoran, literasi digital", 40, 200, 75), ("TSI", tsi, 20, 100, 35)])}</section>
<section><h2>Ujian Dinas Tingkat II</h2>
<p>Untuk PNS berpangkat Penata Tingkat I (III/d) yang akan naik ke Pembina (IV/a). Tes CAT terdiri atas 130 soal dengan waktu 120 menit, lalu ada penilaian makalah.</p>
{tabel_ujian([("TWK", twk, 40, 200, 100), ("TPU", "Sistem perencanaan pembangunan nasional, peraturan kepegawaian, tata kelola pemerintahan yang baik, kebijakan publik, pelayanan publik, literasi digital", 50, 250, 90), ("TPM", "Manajemen", 20, 100, 35), ("TSI", tsi, 20, 100, 40)])}
<p class="rumus">Nilai akhir = 60% × (nilai CAT ÷ 6,5) + 40% × nilai makalah. Nilai ambang batasnya 70.</p></section>
<section><h2>Ujian penyesuaian kenaikan pangkat (UPKP)</h2>
<p>Untuk PNS yang memperoleh ijazah lebih tinggi daripada tingkat pangkat dan golongannya, agar pangkatnya disesuaikan dengan ijazah terakhir. Terdiri atas 100 soal dengan waktu 90 menit. Nilai ambang batasnya ditetapkan pejabat pembina kepegawaian instansi penyelenggara dan diumumkan sebelum ujian.</p>
<div class="tabel-wadah"><table><thead><tr><th>Tes</th><th class="angka">Ijazah SMP atau SMA</th><th class="angka">Ijazah D3 sampai S3</th></tr></thead><tbody>
<tr><td><b>TWK</b>: {twk}</td><td class="angka">40</td><td class="angka">30</td></tr>
<tr><td><b>TKT</b>: perkantoran, peraturan kepegawaian, pelayanan publik, tata kelola pemerintahan, kebijakan publik</td><td class="angka">30</td><td class="angka">25</td></tr>
<tr><td><b>TSI</b>: {tsi}</td><td class="angka">30</td><td class="angka">30</td></tr>
<tr><td><b>TKP</b>: bahasa Inggris dan literasi digital</td><td class="angka">–</td><td class="angka">15</td></tr></tbody></table></div>
<p>Singkatan: TWK tes wawasan kebangsaan, TPU tes pengetahuan umum, TPM tes pengetahuan manajerial, TSI tes substansi instansi, TKT tes kompetensi teknis, TKP tes kompetensi penunjang.</p></section>
<section><h2>Cara memakai latihan ini</h2>
<ul>
<li>Latihan di halaman ini mencakup sebagian besar materi TPU dan TKT: peraturan kepegawaian, perencanaan pembangunan, pelayanan publik, kearsipan, dan literasi digital.</li>
<li>Untuk soal Pancasila, UUD 1945, dan wawasan kebangsaan, gunakan <a href="https://urusanku.id/siapcpns/" target="_blank" rel="noopener">latihan TWK di SiapCPNS</a>.</li>
<li>TSI bergantung pada instansi. Pelajari Renstra dan peraturan tentang susunan organisasi dan tata kerja instansi Anda.</li>
<li>Pakai mode simulasi untuk membiasakan diri dengan batas waktu.</li>
</ul></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Bagaimana penilaian ujian dinas dengan CAT BKN?", "Setiap jawaban benar bernilai 5, sedangkan jawaban salah atau kosong bernilai 0. Peserta harus mencapai nilai ambang batas yang ditentukan."),
        ("Apakah soal di sini sama dengan soal ujian?", "Tidak. Soal disusun sendiri dari peraturan yang menjadi materi ujian, dengan pembahasan dan dasar hukumnya."),
        ("Di mana jadwal dan pendaftaran ujian dinas?", "Ujian diselenggarakan oleh instansi masing-masing bersama BKN. Tanyakan jadwal dan syaratnya kepada unit kepegawaian instansi Anda.")])}
{sumber("sebkn10", "uu20", "pp94", "pp11", "uu25_2009", "uu25_2004", "uu43")}</section>"""
    return {"slug": "latihan-soal-ujian-dinas/", "judul": "Latihan Soal Ujian Dinas Tingkat I dan II serta UPKP dengan Pembahasan | Pangkatku",
            "desk": "Latihan soal ujian dinas PNS dan UPKP dengan pembahasan dan dasar hukum, plus susunan tes, jumlah soal, dan nilai ambang batas sesuai SE Kepala BKN 10/2024.",
            "jenis": "alat", "alat": alat, "isi": isi}


def bagi_target(teks, n=4):
    """Sama dengan bagiTarget di kinerja.js: target tahunan dibagi rata, sisanya di periode akhir."""
    m = re.match(r"^\s*(\d{1,3}(?:\.\d{3})+|\d+)\s+([^\d].*?)\s*$", teks)
    if not m:
        return None
    total = int(m.group(1).replace(".", ""))
    dasar, sisa = divmod(total, n)
    angka = [dasar + (1 if k >= n - sisa else 0) for k in range(n)]
    return [f"{a:,}".replace(",", ".") + " " + m.group(2) if a else "-" for a in angka]


TW = ["Triwulan I", "Triwulan II", "Triwulan III", "Triwulan IV"]
RA_BULANAN = [
    "Mendata perangkat dan menyusun jadwal pemeliharaan setahun", "Memeriksa server dan jaringan, lalu memperbaiki temuan ringan", "Menguji cadangan data dan menyusun laporan triwulan I",
    "Memeriksa kapasitas penyimpanan dan membersihkan data lama", "Memperbarui sistem operasi server", "Memeriksa perangkat jaringan dan menyusun laporan triwulan II",
    "Mengganti perangkat yang rusak atau usang", "Menguji pemulihan data dari cadangan", "Memeriksa hak akses pengguna dan menyusun laporan triwulan III",
    "Memperbarui sistem dan aplikasi pendukung", "Memeriksa ulang gangguan yang berulang sepanjang tahun", "Mengevaluasi pemeliharaan setahun dan menyusun laporan akhir"]


def contoh_ra(j, akar, buka=False):
    r, target = next((r, t) for r in j["rhk"] for t in [bagi_target(r["iki"][0][2])] if t)
    baris = "".join(f'<tr><td>{TW[k]}</td><td>{html.escape(r["aksi"][k])}</td><td>{html.escape(target[k])}</td></tr>' for k in range(4))
    nama = j["nama"]
    return f"""<details class="contoh-ra"{" open" if buka else ""}><summary>Contoh rencana aksi SKP {html.escape(nama)}</summary>
<p><strong>Rencana hasil kerja:</strong> {html.escape(r["teks"][0].lower() + r["teks"][1:])}. Target setahun {html.escape(r["iki"][0][2])}.</p>
<div class="tabel-wadah"><table><thead><tr><th>Periode</th><th>Rencana aksi</th><th>Target</th></tr></thead><tbody>{baris}</tbody></table></div>
<p><strong>Bukti dukung:</strong> {html.escape(", ".join(b[0].lower() + b[1:] for b in r["bukti"]))}.</p>
<p><a href="#judul" data-jabatan="{j["id"]}">Ubah dan salin contoh ini, lengkap dengan {len(j["rhk"])} rencana hasil kerja</a></p></details>"""


def h_rencana_aksi(akar):
    alat = f"""
<section class="alat alat-tunggal alat-ra" data-alat="rencana-aksi" aria-labelledby="judul">
  <div class="alat-kepala"><h1 id="judul">Contoh rencana aksi SKP untuk <span class="utuh">e-Kinerja</span></h1>
  <p class="lede">Pilih jabatan dan periode untuk mendapat contoh isian rencana aksi, target, dan bukti dukung. Teksnya bisa diubah, lalu disalin ke e-Kinerja atau dicetak.</p></div>
  <form class="isian isian-baris" autocomplete="off" onsubmit="return false">
    <div class="medan"><label for="ra-jabatan">Jabatan</label><select id="ra-jabatan"></select></div>
    <div class="medan"><label for="ra-periode">Periode rencana aksi</label><select id="ra-periode"><option value="triwulan">Triwulan</option><option value="bulan">Bulanan</option></select></div>
    <div class="medan"><label for="ra-tahun">Tahun</label><input id="ra-tahun" type="number" inputmode="numeric" min="2023" max="2100"></div>
  </form>
  <p class="ra-catatan bantu"></p>
  <div class="tombol-baris"><button type="button" class="tombol tombol-utama salin-ra">Salin tabel</button><button type="button" class="tombol cetak-ra">Cetak</button><a class="tombol tombol-teks" href="{akar}laporan-harian-asn/">Catat laporan harian</a></div>
  <div class="skp-lembar ra-lembar" id="ra-lembar"></div>
</section>"""
    urutan = ["guru", "perawat", "pengadministrasi-perkantoran"]
    daftar = [next(j for j in JABATAN if j["id"] == x) for x in urutan] + [j for j in JABATAN if j["id"] not in urutan]
    contoh = "".join(contoh_ra(j, akar, k == 0) for k, j in enumerate(daftar))
    bulanan = "".join(f'<tr><td>{BULAN[k]}</td><td>{a}</td><td>1 laporan</td></tr>' for k, a in enumerate(RA_BULANAN))
    isi = f"""
{DUKUNG}
<section><h2 id="contoh">Contoh isian rencana aksi SKP per jabatan</h2>
<p>Setiap contoh memuat satu rencana hasil kerja (RHK) yang dipecah menjadi empat triwulan. Sesuaikan kegiatan dan targetnya dengan SKP Anda, karena atasan menilai kesesuaiannya dengan tugas yang sebenarnya.</p>
{contoh}</section>
<section><h2 id="bulanan">Contoh rencana aksi bulanan</h2>
<p>Bila instansi Anda memakai penilaian bulanan, buat satu langkah untuk setiap bulan. Contoh untuk Pranata Komputer dengan target 12 laporan pemeliharaan server dan jaringan setahun:</p>
<div class="contoh-ra" style="border:0"><div class="tabel-wadah"><table><thead><tr><th>Bulan</th><th>Rencana aksi</th><th>Target</th></tr></thead><tbody>{bulanan}</tbody></table></div></div></section>
<section><h2 id="cara-menulis">Cara menulis rencana aksi yang baik</h2>
<p>Rencana aksi yang baik memakai kata kerja, menyebut apa yang dikerjakan, dan meninggalkan hasil yang bisa ditunjukkan sebagai bukti.</p>
<div class="tabel-wadah"><table class="banding"><thead><tr><th>Kurang tepat</th><th>Lebih baik</th><th>Alasannya</th></tr></thead><tbody>
<tr><td>Melaksanakan tugas sesuai arahan pimpinan</td><td>Menyusun 3 telaahan staf atas masalah yang ditugaskan pimpinan</td><td>Hasil dan jumlahnya jelas</td></tr>
<tr><td>Pemantauan</td><td>Memantau capaian kegiatan dan menyusun laporan triwulan II</td><td>Ada laporan sebagai bukti</td></tr>
<tr><td>Mengikuti rapat</td><td>Menyusun notulen rapat dan daftar tindak lanjutnya</td><td>Menunjukkan peran Anda, bukan hanya hadir</td></tr>
<tr><td>Membuat laporan setahun penuh di triwulan IV</td><td>Mengumpulkan data tiap triwulan, lalu menyusun laporan di triwulan IV</td><td>Kemajuan terlihat di setiap periode</td></tr>
</tbody></table></div>
<ol>
<li>Tetapkan SKP lebih dulu: rencana hasil kerja, indikator, dan target tahunan. Bila perlu, mulai dari <a href="{akar}contoh-skp/">contoh SKP</a>; perubahan Anda di sana otomatis dipakai di halaman ini.</li>
<li>Pecah setiap rencana hasil kerja menjadi tahap kerja per periode, dari persiapan sampai pelaporan.</li>
<li>Pikirkan hal yang bisa membuat target meleset, misalnya anggaran terlambat, lalu masukkan langkah pencegahannya.</li>
<li>Tentukan bukti dukung sejak awal agar mudah diunggah di akhir periode.</li>
<li>Catat aktivitas di <a href="{akar}laporan-harian-asn/">laporan harian</a> agar realisasi tinggal disalin dari rekapnya.</li>
</ol></section>
<section><h2 id="cara-mengisi">Cara mengisi rencana aksi di e-Kinerja BKN</h2>
<ol>
<li>Pastikan SKP Anda sudah disetujui atasan, lalu buka <strong>Daftar SKP</strong> dan pilih <strong>Penilaian</strong>.</li>
<li>Pada penilaian periodik yang akan diisi, klik <strong>Rencana Aksi</strong>, lalu <strong>Tambah</strong>.</li>
<li>Tempelkan rencana aksi untuk setiap rencana hasil kerja, lalu simpan.</li>
<li>Di akhir periode, buka <strong>Pengisian Bukti Dukung dan Lihat Hasil</strong>. Klik <strong>Tambah</strong> di kolom bukti dukung, lalu isi nama dan tautan berkasnya, misalnya dari Google Drive.</li>
<li>Klik <strong>Edit</strong> di kolom realisasi, lalu isi realisasi dan sumber datanya.</li>
</ol>
<p>Langkah ini mengikuti panduan aplikasi tahun 2024, jadi nama menu di versi terbaru bisa sedikit berbeda. Atur berkas di Google Drive agar bisa dibuka atasan, dan jangan unggah data pribadi atau dokumen rahasia.</p>
<h3>Kapan diisi dan siapa yang wajib?</h3>
<p>Menurut Peraturan BKN 2/2026, rencana aksi disusun pada awal periode pelaksanaan kinerja dan dapat disesuaikan selama pelaksanaan. Penilaian periodiknya bulanan atau triwulanan, mengikuti ketentuan instansi. Peraturan yang sama mewajibkan seluruh pegawai ASN memakai e-Kinerja BKN paling lama 12 bulan sejak peraturan itu diundangkan.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Apa beda rencana hasil kerja dan rencana aksi?", "Rencana hasil kerja adalah hasil yang ingin dicapai dalam setahun. Rencana aksi adalah langkah untuk mencapainya dalam setiap periode."),
        ("Apakah rencana aksi bisa diubah setelah diisi?", "Bisa. Peraturan BKN 2/2026 membolehkan rencana aksi disesuaikan selama pelaksanaan kinerja sesuai kebutuhan. Bicarakan dulu dengan atasan agar penilaiannya tetap sejalan."),
        ("Berapa jumlah rencana aksi untuk satu RHK?", "Tidak ada angka baku. Satu langkah yang jelas untuk setiap periode sudah cukup, asalkan ada hasil dan buktinya."),
        ("Apa contoh bukti dukung rencana aksi?", "Laporan, berita acara, notulen, daftar hadir, foto kegiatan, atau tangkapan layar sistem. Pilih yang paling langsung menunjukkan hasil kerja Anda."),
        ("Bagaimana bila target tidak bisa dibagi rata?", "Ubah angka target di tabel sesuai jadwal kerja yang sebenarnya. Misalnya, bila pengujian aplikasi baru dimulai triwulan II, target triwulan I bisa dikosongkan."),
        ("Apakah rencana aksi ini langsung masuk ke e-Kinerja?", "Tidak. Pangkatku tidak terhubung ke e-Kinerja. Salin teksnya lalu tempelkan di e-Kinerja atau aplikasi kinerja instansi Anda.")])}
{sumber("bkn2_2026", "permenpan6", "skpbkn", "renaksidki", "panduanekin")}</section>"""
    return {"slug": "rencana-aksi-e-kinerja/", "judul": "Contoh Rencana Aksi SKP 2027 dan Cara Isi di e-Kinerja BKN | Pangkatku",
            "desk": f"Contoh isian rencana aksi SKP per triwulan dan bulanan untuk {len(JABATAN)} jabatan: guru, perawat, bidan, pranata komputer, pelaksana. Ada target dan bukti dukung, tinggal salin.",
            "jenis": "alat", "alat": alat, "isi": isi}


def h_harian(akar):
    alat = f"""
<section class="alat alat-tunggal alat-harian" data-alat="harian" aria-labelledby="judul">
  <div class="alat-kepala"><h1 id="judul">Laporan harian ASN</h1>
  <p class="lede">Catat aktivitas harian per rencana hasil kerja, lalu rekap per bulan untuk mengisi realisasi rencana aksi dan bukti dukung. Bisa disalin, diunduh sebagai CSV, atau dicetak beserta tanda tangan atasan.</p></div>
  <div class="harian-atas">
    <form class="isian harian-form" autocomplete="off" onsubmit="return false">
      <div class="medan"><label for="h-jabatan">Jabatan</label><select id="h-jabatan"></select></div>
      <div class="harian-waktu">
        <div class="medan"><label for="h-tgl">Tanggal</label><input id="h-tgl" type="date"></div>
        <div class="medan"><label for="h-mulai">Mulai</label><input id="h-mulai" type="time" step="300"></div>
        <div class="medan"><label for="h-selesai">Selesai</label><input id="h-selesai" type="time" step="300"></div>
      </div>
      <div class="medan"><label for="h-rhk">Terkait rencana hasil kerja</label><select id="h-rhk"></select></div>
      <div class="medan"><label for="h-uraian">Uraian aktivitas</label><input id="h-uraian" type="text" maxlength="300" placeholder="Contoh: Menguji kerentanan aplikasi kepegawaian">
        <div class="chip-wadah" role="group" aria-label="Saran uraian aktivitas"></div></div>
      <div class="medan"><label for="h-hasil">Hasil atau keluaran <span class="opsional">(boleh dikosongkan)</span></label><input id="h-hasil" type="text" maxlength="200" placeholder="Contoh: 1 laporan hasil uji"></div>
      <p class="peringatan" data-galat role="alert" hidden></p>
      <div class="tombol-baris"><button type="button" class="tombol tombol-utama h-simpan">Tambah aktivitas</button><button type="button" class="tombol tombol-teks h-batal" hidden>Batal mengubah</button></div>
    </form>
    <div class="harian-hari"><h2 class="harian-judul-hari">Aktivitas</h2><ol class="harian-daftar"></ol><p class="harian-total"></p></div>
  </div>
  <div class="harian-rekap">
    <div class="rekap-kepala"><h2>Rekap bulanan</h2>
      <div class="pasang"><label class="sr" for="h-bulan">Bulan</label><select id="h-bulan"></select><label class="sr" for="h-tahun">Tahun</label><input id="h-tahun" type="number" inputmode="numeric" min="2023" max="2100"></div></div>
    <div class="rekap-isi"></div>
    <div class="tombol-baris"><button type="button" class="tombol tombol-utama salin-rekap">Salin rekap</button><button type="button" class="tombol unduh-csv">Unduh CSV</button><button type="button" class="tombol cetak-harian">Cetak laporan bulanan</button></div>
  </div>
  <details class="per-tahun identitas"><summary>Identitas untuk laporan cetak</summary><div class="isian isian-baris profil-isian"></div></details>
  <div class="cadangan"><p>Catatan tersimpan di peramban perangkat ini dan tidak dikirim ke server. Unduh cadangan secara berkala agar tidak hilang.</p>
    <div class="tombol-baris"><button type="button" class="tombol unduh-cadangan">Unduh cadangan</button><label class="tombol">Pulihkan dari cadangan<input type="file" class="pulihkan sr" accept=".json,application/json"></label></div>
    <p class="cadangan-info bantu" role="status"></p></div>
  <div class="lembar-cetak"></div>
</section>"""
    isi = f"""
{DUKUNG}
<section><h2>Menulis uraian aktivitas yang baik</h2>
<ul>
<li>Mulai dengan kata kerja dan sebut objeknya, misalnya "menyusun laporan uji kerentanan aplikasi kepegawaian".</li>
<li>Catat hasil yang bisa dibuktikan: jumlah dokumen, berita acara, atau tangkapan layar.</li>
<li>Kaitkan setiap aktivitas dengan rencana hasil kerja agar rekap bulanan langsung menjadi bahan realisasi <a href="{akar}rencana-aksi-e-kinerja/">rencana aksi</a>.</li>
<li>Isi jam mulai dan selesai apa adanya. Aktivitas yang jamnya bertumpang akan ditandai.</li>
</ul>
<p>Sebagian instansi meminta catatan aktivitas harian, misalnya untuk perhitungan tunjangan. Bila instansi Anda tidak memintanya, catatan harian tetap berguna sebagai bahan realisasi dan bukti dukung di akhir periode.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Di mana catatan saya disimpan?", "Di penyimpanan peramban perangkat Anda, bukan di server. Catatan hilang bila data situs dihapus, jadi unduh cadangan secara berkala."),
        ("Bisakah dipakai di ponsel dan komputer sekaligus?", "Catatan tidak tersinkron otomatis. Unduh cadangan di satu perangkat, lalu pulihkan di perangkat lain."),
        ("Apakah format cetaknya resmi?", "Bukan format resmi. Sesuaikan dengan format yang diminta instansi Anda. Rekap juga bisa disalin atau diunduh sebagai CSV untuk diolah di Excel.")])}
{sumber("permenpan6")}</section>"""
    return {"slug": "laporan-harian-asn/", "judul": "Laporan Harian ASN: Catat Aktivitas, Rekap Bulanan, dan Cetak | Pangkatku",
            "desk": "Catat aktivitas harian PNS dan PPPK per rencana hasil kerja, hitung jam kerja, lalu rekap dan cetak laporan bulanan untuk e-Kinerja. Catatan tersimpan di perangkat Anda.",
            "jenis": "alat", "alat": alat, "isi": isi}


# ---------------------------------------------------------------- daftar periksa berkas kepegawaian
INFO_LAYANAN = {
    "kp": {"h1": "Syarat dan berkas kenaikan pangkat PNS",
           "judul": "Syarat Kenaikan Pangkat PNS: Reguler, Fungsional, Struktural, dan Penyesuaian Ijazah | Pangkatku",
           "desk": "Daftar periksa syarat dan berkas kenaikan pangkat PNS reguler, jabatan fungsional, struktural, dan penyesuaian ijazah (KPPI) menurut aturan BKN terbaru. Centang yang sudah siap, lalu cetak.",
           "lede": "Pilih jenis kenaikan pangkat dan situasi Anda. Daftar menampilkan syarat dan berkas yang relevan, dan centang Anda tersimpan di perangkat ini.",
           "faq": [("Berapa kali usul kenaikan pangkat dalam setahun?", "Sejak 1 Oktober 2025, periode kenaikan pangkat ada 12 kali setahun, setiap tanggal 1 (Peraturan BKN 4/2025)."),
                   ("Apakah PNS bisa mengusulkan kenaikan pangkat sendiri?", "Tidak. Usul diajukan pejabat pembina kepegawaian melalui unit kepegawaian instansi lewat SIASN, lalu BKN memberi pertimbangan teknis."),
                   ("Apa beda pencantuman gelar dan kenaikan pangkat penyesuaian ijazah?", "Pencantuman gelar hanya mencatat gelar tanpa mengubah golongan. Kenaikan pangkat penyesuaian ijazah (KPPI) menaikkan golongan sesuai ijazah.")]},
    "pensiun": {"h1": "Syarat dan berkas pensiun PNS",
                "judul": "Syarat Berkas Pensiun PNS: Batas Usia, Janda/Duda, dan Atas Permintaan Sendiri | Pangkatku",
                "desk": "Daftar periksa berkas usul pensiun PNS karena batas usia, pensiun janda atau duda, dan atas permintaan sendiri menurut Peraturan BKN 2/2018, termasuk DPCP dan surat pernyataan.",
                "lede": "Pilih jenis pensiun dan situasi Anda, lalu centang berkas yang sudah siap. Daftar bisa dicetak untuk dibawa ke unit kepegawaian.",
                "faq": [("Kapan berkas pensiun mulai disiapkan?", "Sekitar 15 bulan sebelum batas usia pensiun, BKN menyampaikan daftar nominatif dan DPCP kepada instansi. Mulailah menyiapkan dokumen pendukung sejak saat itu."),
                        ("Apa itu DPCP?", "Data perorangan calon penerima pensiun, dokumen utama usul pensiun yang dicocokkan dengan dokumen pendukung lalu ditandatangani."),
                        ("Kapan saya mencapai batas usia pensiun?", "Hitung tanggal pensiun dan perkiraan pensiun pokok di <a href=\"{akar}pensiun-pns/\">kalkulator pensiun</a>.")]},
    "mutasi": {"h1": "Syarat dan berkas mutasi PNS",
               "judul": "Syarat Mutasi PNS Pindah Instansi dan Berkasnya | Pangkatku",
               "desk": "Daftar periksa syarat dan berkas mutasi PNS antar-kabupaten/kota, antarprovinsi, dan antara instansi daerah dan pusat menurut Peraturan BKN 5/2019.",
               "lede": "Centang berkas yang sudah siap. Label di samping berkas menunjukkan dokumen yang disiapkan instansi asal atau instansi penerima.",
               "faq": [("Siapa yang menetapkan mutasi?", "Gubernur untuk mutasi antar-kabupaten/kota dalam satu provinsi, Menteri Dalam Negeri untuk mutasi antarprovinsi, dan Kepala BKN untuk mutasi antara instansi daerah dan pusat, masing-masing setelah pertimbangan teknis BKN."),
                       ("Berapa lama sekali PNS bisa dimutasi?", "Mutasi dilakukan paling singkat 2 tahun dan paling lama 5 tahun sekali (Pasal 2 ayat 3 Peraturan BKN 5/2019).")]},
    "cuti": {"h1": "Syarat dan berkas cuti PNS",
             "judul": "Syarat Cuti PNS dan Lampirannya: Tahunan, Sakit, Melahirkan, Alasan Penting | Pangkatku",
             "desk": "Daftar periksa syarat dan lampiran cuti PNS: cuti tahunan, besar, sakit, melahirkan, karena alasan penting, dan di luar tanggungan negara.",
             "lede": "Pilih jenis cuti dan situasi Anda untuk melihat syarat dan lampiran yang perlu disiapkan.",
             "faq": [("Apakah cuti sakit satu hari tetap perlu surat dokter?", "Ya. Sejak PP 17/2020, PNS yang sakit, termasuk satu hari, mengajukan cuti sakit secara tertulis dengan melampirkan surat keterangan dokter."),
                     ("Di mana membuat formulir cuti?", "Formulir permintaan cuti bisa dibuat di <a href=\"https://urusanku.id/suratku/formulir-cuti-asn/\" target=\"_blank\" rel=\"noopener\">Suratku</a>, dan lama cuti dalam hari kerja bisa dihitung dengan <a href=\"https://urusanku.id/suratku/kalkulator-cuti-asn/\" target=\"_blank\" rel=\"noopener\">kalkulator cuti</a>.")]},
    "gelar": {"h1": "Syarat dan berkas pencantuman gelar ASN",
              "judul": "Syarat Pencantuman Gelar ASN Menurut SE BKN 3/2025 | Pangkatku",
              "desk": "Daftar periksa syarat dan berkas pencantuman gelar akademik atau vokasi bagi ASN menurut SE Kepala BKN 3/2025, beserta bedanya dengan kenaikan pangkat penyesuaian ijazah.",
              "lede": "Centang syarat dan berkas yang sudah siap. SE Kepala BKN 3/2025 tidak memuat daftar berkas, jadi butir yang ditandai berasal dari kebiasaan unit kepegawaian.",
              "faq": [("Apakah pencantuman gelar menaikkan golongan?", "Tidak. Untuk naik golongan karena ijazah, gunakan <a href=\"{akar}syarat-kenaikan-pangkat/#kppi\">kenaikan pangkat penyesuaian ijazah</a>."),
                      ("Kapan sebaiknya mengusulkan pencantuman gelar?", "Bila sekaligus memenuhi syarat kenaikan pangkat, usulkan pencantuman gelar lebih dulu sesuai linimasa sebelum periode kenaikan pangkat.")]},
}


def alat_berkas(h1, lede, layanan):
    return f"""
<section class="alat alat-tunggal alat-berkas" data-alat="berkas" data-layanan="{layanan}" aria-labelledby="judul">
  <div class="alat-kepala"><h1 id="judul">{h1}</h1><p class="lede">{lede}</p></div>
  <h2 class="b-judul-cetak"></h2>
  <div class="berkas-pilih">
    <div class="medan"><label for="b-layanan">Layanan</label><select id="b-layanan"></select></div>
    <div class="segmen b-varian" role="radiogroup" aria-label="Jenis layanan"></div>
  </div>
  <p class="b-ringkas bantu"></p>
  <div class="berkas-isi">
    <fieldset class="b-situasi"><legend>Situasi Anda</legend><p class="bantu">Centang yang sesuai agar berkas tambahan ikut tampil.</p><div class="b-kondisi"></div></fieldset>
    <div class="b-daftar">
      <div class="b-kemajuan" aria-live="polite"></div>
      <h3>Syarat</h3><ul class="b-syarat b-cek"></ul>
      <h3>Berkas</h3><ul class="b-berkas b-cek"></ul>
      <form class="b-tambah"><label class="sr" for="b-tambah">Tambah berkas lain</label><input id="b-tambah" type="text" maxlength="160" placeholder="Tambah berkas yang diminta unit kepegawaian Anda"><button type="submit" class="tombol">Tambah</button></form>
      <div class="b-info"></div>
      <div class="tombol-baris"><button type="button" class="tombol tombol-utama b-cetak">Cetak daftar</button><button type="button" class="tombol b-salin">Salin daftar</button><button type="button" class="tombol tombol-teks b-atur-ulang">Hapus centang</button></div>
    </div>
  </div>
  <p class="b-catatan">{DB.CATATAN}</p>
</section>"""


def _syarat_html(v):
    return "<ul>" + "".join(f"<li>{html.escape(x['t'])}</li>" for x in v["syarat"]) + "</ul>"


def _berkas_html(v):
    out = []
    for b in v["berkas"]:
        k = b.get("k")
        syarat = ""
        if k:
            ks = k if isinstance(k, list) else [k]
            bag = [("bila tidak " if x.startswith("!") else "bila ") + DB.KONDISI[x.lstrip("!")][0].lower() + DB.KONDISI[x.lstrip("!")][1:] for x in ks]
            syarat = " (" + " atau ".join(bag).replace("bila tidak dinyatakan hilang", "kecuali bila dinyatakan hilang") + ")"
        tag = f' <span class="label-kecil">{html.escape(b["dari"])}</span>' if b.get("dari") else ""
        tag += ' <span class="label-kecil">sering diminta instansi</span>' if b.get("umum") else ""
        out.append(f"<li>{html.escape(b['t'])}{html.escape(syarat)}{tag}</li>")
    return "<ul>" + "".join(out) + "</ul>"


def h_berkas_layanan(lid):
    L = next(x for x in DB.LAYANAN if x["id"] == lid)
    I = INFO_LAYANAN[lid]

    def fn(akar):
        alat = alat_berkas(I["h1"], I["lede"], lid)
        bagian = ""
        for v in L["varian"]:
            judul = v.get("judul") or L["nama"]
            info = "".join(f"<p>{html.escape(x['t'])}</p>" for x in v["info"])
            bagian += f"""<section id="{v['id']}-rinci"><h2>{judul}</h2><p>{html.escape(v['ringkas'])}</p>
<div class="dua-kolom"><div><h3>Syarat</h3>{_syarat_html(v)}</div><div><h3>Berkas</h3>{_berkas_html(v)}</div></div>{info}</section>
"""
        lain = "".join(f'<li><a href="{akar}{x["slug"]}">{INFO_LAYANAN[x["id"]]["h1"]}</a></li>' for x in DB.LAYANAN if x["id"] != lid)
        kunci = []
        for v in L["varian"]:
            for k in v["sumber"]:
                if k not in kunci:
                    kunci.append(k)
        isi = f"""
{DUKUNG}
{bagian}
<section><h2>Pertanyaan umum</h2>{faq([(q, a.replace("{akar}", akar)) for q, a in I["faq"]])}</section>
<section><h2>Daftar periksa lainnya</h2><ul>{lain}<li><a href="{akar}berkas-kepegawaian/">Semua daftar periksa berkas kepegawaian</a></li></ul>
<p class="bantu">{DB.CATATAN}</p>
{sumber(*kunci)}</section>"""
        return {"slug": L["slug"], "judul": I["judul"], "desk": I["desk"], "jenis": "alat", "alat": alat, "isi": isi}
    fn.__name__ = "h_berkas_" + lid
    return fn


def h_berkas(akar):
    alat = alat_berkas("Daftar periksa berkas kepegawaian", "Syarat dan berkas untuk kenaikan pangkat, pensiun, mutasi, cuti, dan pencantuman gelar. Pilih layanan dan situasi Anda, centang yang sudah siap, lalu cetak atau salin daftarnya.", "kp")
    daftar = "".join(f'<li><a href="{akar}{L["slug"]}"><b>{INFO_LAYANAN[L["id"]]["h1"]}</b></a>: {", ".join(v["nama"].lower() for v in L["varian"])}.</li>' for L in DB.LAYANAN)
    isi = f"""
{DUKUNG}
<section><h2>Daftar per layanan</h2><ul>{daftar}</ul></section>
<section><h2>Tips menyiapkan berkas</h2>
<ul>
<li>Mutakhirkan data di SIASN lebih dulu. BKN sudah menjalankan kenaikan pangkat reguler otomatis dan penetapan pensiun otomatis untuk sebagian PNS, sehingga data yang keliru bisa menunda layanan.</li>
<li>Kirim SKP dari e-Kinerja ke SIASN sebelum usul kenaikan pangkat.</li>
<li>Simpan pindaian setiap SK dalam satu folder dengan nama berkas yang jelas, misalnya jenis SK dan tanggalnya, agar mudah diunggah ulang.</li>
<li>Tanyakan batas waktu usul ke unit kepegawaian. Periode kenaikan pangkat kini ada setiap bulan, tetapi tiap instansi punya jadwal penerimaan berkas sendiri.</li>
</ul></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Apakah daftar ini resmi?", "Bukan. Daftar dirangkum dari peraturan dan pedoman BKN yang dicantumkan di setiap halaman. Ikuti daftar dari unit kepegawaian instansi Anda bila berbeda."),
        ("Mengapa unit kepegawaian meminta berkas yang berbeda?", "Sebagian dokumen sudah tersimpan di SIASN sehingga tidak perlu diunggah ulang, dan instansi bisa menambah persyaratan sesuai kebijakannya. Tambahkan berkas itu sebagai butir sendiri di daftar."),
        ("Apakah centang saya tersimpan?", "Ya, di peramban perangkat ini saja dan tidak dikirim ke server.")])}
{sumber("bkn2_2025", "se16", "sedeputi2025", "kppi", "bkn2_2018", "lkjbkn2025", "bkn5_2019", "bkn24_2017", "se3_2025")}</section>"""
    return {"slug": "berkas-kepegawaian/", "judul": "Daftar Periksa Syarat Berkas Kepegawaian PNS: Kenaikan Pangkat, Pensiun, Mutasi, Cuti | Pangkatku",
            "desk": "Daftar periksa syarat dan berkas layanan kepegawaian PNS: kenaikan pangkat, pensiun, mutasi, cuti, dan pencantuman gelar, disaring menurut situasi Anda. Bisa dicetak dan disalin.",
            "jenis": "alat", "alat": alat, "isi": isi}


# ---------------------------------------------------------------- pohon kinerja
def h_pohon(akar):
    alat = f"""
<section class="alat alat-tunggal alat-pohon" data-alat="pohon" aria-labelledby="judul">
  <div class="alat-kepala"><h1 id="judul">Pohon kinerja dan cascading</h1>
  <p class="lede">Susun penjabaran kinerja dari sasaran perangkat daerah sampai rencana hasil kerja pegawai, lengkap dengan indikator, target, dan pola cascading. Hasilnya bisa dicetak sebagai bagan atau matriks, dan setiap kinerja bisa disalin ke SKP.</p></div>
  <div class="pohon-atas">
    <div class="medan p-judul"><label for="p-judul">Judul pohon</label><input id="p-judul" type="text" maxlength="160" placeholder="Misalnya Pohon kinerja Dinas Kesehatan"></div>
    <div class="medan p-tahun"><label for="p-tahun">Tahun</label><input id="p-tahun" type="number" inputmode="numeric" min="2020" max="2100"></div>
    <div class="tombol-baris"><button type="button" class="tombol p-contoh">Muat contoh</button><button type="button" class="tombol tombol-teks p-baru">Mulai dari kosong</button></div>
  </div>
  <div class="p-tab" role="tablist" aria-label="Tampilan">
    <button type="button" role="tab" data-tab="susun" aria-selected="true" aria-controls="p-panel-susun" id="p-tab-susun">Susun</button>
    <button type="button" role="tab" data-tab="bagan" aria-selected="false" aria-controls="p-panel-bagan" id="p-tab-bagan" tabindex="-1">Bagan</button>
    <button type="button" role="tab" data-tab="matriks" aria-selected="false" aria-controls="p-panel-matriks" id="p-tab-matriks" tabindex="-1">Matriks</button>
  </div>
  <div data-panel="susun" id="p-panel-susun" role="tabpanel" aria-labelledby="p-tab-susun">
    <p class="pohon-ringkas bantu" aria-live="polite"></p>
    <div class="pohon-susun"><nav class="pohon-wadah" aria-label="Daftar kinerja"><ul class="pohon-daftar"></ul></nav><form class="pohon-ubah isian" autocomplete="off" onsubmit="return false"></form></div>
  </div>
  <div data-panel="bagan" id="p-panel-bagan" role="tabpanel" aria-labelledby="p-tab-bagan" hidden>
    <div class="bagan-alat"><div class="medan"><label for="p-cabang">Tampilkan mulai dari</label><select id="p-cabang"></select></div>
    <div class="tombol-baris"><button type="button" class="tombol tombol-utama p-cetak-bagan">Cetak bagan</button><button type="button" class="tombol p-unduh-svg">Unduh gambar SVG</button></div></div>
    <div class="bagan-wadah"></div>
  </div>
  <div data-panel="matriks" id="p-panel-matriks" role="tabpanel" aria-labelledby="p-tab-matriks" hidden>
    <div class="tombol-baris"><button type="button" class="tombol tombol-utama p-salin-matriks">Salin tabel</button><button type="button" class="tombol p-csv">Unduh CSV</button><button type="button" class="tombol p-cetak-matriks">Cetak matriks</button></div>
    <div class="tabel-wadah"><table class="matriks"></table></div>
  </div>
  <div class="cadangan"><p>Pohon tersimpan di peramban perangkat ini. Unduh berkasnya untuk cadangan atau untuk dibuka rekan di perangkat lain.</p>
    <div class="tombol-baris"><button type="button" class="tombol p-unduh-json">Unduh berkas pohon</button><label class="tombol">Buka berkas pohon<input type="file" class="p-pulihkan sr" accept=".json,application/json"></label></div>
    <p class="p-info bantu" role="status"></p></div>
</section>"""
    tingkat = [("Kepala daerah", "Strategis daerah"), ("Kepala perangkat daerah", "Strategis bidang urusan"), ("Administrator (eselon III)", "Taktis: outcome antara"),
               ("Pengawas (eselon IV) dan jabatan fungsional", "Operasional: outcome langsung dan output aktivitas")]
    isi = f"""
{DUKUNG}
<section><h2>Apa itu pohon kinerja</h2>
<p>Pohon kinerja adalah alat bantu organisasi untuk mengawal logika sebab-akibat antara hasil yang ingin dicapai dan kinerja yang mendukungnya. PermenPAN-RB 89/2021 menyusunnya dalam lima tahap:</p>
<ol><li>Menentukan hasil (outcome) yang akan dijabarkan.</li><li>Menentukan faktor kunci keberhasilannya.</li><li>Menguraikan faktor kunci itu sampai kondisi yang paling operasional.</li><li>Merumuskan indikator kinerja.</li><li>Menerjemahkan pohon kinerja ke dalam perencanaan dan kinerja setiap jabatan.</li></ol>
<p>Kerjakan tahapnya berurutan tanpa melompat. Satu pohon sebaiknya menjabarkan satu outcome, dan indikatornya memenuhi kriteria SMART: spesifik, terukur, dapat dicapai, relevan, dan berbatas waktu.</p></section>
<section><h2>Tingkat kinerja di pemerintah daerah</h2>
<div class="tabel-wadah"><table><thead><tr><th>Jabatan</th><th>Tingkat kinerja</th></tr></thead><tbody>{"".join(f"<tr><td>{a}</td><td>{b}</td></tr>" for a, b in tingkat)}</tbody></table></div>
<p>Pemilik kinerja di bawah pengawas, yaitu pejabat fungsional dan pelaksana, menurunkannya menjadi rencana hasil kerja dalam SKP. Kinerja induknya menjadi "rencana hasil kerja atasan yang diintervensi". Bila sebuah outcome antara juga menjadi kinerja organisasi lain, catat sebagai kinerja lintas unit (crosscutting).</p></section>
<section><h2>Cascading langsung dan tidak langsung</h2>
<div class="dua-kolom"><div><h3>Langsung (direct)</h3><p>Anggota tim mendapat sasaran yang sama dengan pimpinannya dan berkontribusi langsung. Pembagiannya bisa menurut aspek atau tahapan, menurut wilayah, atau dengan membagi beban target kuantitatif. Contoh: target 12 aplikasi diuji dibagi dua orang, masing-masing 6 aplikasi.</p></div>
<div><h3>Tidak langsung (non-direct)</h3><p>Kinerja tim belum berkontribusi langsung pada kinerja atasan. Pendekatan layanan cocok untuk unit pendukung seperti kesekretariatan. Pendekatan output menetapkan output utama beserta tahapan (milestone) yang menghasilkannya.</p></div></div>
<p>Setelah pohon selesai, salin rencana hasil kerja pegawai ke <a href="{akar}contoh-skp/">contoh SKP</a>, lalu turunkan menjadi <a href="{akar}rencana-aksi-e-kinerja/">rencana aksi</a>.</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Apakah harus dimulai dari kepala daerah?", "Tidak. Pohon bisa dimulai dari kinerja kepala perangkat daerah, kepala bidang, atau ketua tim, sesuai bagian yang sedang Anda susun."),
        ("Bagaimana membagikan pohon ke rekan?", "Unduh berkas pohon, lalu kirimkan. Rekan membukanya dengan tombol Buka berkas pohon di halaman ini. Bagan juga bisa diunduh sebagai gambar SVG."),
        ("Apakah data pohon dikirim ke server?", "Tidak. Pohon disimpan di peramban perangkat Anda.")])}
{sumber("permenpan89", "ikubkn", "permenpan6")}</section>"""
    return {"slug": "pohon-kinerja/", "judul": "Pohon Kinerja dan Cascading SKP: Susun, Bagan, dan Matriks | Pangkatku",
            "desk": "Susun pohon kinerja dan cascading dari sasaran perangkat daerah sampai rencana hasil kerja pegawai sesuai PermenPAN-RB 89/2021, lalu cetak bagan, matriks, dan salin ke SKP.",
            "jenis": "alat", "alat": alat, "isi": isi}


def h_predikat(akar):
    seg = lambda nama: "".join(f'<label><input type="radio" name="{nama}" value="{v}"{" checked" if v == "sesuai" else ""}><span>{t}</span></label>' for v, t in [("atas", "Di atas"), ("sesuai", "Sesuai"), ("bawah", "Di bawah")])
    org = "".join(f'<option value="{v}"{" selected" if v == "baik" else ""}>{t}</option>' for v, t in [("istimewa", "Istimewa"), ("baik", "Baik"), ("bp", "Butuh Perbaikan (Cukup)"), ("kurang", "Kurang"), ("sk", "Sangat Kurang")])
    alat = f"""
<section class="alat alat-predikat" data-alat="predikat" aria-labelledby="judul">
  <div class="alat-kepala"><h1 id="judul">Predikat kinerja pegawai dan kurva distribusi</h1>
  <p class="lede">Tentukan predikat kinerja dari rating hasil kerja dan perilaku kerja, lalu cek apakah sebaran predikat satu unit kerja sudah sesuai pola distribusi menurut predikat kinerja organisasi.</p></div>
  <div class="pk-satu">
    <h2 class="pk-subjudul">Predikat satu pegawai</h2>
    <fieldset class="medan"><legend>Rating hasil kerja terhadap ekspektasi</legend><div class="segmen">{seg("pk-hasil")}</div></fieldset>
    <fieldset class="medan"><legend>Rating perilaku kerja terhadap ekspektasi</legend><div class="segmen">{seg("pk-perilaku")}</div></fieldset>
    <p class="bantu">Atau pilih langsung kotaknya di kuadran kinerja:</p>
    <div class="pk-kuadran"></div>
  </div>
  <div class="hasil hasil-predikat" aria-live="polite"></div>
  <div class="pk-tim">
    <h2 class="pk-subjudul">Sebaran predikat satu unit kerja</h2>
    <div class="isian isian-baris">
      <div class="medan"><label for="pk-org">Predikat kinerja organisasi</label><select id="pk-org" aria-describedby="pk-org-b">{org}</select><p class="bantu" id="pk-org-b"></p></div>
      <div class="medan"><label for="pk-unit">Unit kerja (opsional)</label><input id="pk-unit" type="text" maxlength="120" placeholder="Contoh: Bidang Persandian"></div>
      <div class="medan"><label for="pk-periode">Periode</label><input id="pk-periode" type="text" maxlength="60"></div>
    </div>
    <div class="pk-daftar" role="list" aria-label="Daftar pegawai"></div>
    <div class="tombol-baris"><button type="button" class="tombol pk-tambah">Tambah pegawai</button><button type="button" class="tombol tombol-teks pk-tambah5">Tambah 5 baris</button></div>
    <div class="pk-rekap" aria-live="polite"></div>
    <div class="tombol-baris"><button type="button" class="tombol tombol-utama pk-cetak">Cetak rekap</button><button type="button" class="tombol pk-salin">Salin rekap</button><button type="button" class="tombol tombol-teks pk-kosong">Kosongkan daftar</button></div>
    <p class="bantu">Nama cukup inisial bila perangkat dipakai bersama. Daftar tersimpan di peramban perangkat ini saja.</p>
  </div>
  <div class="lembar-cetak" aria-hidden="true"></div>
</section>"""
    isi = f"""
{DUKUNG}
<section><h2>Kuadran kinerja</h2>
<p>Pejabat penilai kinerja menetapkan dua rating: hasil kerja dan perilaku kerja, masing-masing di atas, sesuai, atau di bawah ekspektasi. Gabungan keduanya menentukan predikat kinerja pegawai.</p>
<div class="tabel-wadah"><table><thead><tr><th>Rating hasil kerja</th><th>Perilaku di bawah ekspektasi</th><th>Perilaku sesuai ekspektasi</th><th>Perilaku di atas ekspektasi</th></tr></thead><tbody>
<tr><th scope="row">Di atas ekspektasi</th><td>Butuh Perbaikan</td><td>Baik</td><td>Sangat Baik</td></tr>
<tr><th scope="row">Sesuai ekspektasi</th><td>Kurang/misconduct</td><td>Baik</td><td>Baik</td></tr>
<tr><th scope="row">Di bawah ekspektasi</th><td>Sangat Kurang</td><td>Butuh Perbaikan</td><td>Butuh Perbaikan</td></tr></tbody></table></div>
<p>Predikat menentukan angka kredit jabatan fungsional: Sangat Baik 150%, Baik 100%, Butuh Perbaikan 75%, Kurang 50%, dan Sangat Kurang 25% dari koefisien tahunan. Hitung angkanya di <a href="{akar}konversi-angka-kredit/">konversi angka kredit</a>.</p></section>
<section><h2>Tiga tahap penetapan predikat</h2>
<ol><li><b>Menetapkan capaian kinerja organisasi</b> dalam predikat Istimewa, Baik, Butuh Perbaikan (Cukup), Kurang, atau Sangat Kurang. Capaian periodik dinilai dari rencana aksi dan target periodik.</li>
<li><b>Menetapkan pola distribusi</b> predikat kinerja pegawai berdasarkan capaian kinerja organisasi tersebut.</li>
<li><b>Menetapkan predikat kinerja pegawai</b> dengan mempertimbangkan kontribusi tiap pegawai terhadap kinerja organisasi.</li></ol>
<p>Predikat kinerja organisasi dan distribusi predikat pegawai dituangkan dalam format penetapan yang ditandatangani pimpinan yang berwenang.</p></section>
<section><h2>Panduan pola distribusi</h2>
<div class="tabel-wadah"><table><thead><tr><th>Predikat organisasi</th><th>Pola predikat pegawai</th></tr></thead><tbody>
<tr><td>Istimewa</td><td>Sebagian besar, paling banyak 70%, Sangat Baik. Pegawai lain dapat Baik, Butuh Perbaikan, Kurang/misconduct, atau Sangat Kurang.</td></tr>
<tr><td>Baik</td><td>Sebagian besar, paling banyak 70%, Baik. Sangat Baik paling banyak 20%. Pegawai lain dapat Butuh Perbaikan, Kurang/misconduct, atau Sangat Kurang.</td></tr>
<tr><td>Butuh Perbaikan (Cukup)</td><td>Paling sedikit 60% Butuh Perbaikan. Sangat Baik paling banyak 10%. Pegawai lain dapat Baik, Kurang/misconduct, atau Sangat Kurang.</td></tr>
<tr><td>Kurang</td><td>Paling sedikit 60% Kurang/misconduct dan paling sedikit 10% Butuh Perbaikan. Sangat Baik paling banyak 10%. Pegawai lain dapat Baik atau Sangat Kurang.</td></tr>
<tr><td>Sangat Kurang</td><td>Paling sedikit 60% Sangat Kurang dan paling sedikit 10% Kurang/misconduct dan/atau Butuh Perbaikan. Pegawai lain dapat Baik; tidak ada yang Sangat Baik.</td></tr></tbody></table></div>
<p>Kalkulator ini membulatkan batas paling banyak ke bawah dan batas paling sedikit ke atas. Contoh: unit dengan 12 pegawai dan predikat organisasi Baik dapat memberi Sangat Baik kepada paling banyak 2 orang (20% dari 12 = 2,4) dan Baik kepada paling banyak 8 orang (70% dari 12 = 8,4).</p></section>
<section><h2>Pertanyaan umum</h2>{faq([
        ("Apakah pada organisasi Baik harus ada pegawai di bawah Baik?", "Bila pola diikuti apa adanya, Baik paling banyak 70% dan Sangat Baik paling banyak 20%, sehingga sekitar 10% pegawai berpredikat di bawah Baik. Pola ini disebut panduan yang menjadi pertimbangan pimpinan, jadi penerapannya mengikuti kebijakan instansi Anda."),
        ("Siapa yang menetapkan predikat kinerja organisasi?", "Pimpinan organisasi di atasnya, dengan dapat mempertimbangkan rekomendasi unit yang menangani perencanaan kinerja, kepegawaian, atau pengawasan."),
        ("Apakah penilaian periodik juga memakai pola ini?", "Ya. Evaluasi kinerja periodik, bulanan atau triwulanan sesuai kebijakan instansi, juga menetapkan predikat berdasarkan capaian kinerja organisasi periodik."),
        ("Apakah hasil kalkulator ini resmi?", "Tidak. Ini alat bantu untuk berdiskusi dan merencanakan. Penetapan predikat tetap dilakukan pejabat penilai kinerja di aplikasi e-Kinerja instansi.")])}
{sumber("permenpan6", "se3_2023", "sema3_2026", "modulbkn")}</section>"""
    return {"slug": "predikat-kinerja/", "judul": "Kalkulator Predikat Kinerja Pegawai dan Kurva Distribusi Predikat | Pangkatku",
            "desk": "Tentukan predikat kinerja ASN dari rating hasil kerja dan perilaku kerja, lalu cek sebaran predikat satu unit kerja terhadap pola distribusi menurut predikat kinerja organisasi.",
            "jenis": "alat", "alat": alat, "isi": isi}


def h_tentang(akar):
    isi = f"""<section><p>Pangkatku membantu PNS menghitung angka kredit, memperkirakan kenaikan pangkat dan jenjang, menghitung kenaikan gaji berkala, menghitung tanggal pensiun, membaca NIP, menyusun pohon kinerja, SKP, rencana aksi, dan laporan harian, menentukan predikat kinerja, menyiapkan berkas layanan kepegawaian, serta berlatih soal uji kompetensi dan ujian dinas.</p>
<p>Hitungan mengikuti peraturan yang dicantumkan di setiap halaman dan diperbarui bila aturan berubah. Hasilnya perkiraan untuk perencanaan, bukan penetapan resmi. Penetapan angka kredit, kenaikan pangkat, gaji, dan pensiun tetap dilakukan oleh pejabat yang berwenang, BKN, dan Taspen.</p>
<p>Pangkatku bukan situs resmi BKN atau instansi pemerintah mana pun. Pangkatku gratis dan tanpa iklan. Bila bermanfaat, Anda bisa <a href="{SAWERIA}" target="_blank" rel="noopener">mendukung lewat Saweria</a>. Huruf Archivo dipakai dengan lisensi SIL Open Font License.</p></section>"""
    return {"slug": "tentang/", "judul": "Tentang Pangkatku", "desk": "Pangkatku adalah kalkulator angka kredit, kenaikan pangkat, gaji berkala, dan pensiun PNS yang gratis.",
            "jenis": "artikel", "alat": kepala_artikel("Tentang Pangkatku", "Alat bantu karier PNS yang gratis dan tidak resmi."), "isi": isi}


def h_privasi(akar):
    isi = """<section><ul>
<li>Semua hitungan berjalan di perangkat Anda. NIP, tanggal lahir, golongan, angka kredit, catatan laporan harian, pohon kinerja, daftar predikat pegawai, centang daftar berkas, dan hasil latihan soal tidak dikirim ke server.</li>
<li>Berkas pengingat kalender (.ics) dibuat di perangkat Anda. Tautan Google Kalender hanya membawa judul umum dan tanggal acara ke Google bila Anda mengekliknya.</li>
<li>Isian terakhir disimpan di penyimpanan peramban perangkat Anda agar tidak perlu diketik ulang. Hapus data situs di pengaturan peramban untuk menghapusnya.</li>
<li>Situs ini dihosting di GitHub Pages, yang dapat mencatat alamat IP pengunjung untuk keamanan layanannya.</li>
<li>Untuk mengetahui jumlah pengunjung dan fitur yang paling sering dipakai, situs ini mencatat statistik anonim lewat GoatCounter tanpa cookie: alamat halaman, situs perujuk, jenis peramban, lebar layar, dan perkiraan negara (alamat IP tidak disimpan). Isian, berkas, dan hasil tidak ikut dikirim. Bila halaman gagal berjalan, pesan galat teknisnya dicatat tanpa isianmu. Kalau kamu menekan tombol suka atau mengirim masukan, pilihan dan tulisanmu disimpan bersama alamat halaman dan jenis perangkat di Google Sheets milik pembuat situs. Nama atau kontak hanya ada bila kamu menulisnya.</li>
</ul></section>"""
    return {"slug": "privasi/", "judul": "Privasi | Pangkatku", "desk": "Hitungan Pangkatku berjalan di perangkat Anda dan tidak dikirim ke server.",
            "jenis": "artikel", "alat": kepala_artikel("Privasi", "Ringkas: data Anda tetap di perangkat Anda."), "isi": isi}


HALAMAN = [h_beranda, h_konversi, h_tabel_ak, h_kgb, h_tabel_gaji, h_pensiun, h_nip, h_skp, h_predikat, h_pohon, h_rencana_aksi, h_harian, h_berkas] + [h_berkas_layanan(x["id"]) for x in DB.LAYANAN] + [h_uji_kompetensi, h_ujian_dinas, h_tentang, h_privasi]


def kaki(akar):
    alat = "".join(f'<li><a href="{akar}{s}">{n}</a></li>' for s, n in [("", "Kalkulator kenaikan pangkat"), ("konversi-angka-kredit/", "Konversi predikat ke angka kredit"),
                                                                        ("tabel-angka-kredit/", "Tabel kebutuhan angka kredit"), ("kenaikan-gaji-berkala/", "Kenaikan gaji berkala"),
                                                                        ("tabel-gaji-pns/", "Tabel gaji PNS 2026"), ("pensiun-pns/", "Kalkulator pensiun"), ("cek-nip/", "Arti NIP"), ("contoh-skp/", "Contoh SKP"), ("predikat-kinerja/", "Predikat kinerja dan kurva distribusi"), ("pohon-kinerja/", "Pohon kinerja dan cascading"),
                                                                        ("rencana-aksi-e-kinerja/", "Rencana aksi e-Kinerja"), ("laporan-harian-asn/", "Laporan harian ASN"),
                                                                        ("berkas-kepegawaian/", "Syarat berkas kepegawaian"), ("latihan-uji-kompetensi/", "Latihan uji kompetensi"), ("latihan-soal-ujian-dinas/", "Latihan ujian dinas")])
    info = "".join(f'<li><a href="{akar}{s}">{n}</a></li>' for s, n in [("tentang/", "Tentang"), ("privasi/", "Privasi")])
    sdr = "".join(f'<li><a href="{u}" target="_blank" rel="noopener">{n}: {d[0].lower() + d[1:]}</a></li>' for u, n, d in SAUDARA)
    return f"""
<footer class="kaki"><div class="kaki-dalam">
<div><h2>Pangkatku</h2><ul>{alat}</ul></div>
<div><h2>Alat lain</h2><ul>{sdr}</ul></div>
<div><h2>Info</h2><ul>{info}</ul><p>Gratis, tanpa iklan, dan bukan situs resmi pemerintah.</p><p><a href="{SAWERIA}" target="_blank" rel="noopener">Dukung di Saweria</a></p></div>
</div><p class="pembuat" style="margin:0;padding:6px 20px 26px;text-align:center;font-size:.92em">Bagian dari <a href="https://urusanku.id/">Urusanku</a>. <span style="white-space:nowrap">Created by <b>Rahmat Ridhatullah</b></span></p></footer>"""


def ld(h, url):
    d = [{"@context": "https://schema.org", "@type": "WebApplication" if h["jenis"] == "alat" else "WebPage", "name": h["judul"].split(" | ")[0].split(": ")[0],
          "url": url, "description": h["desk"], "inLanguage": "id"}]
    if h["jenis"] == "alat":
        d[0].update({"applicationCategory": "UtilitiesApplication", "operatingSystem": "Web, Android, iOS", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "IDR"}, "isAccessibleForFree": True})
    if h["slug"]:
        d.append({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Pangkatku", "item": SITUS},
            {"@type": "ListItem", "position": 2, "name": h["judul"].split(" | ")[0], "item": url}]})
    return json.dumps(d if len(d) > 1 else d[0], ensure_ascii=False)


def halaman(fn):
    akar = "../" * fn("")["slug"].count("/")
    h = fn(akar)
    url = SITUS + h["slug"]
    nav = "".join(f'<a href="{akar}{s}"{" aria-current=\"page\"" if s == h["slug"] else ""}>{n}</a>' for s, n in NAV)
    cfg = json.dumps({"akar": akar, "sw": f"{akar}sw.js"})
    return h["slug"], f"""<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(h["judul"])}</title>
<meta name="description" content="{html.escape(h["desk"])}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#17305C">
<link rel="icon" href="{akar}assets/img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="{akar}assets/img/ikon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="{akar}assets/img/ikon-180.png">
<link rel="manifest" href="{akar}manifest.webmanifest">
<link rel="preload" href="{akar}assets/fonts/archivo-narrow-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{akar}assets/fonts/archivo-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{akar}assets/css/style.css?v={V['css']}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Pangkatku">
<meta property="og:locale" content="id_ID">
<meta property="og:title" content="{html.escape(h["judul"].split(" | ")[0])}">
<meta property="og:description" content="{html.escape(h["desk"])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITUS}assets/img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{ld(h, url)}</script>
</head>
<body>
<a class="lewati" href="#isi-utama">Langsung ke isi</a>
<header class="kepala-situs"><a class="merek" href="{akar}">{LOGO}<span>Pangkatku</span></a><nav class="navigasi" aria-label="Menu utama">{nav}</nav></header>
<main id="isi-utama">
{h["alat"]}
<div class="isi">
{h["isi"]}
<section><h2>Alat gratis lainnya</h2>{saudara_html()}</section>
</div>
</main>
{kaki(akar)}
<script type="application/json" id="cfg">{cfg}</script>
<script type="module" src="{akar}assets/js/app.js?v={V['app']}"></script>
</body>
</html>
"""


def tanpa_versi(t):
    return re.sub(r"\?v=[0-9a-f]{10}", "", t)


def bangun():
    slugs, lastmod, berubah = [], {}, []
    try:
        lama = dict(re.findall(r"<loc>" + re.escape(SITUS) + r"([^<]*)</loc><lastmod>([^<]+)</lastmod>", baca("sitemap.xml")))
    except FileNotFoundError:
        lama = {}
    for fn in HALAMAN:
        slug, isi = halaman(fn)
        slugs.append(slug)
        p = slug + "index.html"
        # Halaman yang hanya berbeda ?v= dibiarkan: GitHub Pages mengabaikan ?v=, jadi tidak perlu diunggah ulang.
        if os.path.exists(os.path.join(AKAR, p)) and tanpa_versi(baca(p)) == tanpa_versi(isi):
            lastmod[slug] = lama.get(slug, HARI_INI)
            continue
        tulis(p, isi)
        lastmod[slug] = HARI_INI
        berubah.append(slug or "beranda")
    print("isi berubah:", ", ".join(berubah) or "tidak ada")
    a = "/pangkatku/"
    tulis("404.html", f"""<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Halaman tidak ditemukan | Pangkatku</title><meta name="robots" content="noindex"><link rel="icon" href="{a}assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="{a}assets/css/style.css?v={V['css']}"></head><body><header class="kepala-situs"><a class="merek" href="{a}">{LOGO}<span>Pangkatku</span></a></header>
<main class="isi" style="padding-top:56px"><h1>Halaman ini tidak ada</h1><p class="lede">Mungkin tautannya salah ketik atau halamannya sudah dipindah.</p>
<p><a class="tombol tombol-utama" href="{a}">Buka kalkulator kenaikan pangkat</a></p></main></body></html>
""")
    tulis("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          "".join(f"  <url><loc>{SITUS}{s}</loc><lastmod>{lastmod[s]}</lastmod></url>\n" for s in slugs) + "</urlset>\n")
    tulis("robots.txt", f"User-agent: *\nAllow: /\n\nSitemap: {SITUS}sitemap.xml\n")
    tulis("manifest.webmanifest", json.dumps({
        "name": "Pangkatku: angka kredit dan pangkat PNS", "short_name": "Pangkatku", "lang": "id",
        "description": "Hitung angka kredit, kenaikan pangkat, gaji berkala, dan pensiun PNS; susun SKP, rencana aksi, dan laporan harian; latihan soal uji kompetensi.", "start_url": "./", "scope": "./", "display": "standalone",
        "background_color": "#FFFFFF", "theme_color": "#17305C",
        "icons": [{"src": "assets/img/ikon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "assets/img/ikon-512.png", "sizes": "512x512", "type": "image/png"},
                  {"src": "assets/img/ikon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}, ensure_ascii=False, indent=2))
    inti = ["./", f"assets/css/style.css?v={V['css']}", "assets/img/favicon.svg", "manifest.webmanifest"] + [f"assets/js/{n}.js?v={V[n]}" for n in URUT] + \
        [f"assets/fonts/{f}" for f in sorted(os.listdir(os.path.join(AKAR, "assets/fonts")))]
    tulis("sw.js", baca("_src/sw.template.js").replace("__VERSI__", VERSI).replace("__INTI__", json.dumps(inti)))
    print(f"{len(slugs)} halaman, versi {VERSI}")


if __name__ == "__main__":
    bangun()
