// Predikat kinerja pegawai dari kuadran kinerja (PermenPAN-RB 6/2022) dan
// pola distribusi predikat berdasarkan capaian kinerja organisasi (SE Menteri PANRB 3/2023).
import { PREDIKAT, PERSEN } from './data.js?v=af5467aca8';

export const RATING = [
  { id: 'atas', nama: 'Di atas ekspektasi', pendek: 'Di atas' },
  { id: 'sesuai', nama: 'Sesuai ekspektasi', pendek: 'Sesuai' },
  { id: 'bawah', nama: 'Di bawah ekspektasi', pendek: 'Di bawah' },
];
const namaRating = (id) => (RATING.find((r) => r.id === id) || RATING[1]).nama;

// Kuadran kinerja: KUADRAN[rating hasil kerja][rating perilaku kerja]
export const KUADRAN = {
  atas: { bawah: 'bp', sesuai: 'b', atas: 'sb' },
  sesuai: { bawah: 'k', sesuai: 'b', atas: 'b' },
  bawah: { bawah: 'sk', sesuai: 'bp', atas: 'bp' },
};
export const predikatDari = (hasil, perilaku) => (KUADRAN[hasil] || KUADRAN.sesuai)[perilaku] || 'b';
// urutan kurva: dari Sangat Kurang ke Sangat Baik
const URUT_KURVA = ['sk', 'k', 'bp', 'b', 'sb'];
const NAMA = { sb: 'Sangat Baik', b: 'Baik', bp: 'Butuh Perbaikan', k: 'Kurang/misconduct', sk: 'Sangat Kurang' };
export const namaPredikat = (id) => NAMA[id] || '';

export const ORG = [
  { id: 'istimewa', nama: 'Istimewa', kriteria: 'Capaian melampaui target yang disepakati dengan pimpinan.' },
  { id: 'baik', nama: 'Baik', kriteria: 'Target tercapai sesuai yang disepakati.' },
  { id: 'bp', nama: 'Butuh Perbaikan (Cukup)', kriteria: 'Sebagian besar rencana aksi berprogres, tetapi perlu perbaikan dan capaian sedikit di bawah target.' },
  { id: 'kurang', nama: 'Kurang', kriteria: 'Sebagian besar rencana aksi berprogres, tetapi perlu banyak perbaikan dan capaian jauh di bawah target.' },
  { id: 'sk', nama: 'Sangat Kurang', kriteria: 'Sebagian besar rencana aksi belum berprogres dan/atau capaian jauh di bawah target.' },
];
const namaOrg = (id) => (ORG.find((o) => o.id === id) || ORG[1]).nama;

// Panduan pola distribusi: maks = paling banyak, min = paling sedikit (bagian dari jumlah pegawai)
export const POLA = {
  istimewa: { aturan: [{ p: ['sb'], maks: 0.7 }], ket: 'Sebagian besar pegawai (paling banyak 70%) berpredikat Sangat Baik. Pegawai lain dapat berpredikat Baik, Butuh Perbaikan, Kurang/misconduct, atau Sangat Kurang.' },
  baik: { aturan: [{ p: ['b'], maks: 0.7 }, { p: ['sb'], maks: 0.2 }], ket: 'Sebagian besar pegawai (paling banyak 70%) berpredikat Baik dan paling banyak 20% Sangat Baik. Pegawai lain dapat berpredikat Butuh Perbaikan, Kurang/misconduct, atau Sangat Kurang.' },
  bp: { aturan: [{ p: ['bp'], min: 0.6 }, { p: ['sb'], maks: 0.1 }], ket: 'Paling sedikit 60% pegawai berpredikat Butuh Perbaikan dan paling banyak 10% Sangat Baik. Pegawai lain dapat berpredikat Baik, Kurang/misconduct, atau Sangat Kurang.' },
  kurang: { aturan: [{ p: ['k'], min: 0.6 }, { p: ['bp'], min: 0.1 }, { p: ['sb'], maks: 0.1 }], ket: 'Paling sedikit 60% pegawai berpredikat Kurang/misconduct, paling sedikit 10% Butuh Perbaikan, dan paling banyak 10% Sangat Baik. Pegawai lain dapat berpredikat Baik atau Sangat Kurang.' },
  sk: { aturan: [{ p: ['sk'], min: 0.6 }, { p: ['k', 'bp'], min: 0.1 }, { p: ['sb'], maks: 0 }], ket: 'Paling sedikit 60% pegawai berpredikat Sangat Kurang dan paling sedikit 10% Kurang/misconduct dan/atau Butuh Perbaikan. Pegawai lain dapat berpredikat Baik; tidak ada yang Sangat Baik.' },
};

