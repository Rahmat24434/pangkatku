// Pohon kinerja dan cascading: penjabaran kinerja dari sasaran instansi sampai rencana hasil kerja pegawai.
// Tingkat strategis, taktis, dan operasional mengikuti contoh pemerintah daerah dalam PermenPAN-RB 89/2021;
// cascading langsung dan tidak langsung mengikuti pedoman cascading BKN untuk SKP (PermenPAN-RB 6/2022).
import { JABATAN } from './skp.js?v=41d4b209b5';

const TINGKAT = [
  { id: 'kd', nama: 'Kepala daerah atau pimpinan instansi', pendek: 'Kepala daerah', level: 'Strategis', jenis: 'Sasaran strategis' },
  { id: 'kpd', nama: 'Kepala perangkat daerah atau JPT', pendek: 'Kepala perangkat daerah', level: 'Strategis', jenis: 'Sasaran strategis' },
  { id: 'adm', nama: 'Administrator', pendek: 'Administrator', level: 'Taktis', jenis: 'Sasaran program' },
  { id: 'pgw', nama: 'Pengawas', pendek: 'Pengawas', level: 'Operasional', jenis: 'Sasaran kegiatan' },
  { id: 'jf', nama: 'Jabatan fungsional', pendek: 'Fungsional', level: 'Operasional', jenis: 'Rencana hasil kerja' },
  { id: 'pel', nama: 'Pelaksana', pendek: 'Pelaksana', level: 'Operasional', jenis: 'Rencana hasil kerja' },
];
const BERIKUT = { kd: 'kpd', kpd: 'adm', adm: 'pgw', pgw: 'jf', jf: 'jf', pel: 'pel' };
const JENIS = ['Sasaran strategis', 'Sasaran program', 'Sasaran kegiatan', 'Sasaran subkegiatan', 'Rencana hasil kerja'];
const POLA = {
  langsung: { nama: 'Langsung', pendekatan: { aspek: 'Pembagian aspek atau tahapan', wilayah: 'Pembagian wilayah', beban: 'Pembagian beban target' } },
  tidak: { nama: 'Tidak langsung', pendekatan: { layanan: 'Pendekatan layanan', output: 'Pendekatan output' } },
};
const WARNA = { Strategis: '#17305C', Taktis: '#8A7A55', Operasional: '#2F6B45' };

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const simpan = (k, v) => { try { localStorage.setItem('pangkatku:' + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const ambil = (k, d) => { try { const v = JSON.parse(localStorage.getItem('pangkatku:' + k)); return v == null ? d : v; } catch (e) { return d; } };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const tg = (id) => TINGKAT.find((t) => t.id === id) || TINGKAT[4];
const jenisDari = (n) => n.jenis || tg(n.tingkat).jenis;
const simpul = (o = {}) => ({ id: uid(), tingkat: 'jf', pemilik: '', jenis: '', kinerja: '', indikator: [{ teks: '', target: '' }], pola: '', pendekatan: '', lintas: '', anak: [], ...o });
const n = (tingkat, pemilik, kinerja, ind, pola, pendekatan, lintas, anak) =>
  simpul({ tingkat, pemilik, kinerja, indikator: ind.map(([teks, target]) => ({ teks, target })), pola, pendekatan, lintas, anak });

function contoh() {
  return {
    judul: 'Contoh pohon kinerja Dinas Komunikasi dan Informatika', tahun: String(new Date().getFullYear() + 1),
    akar: n('kpd', 'Kepala Dinas Komunikasi dan Informatika', 'Meningkatnya kualitas penyelenggaraan pemerintahan berbasis elektronik', [['Indeks SPBE pemerintah daerah', '3,5']], '', '', '', [
      n('adm', 'Kepala Bidang Keamanan Informasi dan Persandian', 'Meningkatnya keamanan informasi pemerintah daerah',
        [['Persentase perangkat daerah yang menerapkan standar keamanan informasi', '80%'], ['Persentase insiden siber yang ditangani sampai tuntas', '100%']], 'langsung', 'aspek', '', [
          n('jf', 'Ketua Tim Uji Keamanan (Pranata Komputer Ahli Muda)', 'Terujinya keamanan aplikasi milik pemerintah daerah', [['Jumlah aplikasi yang diuji dan dilaporkan', '12 aplikasi']], 'tidak', 'output', '', [
            n('jf', 'Pranata Komputer Ahli Pertama', 'Terujinya keamanan aplikasi layanan publik', [['Jumlah aplikasi yang diuji dan dilaporkan', '6 aplikasi']], 'langsung', 'beban', '', []),
            n('jf', 'Pranata Komputer Ahli Pertama', 'Terujinya keamanan aplikasi administrasi pemerintahan', [['Jumlah aplikasi yang diuji dan dilaporkan', '6 aplikasi']], 'langsung', 'beban', '', []),
          ]),
          n('jf', 'Ketua Tim Tanggap Insiden Siber', 'Tertanganinya insiden siber pada sistem elektronik pemerintah daerah', [['Persentase laporan insiden yang ditangani sesuai prosedur', '100%']], 'langsung', 'aspek', 'Perangkat daerah pemilik sistem', [
            n('pel', 'Penata Layanan Operasional', 'Tersusunnya laporan penanganan insiden yang lengkap dan tepat waktu', [['Jumlah laporan penanganan insiden', '12 laporan']], 'tidak', 'output', '', []),
          ]),
        ]),
      n('adm', 'Kepala Bidang Aplikasi Informatika', 'Meningkatnya keterpaduan aplikasi layanan pemerintah daerah', [['Persentase layanan publik prioritas yang tersedia secara elektronik', '70%']], 'langsung', 'aspek', '', [
        n('jf', 'Pranata Komputer Ahli Muda', 'Tersedianya layanan publik yang terintegrasi dalam portal layanan', [['Jumlah layanan yang terintegrasi', '5 layanan']], 'tidak', 'output', '', []),
      ]),
      n('adm', 'Sekretaris Dinas', 'Meningkatnya kualitas tata kelola administrasi dinas', [['Nilai evaluasi SAKIP perangkat daerah', 'BB']], 'tidak', 'layanan', '', [
        n('pel', 'Pengadministrasi Perkantoran', 'Terlaksananya layanan persuratan dinas yang tertib dan tepat waktu', [['Persentase surat masuk yang diproses dalam 1 hari kerja', '95%']], 'tidak', 'layanan', '', []),
      ]),
    ]),
  };
}
const kosong = () => ({ judul: '', tahun: String(new Date().getFullYear() + 1), akar: simpul({ tingkat: 'kpd' }) });

// bersihkan data dari cadangan agar hanya berisi bidang yang dikenal
function rapikan(x, d = 0) {
  if (!x || typeof x !== 'object' || d > 12) return null;
  const s = (v, m) => String(v == null ? '' : v).slice(0, m);
  return {
    id: s(x.id, 40) || uid(), tingkat: TINGKAT.some((t) => t.id === x.tingkat) ? x.tingkat : 'jf', pemilik: s(x.pemilik, 160), jenis: JENIS.includes(x.jenis) ? x.jenis : '',
    kinerja: s(x.kinerja, 400), indikator: (Array.isArray(x.indikator) ? x.indikator : []).slice(0, 8).map((i) => ({ teks: s(i && i.teks, 300), target: s(i && i.target, 60) })),
    pola: POLA[x.pola] ? x.pola : '', pendekatan: x.pola && POLA[x.pola] && POLA[x.pola].pendekatan[x.pendekatan] ? x.pendekatan : '', lintas: s(x.lintas, 200),
    anak: (Array.isArray(x.anak) ? x.anak : []).slice(0, 40).map((c) => rapikan(c, d + 1)).filter(Boolean),
  };
}

export function alatPohon(akar) {
  let P = ambil('pohon', null);
  P = P && P.akar ? { judul: String(P.judul || ''), tahun: String(P.tahun || ''), akar: rapikan(P.akar) } : contoh();
  let pilih = P.akar.id;
  const iJudul = $('#p-judul', akar), iTahun = $('#p-tahun', akar), daftar = $('.pohon-daftar', akar), ubah = $('.pohon-ubah', akar), ringkas = $('.pohon-ringkas', akar);
  const sCabang = $('#p-cabang', akar), wBagan = $('.bagan-wadah', akar), tMatriks = $('.matriks', akar), info = $('.p-info', akar);

  const jalan = (fn, x = P.akar, induk = null, d = 0, no = '1') => { fn(x, induk, d, no); x.anak.forEach((c, i) => jalan(fn, c, x, d + 1, no + '.' + (i + 1))); };
  function cari(id) { let h = null; jalan((x, induk, d, no) => { if (x.id === id) h = { x, induk, d, no }; }); return h; }
  const tulis = () => { if (!simpan('pohon', P)) info.textContent = 'Penyimpanan peramban penuh. Unduh cadangan agar pohon tidak hilang.'; };

  // ------------------------------------------------------------- susun
  function gambarDaftar() {
    const isi = (x) => {
      const t = tg(x.tingkat);
      const tanpaInd = !x.indikator.some((i) => i.teks.trim());
      const tanpaTarget = x.indikator.some((i) => i.teks.trim() && !i.target.trim());
      const lencana = [tanpaInd ? '<span class="p-lencana kurang">Tanpa indikator</span>' : '', tanpaTarget ? '<span class="p-lencana kurang">Target kosong</span>' : '',
        x.lintas ? '<span class="p-lencana">Lintas unit</span>' : ''].join('');
      return `<li><button type="button" class="p-simpul" data-id="${x.id}"${x.id === pilih ? ' aria-current="true"' : ''} style="--warna:${WARNA[t.level]}">
        <span class="p-atas">${esc(t.pendek)}${x.pemilik ? ': ' + esc(x.pemilik) : ''}</span>
        <span class="p-kinerja">${x.kinerja ? esc(x.kinerja) : '<i>Kinerja belum diisi</i>'}</span>${lencana ? `<span class="p-lencana-baris">${lencana}</span>` : ''}</button>
        ${x.anak.length ? `<ul>${x.anak.map(isi).join('')}</ul>` : ''}</li>`;
    };
    daftar.innerHTML = isi(P.akar);
    let jml = 0, tanpa = 0, kosongT = 0;
    jalan((x) => { jml++; if (!x.indikator.some((i) => i.teks.trim())) tanpa++; kosongT += x.indikator.filter((i) => i.teks.trim() && !i.target.trim()).length; });
    ringkas.textContent = `${jml} kinerja.` + (tanpa ? ` ${tanpa} belum punya indikator.` : '') + (kosongT ? ` ${kosongT} indikator belum punya target.` : '') + (!tanpa && !kosongT ? ' Semua kinerja sudah punya indikator dan target.' : '');
  }

  function gambarUbah() {
    const h = cari(pilih) || cari(P.akar.id); pilih = h.x.id;
    const x = h.x, t = tg(x.tingkat);
    const opsi = (daftarOpsi, nilai) => daftarOpsi.map(([v, l]) => `<option value="${esc(v)}"${v === nilai ? ' selected' : ''}>${esc(l)}</option>`).join('');
    const pend = x.pola ? Object.entries(POLA[x.pola].pendekatan) : [];
    const kelompok = [...new Set(JABATAN.map((j) => j.kelompok))];
    ubah.innerHTML = `
      <h2>${h.induk ? 'Ubah kinerja' : 'Kinerja puncak'} <span class="p-no">${h.no}</span></h2>
      <p class="p-level" style="--warna:${WARNA[t.level]}">Tingkat ${t.level.toLowerCase()}</p>
      <div class="isian-baris">
        <div class="medan"><label for="pu-tingkat">Tingkat jabatan</label><select id="pu-tingkat" data-f="tingkat">${opsi(TINGKAT.map((y) => [y.id, y.nama]), x.tingkat)}</select></div>
        <div class="medan"><label for="pu-jenis">Jenis kinerja</label><select id="pu-jenis" data-f="jenis">${opsi([['', 'Otomatis: ' + t.jenis.toLowerCase()], ...JENIS.map((j) => [j, j])], x.jenis)}</select></div>
      </div>
      <div class="medan"><label for="pu-pemilik">Pemilik kinerja</label><input id="pu-pemilik" data-f="pemilik" type="text" maxlength="160" value="${esc(x.pemilik)}" placeholder="Nama jabatan atau unit, misalnya Kepala Bidang Statistik"></div>
      <div class="medan"><label for="pu-kinerja">${esc(jenisDari(x))}</label><textarea id="pu-kinerja" data-f="kinerja" rows="2" maxlength="400" placeholder="Rumuskan sebagai hasil, misalnya Meningkatnya ...">${esc(x.kinerja)}</textarea></div>
      <fieldset class="medan p-ind"><legend>Indikator dan target</legend>
        ${x.indikator.map((i, k) => `<div class="p-ind-baris"><label class="sr" for="pi-${k}">Indikator ${k + 1}</label><input id="pi-${k}" data-ind="${k}" data-g="teks" type="text" maxlength="300" value="${esc(i.teks)}" placeholder="Indikator">
          <label class="sr" for="pt-${k}">Target indikator ${k + 1}</label><input id="pt-${k}" data-ind="${k}" data-g="target" type="text" maxlength="60" value="${esc(i.target)}" placeholder="Target">
          <button type="button" class="hapus p-hapus-ind" data-ind="${k}" aria-label="Hapus indikator ${k + 1}">×</button></div>`).join('')}
        <button type="button" class="tombol tombol-teks p-tambah-ind">Tambah indikator</button></fieldset>
      ${h.induk ? `<fieldset class="medan p-pola"><legend>Hubungan dengan kinerja atasan</legend>
        <p class="bantu">Atasan: ${esc(h.induk.kinerja || 'kinerja atasan belum diisi')}</p>
        <div class="isian-baris">
          <div class="medan"><label for="pu-pola">Pola cascading</label><select id="pu-pola" data-f="pola">${opsi([['', 'Belum ditentukan'], ['langsung', 'Langsung (direct)'], ['tidak', 'Tidak langsung (non-direct)']], x.pola)}</select></div>
          <div class="medan"><label for="pu-pend">Pendekatan</label><select id="pu-pend" data-f="pendekatan"${pend.length ? '' : ' disabled'}>${opsi([['', pend.length ? 'Pilih pendekatan' : 'Pilih pola dulu'], ...pend], x.pendekatan)}</select></div>
        </div></fieldset>` : ''}
      <div class="medan"><label for="pu-lintas">Unit lain yang ikut menentukan capaian <span class="opsional">(crosscutting, boleh dikosongkan)</span></label><input id="pu-lintas" data-f="lintas" type="text" maxlength="200" value="${esc(x.lintas)}" placeholder="Misalnya Bappeda, Inspektorat"></div>
      <div class="p-aksi">
        <button type="button" class="tombol tombol-utama p-anak">Tambah bawahan</button>
        ${h.induk ? '<button type="button" class="tombol p-setara">Tambah setara</button><button type="button" class="tombol p-naik" aria-label="Pindah ke atas">Naik</button><button type="button" class="tombol p-turun" aria-label="Pindah ke bawah">Turun</button><button type="button" class="tombol p-salin-skp">Salin untuk SKP</button><button type="button" class="tombol tombol-teks p-hapus">Hapus kinerja ini</button>' : ''}
      </div>
      <details class="p-impor"><summary>Tambah bawahan dari contoh SKP jabatan</summary>
        <div class="isian-baris"><div class="medan"><label for="pu-jab">Jabatan</label><select id="pu-jab">${kelompok.map((k) => `<optgroup label="${esc(k)}">${JABATAN.filter((j) => j.kelompok === k).map((j) => `<option value="${j.id}">${esc(j.nama)}</option>`).join('')}</optgroup>`).join('')}</select></div>
        <div class="medan p-impor-tombol"><button type="button" class="tombol p-impor-jab">Tambahkan rencana hasil kerjanya</button></div></div>
        <p class="bantu">Setiap rencana hasil kerja contoh menjadi satu bawahan lengkap dengan indikator dan targetnya. Sesuaikan isinya setelah ditambahkan.</p></details>`;
  }

  function gambarSemua() { gambarDaftar(); gambarUbah(); gambarCabang(); if (!$('[data-panel="bagan"]', akar).hidden) gambarBagan(); if (!$('[data-panel="matriks"]', akar).hidden) gambarMatriks(); }
  function sesudahUbah(struktur) { tulis(); gambarDaftar(); if (struktur) { gambarUbah(); gambarCabang(); } }

  daftar.addEventListener('click', (e) => { const b = e.target.closest('.p-simpul'); if (!b) return; pilih = b.dataset.id; gambarDaftar(); gambarUbah(); const f = $('#pu-kinerja', ubah); if (f && window.matchMedia('(max-width: 860px)').matches) ubah.scrollIntoView({ block: 'start' }); });
  ubah.addEventListener('input', (e) => {
    const h = cari(pilih); if (!h) return;
    const f = e.target.dataset.f, k = e.target.dataset.ind, g = e.target.dataset.g;
    if (k != null && g) { h.x.indikator[Number(k)][g] = e.target.value; sesudahUbah(false); return; }
    if (!f) return;
    h.x[f] = e.target.value;
    if (f === 'pola') { h.x.pendekatan = ''; sesudahUbah(true); return; }
    if (f === 'tingkat' || f === 'jenis') { sesudahUbah(true); return; }
    sesudahUbah(false);
  });
  ubah.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const h = cari(pilih); if (!h) return;
    const x = h.x, sib = h.induk ? h.induk.anak : null, i = sib ? sib.indexOf(x) : -1;
    if (b.classList.contains('p-tambah-ind')) { if (x.indikator.length < 8) x.indikator.push({ teks: '', target: '' }); sesudahUbah(true); const inp = $(`#pi-${x.indikator.length - 1}`, ubah); if (inp) inp.focus(); return; }
    if (b.classList.contains('p-hapus-ind')) { x.indikator.splice(Number(b.dataset.ind), 1); if (!x.indikator.length) x.indikator.push({ teks: '', target: '' }); sesudahUbah(true); return; }
    if (b.classList.contains('p-anak')) { const c = simpul({ tingkat: BERIKUT[x.tingkat] || 'jf' }); x.anak.push(c); pilih = c.id; sesudahUbah(true); $('#pu-kinerja', ubah).focus(); return; }
    if (b.classList.contains('p-setara') && sib) { const c = simpul({ tingkat: x.tingkat }); sib.splice(i + 1, 0, c); pilih = c.id; sesudahUbah(true); $('#pu-kinerja', ubah).focus(); return; }
    if (b.classList.contains('p-naik') && sib && i > 0) { [sib[i - 1], sib[i]] = [sib[i], sib[i - 1]]; sesudahUbah(true); return; }
    if (b.classList.contains('p-turun') && sib && i < sib.length - 1) { [sib[i + 1], sib[i]] = [sib[i], sib[i + 1]]; sesudahUbah(true); return; }
    if (b.classList.contains('p-hapus') && sib) {
      let jml = 0; jalan(() => { jml++; }, x);
      if (!b.dataset.yakin) { b.dataset.yakin = '1'; b.textContent = jml > 1 ? `Hapus beserta ${jml - 1} bawahannya?` : 'Yakin hapus?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.yakin; b.textContent = 'Hapus kinerja ini'; } }, 3500); return; }
      sib.splice(i, 1); pilih = h.induk.id; sesudahUbah(true); return;
    }
    if (b.classList.contains('p-salin-skp')) {
      const pola = x.pola ? POLA[x.pola].nama.toLowerCase() + (x.pendekatan ? ', ' + POLA[x.pola].pendekatan[x.pendekatan].toLowerCase() : '') : '';
      const teks = [`Rencana hasil kerja atasan yang diintervensi: ${h.induk.kinerja}`, `${jenisDari(x)}: ${x.kinerja}`, 'Indikator dan target:',
        ...x.indikator.filter((y) => y.teks.trim()).map((y) => `- ${y.teks}${y.target ? ': ' + y.target : ''}`), pola ? `Pola cascading: ${pola}` : ''].filter(Boolean).join('\n');
      try { await navigator.clipboard.writeText(teks); b.textContent = 'Tersalin'; } catch (err) { b.textContent = 'Gagal menyalin'; }
      setTimeout(() => { if (b.isConnected) b.textContent = 'Salin untuk SKP'; }, 1800);
      return;
    }
    if (b.classList.contains('p-impor-jab')) {
      const j = JABATAN.find((y) => y.id === $('#pu-jab', ubah).value); if (!j) return;
      const t = j.kelompok === 'Jabatan pelaksana' ? 'pel' : j.id === 'administrator' ? 'adm' : j.id === 'pengawas' ? 'pgw' : 'jf';
      j.rhk.forEach((r) => x.anak.push(simpul({ tingkat: t, pemilik: j.nama, kinerja: r.teks, indikator: r.iki.map(([, teks, target]) => ({ teks, target })) })));
      sesudahUbah(true); info.textContent = `${j.rhk.length} rencana hasil kerja ${j.nama} ditambahkan sebagai bawahan.`;
    }
  });

  // ------------------------------------------------------------- bagan (SVG)
  function gambarCabang() {
    const pil = sCabang.value; let o = '';
    jalan((x, induk, d, no) => { if (x.anak.length) o += `<option value="${x.id}">${no} ${esc((x.kinerja || tg(x.tingkat).pendek).slice(0, 70))}</option>`; });
    sCabang.innerHTML = o || `<option value="${P.akar.id}">1</option>`;
    if ([...sCabang.options].some((op) => op.value === pil)) sCabang.value = pil;
  }
  const kanvas = document.createElement('canvas').getContext('2d');
  function bungkus(teks, font, lebar, maks) {
    kanvas.font = font;
    const kata = String(teks).split(/\s+/).filter(Boolean), baris = [];
    let kini = '';
    for (const w of kata) {
      const coba = kini ? kini + ' ' + w : w;
      if (kanvas.measureText(coba).width <= lebar || !kini) kini = coba; else { baris.push(kini); kini = w; }
      if (baris.length === maks) break;
    }
    if (kini && baris.length < maks) baris.push(kini);
    const habis = baris.join(' ').split(/\s+/).length < kata.length;
    if (habis && baris.length) { let b = baris[baris.length - 1]; while (b && kanvas.measureText(b + '…').width > lebar) b = b.slice(0, -1); baris[baris.length - 1] = b.trimEnd() + '…'; }
    return baris;
  }
  function svgBagan(akarId) {
    const root = (cari(akarId) || cari(P.akar.id)).x;
    const W = 236, PAD = 12, GX = 22, GY = 46;
    const F1 = "700 11.5px 'Archivo Narrow', 'Arial Narrow', sans-serif", F2 = "600 13px Archivo, Arial, sans-serif", F3 = "400 11.5px Archivo, Arial, sans-serif";
    const kotak = new Map();
    jalan((x) => {
      const t = tg(x.tingkat);
      const atas = bungkus((t.pendek + (x.pemilik ? ': ' + x.pemilik : '')).toUpperCase(), F1, W - 2 * PAD, 2);
      const kin = bungkus(x.kinerja || 'Kinerja belum diisi', F2, W - 2 * PAD, 5);
      const ind = x.indikator.filter((i) => i.teks.trim()).slice(0, 3).flatMap((i) => [...bungkus(i.teks, F3, W - 2 * PAD - 10, 2).map((b, k) => (k ? '   ' : '• ') + b), ...(i.target ? ['   Target ' + i.target] : [])]);
      const bawah = [x.pola ? POLA[x.pola].nama + (x.pendekatan ? ', ' + POLA[x.pola].pendekatan[x.pendekatan].toLowerCase() : '') : '', x.lintas ? 'Lintas unit: ' + x.lintas : ''].filter(Boolean).flatMap((s) => bungkus(s, F3, W - 2 * PAD, 2));
      const h = PAD + 6 + atas.length * 14 + 4 + kin.length * 17 + (ind.length ? 6 + ind.length * 15 : 0) + (bawah.length ? 6 + bawah.length * 15 : 0) + PAD;
      kotak.set(x.id, { x, t, atas, kin, ind, bawah, h });
    }, root);
    const tinggiBaris = [], posisi = new Map();
    let slot = 0;
    (function letak(x, d) {
      const k = kotak.get(x.id); tinggiBaris[d] = Math.max(tinggiBaris[d] || 0, k.h);
      if (!x.anak.length) { posisi.set(x.id, slot * (W + GX)); slot++; } else {
        x.anak.forEach((c) => letak(c, d + 1));
        posisi.set(x.id, (posisi.get(x.anak[0].id) + posisi.get(x.anak[x.anak.length - 1].id)) / 2);
      }
      k.d = d;
    })(root, 0);
    const yBaris = []; let y = 0;
    tinggiBaris.forEach((tb, d) => { yBaris[d] = y; y += tb + GY; });
    const lebar = Math.max(W, slot * (W + GX) - GX), tinggi = y - GY;
    let garis = '', badan = '';
    kotak.forEach((k) => {
      const x0 = posisi.get(k.x.id), y0 = yBaris[k.d];
      k.x.anak.forEach((c) => {
        const cx = posisi.get(c.id) + W / 2, px = x0 + W / 2, mid = y0 + tinggiBaris[k.d] + GY / 2;
        garis += `<path d="M${px} ${y0 + k.h}V${mid}H${cx}V${yBaris[k.d + 1]}" />`;
      });
      const warna = WARNA[k.t.level];
      let ty = y0 + PAD + 6, txt = '';
      k.atas.forEach((b) => { ty += 12; txt += `<text x="${x0 + PAD}" y="${ty}" class="b1" fill="${warna}">${esc(b)}</text>`; ty += 2; });
      ty += 4;
      k.kin.forEach((b) => { ty += 15; txt += `<text x="${x0 + PAD}" y="${ty}" class="b2">${esc(b)}</text>`; ty += 2; });
      if (k.ind.length) { ty += 6; k.ind.forEach((b) => { ty += 13; const geser = b.startsWith(' ') ? 10 : 0, sasaran = b.trim().startsWith('Target '); txt += `<text x="${x0 + PAD + geser}" y="${ty}" class="${sasaran ? 'b3 t' : 'b3'}">${esc(b.trim())}</text>`; ty += 2; }); }
      if (k.bawah.length) { ty += 6; k.bawah.forEach((b) => { ty += 13; txt += `<text x="${x0 + PAD}" y="${ty}" class="b4">${esc(b)}</text>`; ty += 2; }); }
      badan += `<g><rect x="${x0}" y="${y0}" width="${W}" height="${k.h}" rx="8" class="kotak" /><rect x="${x0}" y="${y0}" width="${W}" height="5" rx="2" fill="${warna}" />${txt}</g>`;
    });
    const judul = [P.judul, P.tahun ? 'Tahun ' + P.tahun : ''].filter(Boolean).join(', ');
    const atasJudul = judul ? 34 : 0;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 ${-10 - atasJudul} ${lebar + 20} ${tinggi + 20 + atasJudul}" width="${lebar + 20}" height="${tinggi + 20 + atasJudul}" role="img" aria-label="Bagan pohon kinerja">
      <style>.kotak{fill:#fff;stroke:#B9C1CF;stroke-width:1.2}.b1{font:700 11.5px 'Archivo Narrow','Arial Narrow',sans-serif;letter-spacing:.02em}.b2{font:600 13px Archivo,Arial,sans-serif;fill:#182033}.b3{font:400 11.5px Archivo,Arial,sans-serif;fill:#3B4558}.t{font-weight:600;fill:#17305C}.b4{font:italic 400 11.5px Archivo,Arial,sans-serif;fill:#556074}.judul{font:700 17px 'Archivo Narrow','Arial Narrow',sans-serif;fill:#17305C}path{fill:none;stroke:#8C96A8;stroke-width:1.4}</style>
      ${judul ? `<text x="0" y="-18" class="judul">${esc(judul)}</text>` : ''}<g>${garis}</g>${badan}</svg>`;
  }
  function gambarBagan() { wBagan.innerHTML = svgBagan(sCabang.value || P.akar.id); }
  sCabang.addEventListener('change', gambarBagan);

  // ------------------------------------------------------------- matriks
  const polaTeks = (x) => (x.pola ? POLA[x.pola].nama + (x.pendekatan ? ', ' + POLA[x.pola].pendekatan[x.pendekatan].toLowerCase() : '') : '');
  function baris() {
    const r = [];
    jalan((x, induk, d, no) => { const ind = x.indikator.filter((i) => i.teks.trim()); r.push({ x, induk, no, ind: ind.length ? ind : [{ teks: '', target: '' }] }); });
    return r;
  }
  function gambarMatriks() {
    const kepala = '<thead><tr><th class="no">No</th><th>Tingkat</th><th>Pemilik kinerja</th><th>Jenis</th><th>Kinerja</th><th>Indikator</th><th>Target</th><th>Pola cascading</th><th>Lintas unit</th></tr></thead>';
    tMatriks.innerHTML = kepala + '<tbody>' + baris().map(({ x, no, ind }) => ind.map((i, k) => `<tr>${k ? '' : `<td rowspan="${ind.length}" class="no">${no}</td><td rowspan="${ind.length}">${esc(tg(x.tingkat).nama)}</td><td rowspan="${ind.length}">${esc(x.pemilik)}</td><td rowspan="${ind.length}">${esc(jenisDari(x))}</td><td rowspan="${ind.length}">${esc(x.kinerja)}</td>`}<td>${esc(i.teks)}</td><td>${esc(i.target)}</td>${k ? '' : `<td rowspan="${ind.length}">${esc(polaTeks(x))}</td><td rowspan="${ind.length}">${esc(x.lintas)}</td>`}</tr>`).join('')).join('') + '</tbody>';
  }
  const kolom = (x, induk, no, i) => [no, tg(x.tingkat).nama, x.pemilik, jenisDari(x), x.kinerja, i.teks, i.target, induk ? induk.kinerja : '', polaTeks(x), x.lintas];
  const KEPALA = ['No', 'Tingkat', 'Pemilik kinerja', 'Jenis', 'Kinerja', 'Indikator', 'Target', 'Kinerja atasan', 'Pola cascading', 'Lintas unit'];

  // ------------------------------------------------------------- tab, alat bantu
  const tab = [...akar.querySelectorAll('[role="tab"]')];
  function bukaTab(nama) {
    tab.forEach((t) => { const ya = t.dataset.tab === nama; t.setAttribute('aria-selected', ya); t.tabIndex = ya ? 0 : -1; });
    akar.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== nama; });
    if (nama === 'bagan') gambarBagan();
    if (nama === 'matriks') gambarMatriks();
  }
  tab.forEach((t, i) => {
    t.addEventListener('click', () => bukaTab(t.dataset.tab));
    t.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + tab.length) % tab.length; tab[j].focus(); bukaTab(tab[j].dataset.tab); } });
  });
  iJudul.value = P.judul; iTahun.value = P.tahun;
  iJudul.addEventListener('input', () => { P.judul = iJudul.value.slice(0, 160); tulis(); });
  iTahun.addEventListener('input', () => { P.tahun = iTahun.value.slice(0, 4); tulis(); });
  const duaKali = (b, label, tanya, fn) => {
    if (!b.dataset.yakin) { b.dataset.yakin = '1'; b.textContent = tanya; setTimeout(() => { if (b.isConnected) { delete b.dataset.yakin; b.textContent = label; } }, 3500); return; }
    delete b.dataset.yakin; b.textContent = label; fn();
  };
  $('.p-contoh', akar).addEventListener('click', (e) => duaKali(e.target, 'Muat contoh', 'Ganti pohon dengan contoh?', () => { P = contoh(); pilih = P.akar.id; iJudul.value = P.judul; iTahun.value = P.tahun; tulis(); gambarSemua(); }));
  $('.p-baru', akar).addEventListener('click', (e) => duaKali(e.target, 'Mulai dari kosong', 'Hapus pohon ini dan mulai baru?', () => { P = kosong(); pilih = P.akar.id; iJudul.value = ''; iTahun.value = P.tahun; tulis(); gambarSemua(); }));
  const unduh = (nama, isi, jenis) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type: jenis })); a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  const namaBerkas = () => (P.judul || 'pohon-kinerja').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'pohon-kinerja';
  const cetak = (kelas) => { document.body.classList.add(kelas); window.print(); setTimeout(() => document.body.classList.remove(kelas), 500); };
  $('.p-cetak-bagan', akar).addEventListener('click', () => { gambarBagan(); cetak('cetak-bagan'); });
  $('.p-unduh-svg', akar).addEventListener('click', () => unduh(namaBerkas() + '.svg', svgBagan(sCabang.value || P.akar.id), 'image/svg+xml'));
  $('.p-cetak-matriks', akar).addEventListener('click', () => { gambarMatriks(); cetak('cetak-matriks'); });
  $('.p-salin-matriks', akar).addEventListener('click', async (e) => {
    const t = [KEPALA.join('\t'), ...baris().flatMap(({ x, induk, no, ind }) => ind.map((i) => kolom(x, induk, no, i).map((v) => String(v).replace(/[\t\r\n]+/g, ' ')).join('\t')))].join('\n');
    try { await navigator.clipboard.writeText(t); e.target.textContent = 'Tersalin'; } catch (err) { e.target.textContent = 'Gagal menyalin'; }
    setTimeout(() => { e.target.textContent = 'Salin tabel'; }, 1800);
  });
  $('.p-csv', akar).addEventListener('click', () => {
    const sel = (v) => { let t = String(v == null ? '' : v); if (/^[=+\-@]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
    const isi = [KEPALA, ...baris().flatMap(({ x, induk, no, ind }) => ind.map((i) => kolom(x, induk, no, i)))].map((r) => r.map(sel).join(';')).join('\r\n');
    unduh(namaBerkas() + '.csv', '\ufeff' + isi, 'text/csv;charset=utf-8');
  });
  $('.p-unduh-json', akar).addEventListener('click', () => { unduh(namaBerkas() + '.json', JSON.stringify({ aplikasi: 'pangkatku-pohon-kinerja', versi: 1, ...P }, null, 1), 'application/json'); info.textContent = 'Cadangan diunduh. Bagikan berkas ini ke rekan agar mereka bisa membuka pohon yang sama.'; });
  $('.p-pulihkan', akar).addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const isi = JSON.parse(await f.text()); const a = rapikan(isi.akar);
      if (!a) throw new Error('kosong');
      P = { judul: String(isi.judul || '').slice(0, 160), tahun: String(isi.tahun || '').slice(0, 4), akar: a }; pilih = a.id;
      iJudul.value = P.judul; iTahun.value = P.tahun; tulis(); gambarSemua(); info.textContent = 'Pohon kinerja dibuka dari berkas.';
    } catch (err) { info.textContent = 'Berkas tidak bisa dibaca. Pilih berkas .json yang diunduh dari halaman ini.'; }
  });
  gambarSemua();
}