const persen = (x) => (Math.round(x * 1000) / 10).toString().replace('.', ',') + '%';
// kuota orang dari persentase: paling banyak dibulatkan ke bawah, paling sedikit dibulatkan ke atas
export function kuota(atur, n) {
  if (atur.maks != null) return { jenis: 'maks', orang: Math.floor(atur.maks * n + 1e-9) };
  return { jenis: 'min', orang: Math.ceil(atur.min * n - 1e-9) };
}
const labelAturan = (a) => a.p.map((x) => NAMA[x]).join(' dan/atau ');

// Bandingkan sebaran predikat dengan pola. hitung: {sb, b, bp, k, sk}
export function periksaPola(org, hitung) {
  const n = URUT_KURVA.reduce((s, k) => s + (hitung[k] || 0), 0);
  const pola = POLA[org] || POLA.baik;
  const hasil = pola.aturan.map((a) => {
    const jml = a.p.reduce((s, k) => s + (hitung[k] || 0), 0);
    const q = kuota(a, n);
    const ok = q.jenis === 'maks' ? jml <= q.orang : jml >= q.orang;
    const batasTeks = q.jenis === 'maks' && a.maks === 0 ? 'tidak ada' : (q.jenis === 'maks' ? 'paling banyak ' + persen(a.maks) : 'paling sedikit ' + persen(a.min)) + `, yaitu ${q.orang} orang`;
    let pesan = '';
    if (!ok) pesan = q.jenis === 'maks'
      ? (a.maks === 0 ? `${labelAturan(a)} ${jml} orang, padahal pola ini tidak memberi predikat ${labelAturan(a)}.` : `${labelAturan(a)} ${jml} orang, melebihi batas ${q.orang} orang (${persen(a.maks)} dari ${n}).`)
      : `${labelAturan(a)} baru ${jml} orang, kurang dari ${q.orang} orang (${persen(a.min)} dari ${n}).`;
    return { aturan: a, label: labelAturan(a), jml, kuota: q, ok, batasTeks, pesan };
  });
  const minimal = hasil.filter((h) => h.kuota.jenis === 'min').reduce((s, h) => s + h.kuota.orang, 0);
  return { n, hasil, ok: hasil.every((h) => h.ok), tidakMungkin: n > 0 && minimal > n };
}

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const simpan = (k, v) => { try { localStorage.setItem('pangkatku:' + k, JSON.stringify(v)); } catch (e) { /* penyimpanan tidak tersedia */ } };
const ambil = (k, d) => { try { const v = JSON.parse(localStorage.getItem('pangkatku:' + k)); return v == null ? d : v; } catch (e) { return d; } };

function salinTeks(teks, tombol) {
  const asli = tombol.textContent;
  const beres = (t) => { tombol.textContent = t; setTimeout(() => { tombol.textContent = asli; }, 2200); };
  const cadangan = () => {
    const ta = document.createElement('textarea'); ta.value = teks; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); beres('Tersalin'); } catch (e) { beres('Gagal menyalin'); }
    ta.remove();
  };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(teks).then(() => beres('Tersalin'), cadangan);
  else cadangan();
}

function grafik(org, hitung, cek) {
  const W = 520, H = 230, kiri = 36, bawah = 40, atas = 18, lebar = (W - kiri - 8) / 5, tinggi = H - atas - bawah;
  const n = cek.n || 0;
  const y = (f) => atas + tinggi * (1 - f);
  let s = `<svg class="pk-grafik" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sebaran predikat: ${URUT_KURVA.map((k) => NAMA[k] + ' ' + (hitung[k] || 0)).join(', ')}">`;
  [0, 0.25, 0.5, 0.75, 1].forEach((f) => { s += `<line x1="${kiri}" x2="${W - 8}" y1="${y(f)}" y2="${y(f)}" class="g-grid"/><text x="${kiri - 6}" y="${y(f) + 4}" class="g-sumbu" text-anchor="end">${f * 100}%</text>`; });
  URUT_KURVA.forEach((k, i) => {
    const jml = hitung[k] || 0, f = n ? jml / n : 0, x = kiri + i * lebar + 10, w = lebar - 20;
    s += `<rect x="${x}" y="${y(f)}" width="${w}" height="${Math.max(0, tinggi * f)}" class="g-batang pk-${k}"/>`;
    s += `<text x="${x + w / 2}" y="${y(f) - 5}" text-anchor="middle" class="g-angka">${jml}</text>`;
    const label = { sb: 'Sangat Baik', b: 'Baik', bp: 'Butuh Perb.', k: 'Kurang', sk: 'Sangat Kurang' }[k];
    s += `<text x="${x + w / 2}" y="${H - bawah + 18}" text-anchor="middle" class="g-label">${label}</text>`;
  });
  (cek.hasil || []).forEach((h) => {
    if (h.aturan.p.length !== 1) return;
    const i = URUT_KURVA.indexOf(h.aturan.p[0]), x = kiri + i * lebar + 4, w = lebar - 8;
    const f = h.kuota.jenis === 'maks' ? h.aturan.maks : h.aturan.min;
    s += `<line x1="${x}" x2="${x + w}" y1="${y(f)}" y2="${y(f)}" class="g-batas ${h.ok ? '' : 'langgar'}"/>`;
    s += `<text x="${x + w / 2}" y="${y(f) - (f > 0.9 ? -12 : 4)}" text-anchor="middle" class="g-batas-teks">${h.kuota.jenis === 'maks' ? 'maks' : 'min'} ${Math.round(f * 100)}%</text>`;
  });
  return s + '</svg>';
}

export function alatPredikat(akar) {
  const out = $('.hasil-predikat', akar), kuadran = $('.pk-kuadran', akar), daftar = $('.pk-daftar', akar), rekap = $('.pk-rekap', akar);
  const sOrg = $('#pk-org', akar), iUnit = $('#pk-unit', akar), iPer = $('#pk-periode', akar), bantuOrg = $('#pk-org-b', akar), lembar = $('.lembar-cetak', akar);
  const kosong = () => ({ n: '', h: 'sesuai', p: 'sesuai' });
  const awal = ambil('predikat', null);
  const st = awal && Array.isArray(awal.baris) ? awal : { h: 'sesuai', p: 'sesuai', org: 'baik', unit: '', periode: 'Tahun ' + new Date().getFullYear(), baris: Array.from({ length: 5 }, kosong) };
  st.baris = st.baris.slice(0, 300).map((b) => ({ n: String(b.n || '').slice(0, 80), h: KUADRAN[b.h] ? b.h : 'sesuai', p: KUADRAN.sesuai[b.p] ? b.p : 'sesuai' }));
  if (!POLA[st.org]) st.org = 'baik';
  const simpanSt = () => simpan('predikat', st);

  // ---- satu pegawai
  function satu() {
    const pk = predikatDari(st.h, st.p);
    $$(`input[name="pk-hasil"]`, akar).forEach((r) => { r.checked = r.value === st.h; });
    $$(`input[name="pk-perilaku"]`, akar).forEach((r) => { r.checked = r.value === st.p; });
    const kolom = ['bawah', 'sesuai', 'atas'];
    kuadran.innerHTML = `<div class="pk-k-sudut">Hasil kerja ↓ / Perilaku kerja →</div>` +
      kolom.map((p) => `<div class="pk-k-kepala">${RATING.find((r) => r.id === p).pendek}</div>`).join('') +
      ['atas', 'sesuai', 'bawah'].map((h) => `<div class="pk-k-kepala pk-k-baris">${RATING.find((r) => r.id === h).pendek}</div>` +
        kolom.map((p) => { const x = KUADRAN[h][p]; return `<button type="button" class="pk-sel pk-${x}${h === st.h && p === st.p ? ' aktif' : ''}" data-h="${h}" data-p="${p}" aria-pressed="${h === st.h && p === st.p}" aria-label="Hasil kerja ${namaRating(h).toLowerCase()}, perilaku kerja ${namaRating(p).toLowerCase()}: ${NAMA[x]}">${NAMA[x].replace('/misconduct', '')}</button>`; }).join('')).join('');
    const catat = [];
    if ((PERSEN[pk] || 0) < 100) catat.push('<p class="peringatan">Predikat di bawah Baik menunda kenaikan pangkat dan kenaikan jenjang jabatan fungsional, yang mensyaratkan predikat paling rendah Baik. Kenaikan gaji berkala juga mensyaratkan penilaian kinerja paling rendah Baik.</p>');
    if (pk === 'k') catat.push('<p class="catatan">Kurang (misconduct) diberikan bila hasil kerja sesuai ekspektasi tetapi perilaku kerja di bawah ekspektasi. Pejabat penilai perlu memberi umpan balik dan pembinaan perilaku kerja.</p>');
    if (pk === 'sb') catat.push('<p class="catatan">Jumlah pegawai Sangat Baik dibatasi pola distribusi: paling banyak 20% bila kinerja organisasi Baik, 10% bila Butuh Perbaikan atau Kurang, dan tidak ada bila Sangat Kurang. Cek sebarannya di bagian bawah.</p>');
    const p = PREDIKAT.find((x) => x.id === pk);
    out.innerHTML = `<div class="ringkas"><h2>Predikat kinerja</h2><p class="angka-besar pk-teks-${pk}">${NAMA[pk]}</p>
      <dl class="rincian"><dt>Rating hasil kerja</dt><dd>${namaRating(st.h)}</dd><dt>Rating perilaku kerja</dt><dd>${namaRating(st.p)}</dd>
      <dt>Angka kredit jabatan fungsional</dt><dd>${p ? p.persen : 100}% dari koefisien tahunan</dd></dl>${catat.join('')}
      <p class="catatan"><a href="${akarSitus}konversi-angka-kredit/">Hitung angka kredit dari predikat ini</a></p></div>`;
  }
  const akarSitus = (() => { try { return JSON.parse(document.getElementById('cfg').textContent).akar; } catch (e) { return './'; } })();
  akar.addEventListener('change', (e) => {
    if (e.target.name === 'pk-hasil') { st.h = e.target.value; satu(); simpanSt(); }
    if (e.target.name === 'pk-perilaku') { st.p = e.target.value; satu(); simpanSt(); }
  });
  kuadran.addEventListener('click', (e) => {
    const b = e.target.closest('.pk-sel'); if (!b) return;
    st.h = b.dataset.h; st.p = b.dataset.p; satu(); simpanSt();
    const fokus = $(`.pk-sel[data-h="${st.h}"][data-p="${st.p}"]`, kuadran); if (fokus) fokus.focus();
  });

  // ---- satu unit kerja
  const opsi = (pilih, awalan) => RATING.map((r) => `<option value="${r.id}"${r.id === pilih ? ' selected' : ''}>${awalan}: ${r.pendek.toLowerCase()}</option>`).join('');
  function gambarDaftar() {
    daftar.innerHTML = st.baris.map((b, i) => {
      const pk = predikatDari(b.h, b.p);
      return `<div class="pk-baris" role="listitem" data-i="${i}"><span class="pk-no">${i + 1}</span>
        <input class="pk-nama" type="text" value="${esc(b.n)}" maxlength="80" placeholder="Nama atau inisial" aria-label="Nama pegawai ${i + 1}">
        <select data-g="h" aria-label="Rating hasil kerja pegawai ${i + 1}">${opsi(b.h, 'Hasil')}</select>
        <select data-g="p" aria-label="Rating perilaku kerja pegawai ${i + 1}">${opsi(b.p, 'Perilaku')}</select>
        <span class="pk-chip pk-${pk}">${NAMA[pk]}</span>
        <button type="button" class="tombol tombol-teks hapus" aria-label="Hapus pegawai ${i + 1}">×</button></div>`;
    }).join('') || '<p class="bantu">Belum ada pegawai. Tambahkan dengan tombol di bawah.</p>';
  }
  function hitungSebaran() {
    const h = { sb: 0, b: 0, bp: 0, k: 0, sk: 0 };
    st.baris.forEach((b) => { h[predikatDari(b.h, b.p)]++; });
    return h;
  }
  function gambarRekap() {
    const org = st.org, hit = hitungSebaran(), cek = periksaPola(org, hit), n = cek.n;
    bantuOrg.textContent = (ORG.find((o) => o.id === org) || ORG[1]).kriteria;
    if (!n) { rekap.innerHTML = ''; return; }
    const atur = {};
    cek.hasil.forEach((x) => { if (x.aturan.p.length === 1) atur[x.aturan.p[0]] = x; });
    const baris = ['sb', 'b', 'bp', 'k', 'sk'].map((k) => {
      const a = atur[k];
      const status = a ? (a.ok ? '<span class="pk-ok">Sesuai</span>' : '<span class="pk-langgar">Tidak sesuai</span>') : '<span class="bantu">Bebas</span>';
      return `<tr><td><span class="pk-chip pk-${k}">${NAMA[k]}</span></td><td class="angka">${hit[k]}</td><td class="angka">${persen(hit[k] / n)}</td><td>${a ? a.batasTeks : '-'}</td><td>${status}</td></tr>`;
    }).join('');
    const gabung = cek.hasil.filter((x) => x.aturan.p.length > 1).map((x) => `<tr><td>${x.label}</td><td class="angka">${x.jml}</td><td class="angka">${persen(x.jml / n)}</td><td>${x.batasTeks}</td><td>${x.ok ? '<span class="pk-ok">Sesuai</span>' : '<span class="pk-langgar">Tidak sesuai</span>'}</td></tr>`).join('');
    const pesan = cek.hasil.filter((x) => !x.ok).map((x) => `<li>${x.pesan}</li>`).join('');
    rekap.innerHTML = `<div class="pk-rekap-isi"><div><h3>Sebaran ${n} pegawai, organisasi ${esc(namaOrg(org))}</h3>
      <div class="tabel-wadah"><table class="pk-tabel"><thead><tr><th>Predikat</th><th class="angka">Jumlah</th><th class="angka">Persen</th><th>Pola distribusi</th><th>Status</th></tr></thead><tbody>${baris}${gabung}</tbody></table></div>
      ${cek.ok ? '<p class="pk-hasil-ok">Sebaran ini sesuai panduan pola distribusi.</p>' : `<div class="peringatan"><p><b>Belum sesuai panduan pola distribusi.</b></p><ul>${pesan}</ul></div>`}
      ${cek.tidakMungkin ? `<p class="catatan">Dengan ${n} pegawai, batas paling sedikit setelah dibulatkan ke atas berjumlah lebih dari jumlah pegawai, sehingga pola tidak bisa dipenuhi persis. Pola ini ditetapkan untuk satuan kerja; untuk tim kecil, pakai sebagai pertimbangan.</p>` : ''}
      ${n < 10 && !cek.tidakMungkin ? '<p class="catatan">Untuk tim kurang dari 10 orang, pembulatan membuat batas terasa ketat. Pola ditetapkan pimpinan untuk satuan kerja, jadi gunakan hasil ini sebagai pertimbangan.</p>' : ''}</div>
      <figure class="pk-kurva"><figcaption>Kurva sebaran dan batas pola</figcaption>${grafik(org, hit, cek)}</figure></div>`;
  }
  function semua() { gambarRekap(); simpanSt(); }

  sOrg.value = st.org; iUnit.value = st.unit || ''; iPer.value = st.periode || '';
  sOrg.addEventListener('change', () => { st.org = sOrg.value; semua(); });
  iUnit.addEventListener('input', () => { st.unit = iUnit.value.slice(0, 120); simpanSt(); });
  iPer.addEventListener('input', () => { st.periode = iPer.value.slice(0, 60); simpanSt(); });
  daftar.addEventListener('input', (e) => {
    const r = e.target.closest('.pk-baris'); if (!r) return;
    const b = st.baris[+r.dataset.i]; if (!b) return;
    if (e.target.classList.contains('pk-nama')) { b.n = e.target.value.slice(0, 80); simpanSt(); }
  });
  daftar.addEventListener('change', (e) => {
    const r = e.target.closest('.pk-baris'); if (!r) return;
    const b = st.baris[+r.dataset.i]; if (!b || !e.target.dataset.g) return;
    b[e.target.dataset.g] = e.target.value;
    const pk = predikatDari(b.h, b.p), chip = $('.pk-chip', r);
    chip.className = 'pk-chip pk-' + pk; chip.textContent = NAMA[pk];
    semua();
  });
  daftar.addEventListener('click', (e) => {
    const t = e.target.closest('.hapus'); if (!t) return;
    const r = t.closest('.pk-baris'); st.baris.splice(+r.dataset.i, 1);
    gambarDaftar(); semua();
    const sisa = $$('.pk-baris .pk-nama', daftar); (sisa[Math.min(+r.dataset.i, sisa.length - 1)] || $('.pk-tambah', akar)).focus();
  });
  function tambah(k) {
    const mulai = st.baris.length;
    for (let i = 0; i < k && st.baris.length < 300; i++) st.baris.push(kosong());
    gambarDaftar(); semua();
    const el = $$('.pk-baris .pk-nama', daftar)[mulai]; if (el) el.focus();
  }
  $('.pk-tambah', akar).addEventListener('click', () => tambah(1));
  $('.pk-tambah5', akar).addEventListener('click', () => tambah(5));
  const bKosong = $('.pk-kosong', akar);
  let tunggu = null;
  bKosong.addEventListener('click', () => {
    if (!tunggu) { bKosong.textContent = 'Klik sekali lagi untuk mengosongkan'; tunggu = setTimeout(() => { bKosong.textContent = 'Kosongkan daftar'; tunggu = null; }, 3500); return; }
    clearTimeout(tunggu); tunggu = null; bKosong.textContent = 'Kosongkan daftar';
    st.baris = [kosong()]; gambarDaftar(); semua();
  });

  function teksRekap() {
    const hit = hitungSebaran(), cek = periksaPola(st.org, hit), n = cek.n;
    const L = [`Rekap predikat kinerja pegawai${st.unit ? ' ' + st.unit : ''}${st.periode ? ', ' + st.periode : ''}`, `Predikat kinerja organisasi: ${namaOrg(st.org)}`, ''];
    st.baris.forEach((b, i) => L.push(`${i + 1}. ${b.n || 'Pegawai ' + (i + 1)}: hasil kerja ${namaRating(b.h).toLowerCase()}, perilaku kerja ${namaRating(b.p).toLowerCase()} = ${NAMA[predikatDari(b.h, b.p)]}`));
    L.push('', 'Sebaran:');
    ['sb', 'b', 'bp', 'k', 'sk'].forEach((k) => L.push(`- ${NAMA[k]}: ${hit[k]} (${n ? persen(hit[k] / n) : '0%'})`));
    L.push('', cek.ok ? 'Sesuai panduan pola distribusi.' : 'Belum sesuai panduan pola distribusi:', ...cek.hasil.filter((x) => !x.ok).map((x) => '- ' + x.pesan));
    L.push('', 'Dihitung dengan Pangkatku (rahmat24434.github.io/pangkatku), bukan aplikasi resmi.');
    return L.join('\n');
  }
  $('.pk-salin', akar).addEventListener('click', (e) => salinTeks(teksRekap(), e.currentTarget));
  $('.pk-cetak', akar).addEventListener('click', () => {
    const hit = hitungSebaran(), cek = periksaPola(st.org, hit), n = cek.n;
    lembar.innerHTML = `<h2>Rekap predikat kinerja pegawai</h2><p class="sub">${esc(st.unit || '')}${st.unit && st.periode ? ', ' : ''}${esc(st.periode || '')}</p>
      <p>Predikat kinerja organisasi: <b>${esc(namaOrg(st.org))}</b></p>
      <table class="tabel-cetak"><thead><tr><th>No</th><th>Nama</th><th>Rating hasil kerja</th><th>Rating perilaku kerja</th><th>Predikat kinerja</th></tr></thead><tbody>
      ${st.baris.map((b, i) => `<tr><td>${i + 1}</td><td>${esc(b.n || '')}</td><td>${namaRating(b.h)}</td><td>${namaRating(b.p)}</td><td>${NAMA[predikatDari(b.h, b.p)]}</td></tr>`).join('')}</tbody></table>
      <h3>Sebaran predikat</h3><table class="tabel-cetak"><thead><tr><th>Predikat</th><th>Jumlah</th><th>Persen</th></tr></thead><tbody>
      ${['sb', 'b', 'bp', 'k', 'sk'].map((k) => `<tr><td>${NAMA[k]}</td><td>${hit[k]}</td><td>${n ? persen(hit[k] / n) : '0%'}</td></tr>`).join('')}</tbody></table>
      <p>${cek.ok ? 'Sebaran sesuai panduan pola distribusi.' : 'Catatan: ' + cek.hasil.filter((x) => !x.ok).map((x) => x.pesan).join(' ')}</p>
      <div class="ttd-cetak"><div></div><div><p>Pejabat penilai kinerja,</p><p class="ruang"></p><p>(.................................................)<br>NIP</p></div></div>
      <p class="kecil">Disusun dengan Pangkatku (rahmat24434.github.io/pangkatku). Bukan aplikasi resmi; penetapan predikat tetap di e-Kinerja instansi.</p>`;
    document.body.classList.add('cetak-predikat');
    const lepas = () => { document.body.classList.remove('cetak-predikat'); window.removeEventListener('afterprint', lepas); };
    window.addEventListener('afterprint', lepas);
    window.print();
    setTimeout(lepas, 1500);
  });

  satu(); gambarDaftar(); gambarRekap();
}
