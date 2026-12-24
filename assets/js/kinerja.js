// Rencana aksi e-Kinerja dan laporan harian ASN. Semua isian disimpan di peramban perangkat pengguna.
import { JABATAN } from './skp.js?v=61125f4499';

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const ROMAWI = ['I', 'II', 'III', 'IV'];
const TAHAP = ['persiapan', 'pelaksanaan', 'penyelesaian'];
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const simpan = (k, v) => { try { localStorage.setItem('pangkatku:' + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const ambil = (k, d) => { try { const v = JSON.parse(localStorage.getItem('pangkatku:' + k)); return v == null ? d : v; } catch (e) { return d; } };
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const ribuan = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const keMenit = (j) => { const m = /^(\d{1,2}):(\d{2})/.exec(j || ''); return m ? Number(m[1]) * 60 + Number(m[2]) : NaN; };
const keJam = (n) => String(Math.floor(n / 60) % 24).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
const lama = (n) => { const j = Math.floor(n / 60), m = n % 60; return j && m ? `${j} jam ${m} menit` : j ? `${j} jam` : `${m} menit`; };
const pecahTgl = (t) => t.split('-').map(Number);
const tglPanjang = (t) => { const [y, m, d] = pecahTgl(t); return `${HARI[new Date(y, m - 1, d).getDay()]}, ${d} ${BULAN[m - 1]} ${y}`; };
const tglSurat = (d) => `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
const hurufKecil = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const tsvSel = (s) => String(s == null ? '' : s).replace(/[\t\r\n]+/g, ' ').trim();

function isiJabatan(sel, pilih) {
  const kelompok = [...new Set(JABATAN.map((j) => j.kelompok))];
  sel.innerHTML = kelompok.map((k) => `<optgroup label="${k}">${JABATAN.filter((j) => j.kelompok === k).map((j) => `<option value="${j.id}">${j.nama}</option>`).join('')}</optgroup>`).join('');
  sel.value = JABATAN.some((j) => j.id === pilih) ? pilih : JABATAN[0].id;
}
const jabatanAwal = () => ambil('kinerja-jabatan', (ambil('skp', {}) || {}).jabatan || 'pranata-komputer');

// RHK diambil dari SKP yang sudah diubah di halaman Contoh SKP bila ada, selain itu dari contoh jabatan.
export function daftarRHK(id) {
  const j = JABATAN.find((x) => x.id === id) || JABATAN[0];
  const asli = j.rhk.map((r) => ({ teks: r.teks, aksi: r.aksi.slice(), bukti: r.bukti.slice(), target: r.iki[0][2] }));
  const ubah = ambil('skp-isi-' + j.id, null);
  if (!ubah || !ubah.html) return { j, rhk: asli, dariSkp: false };
  try {
    const doc = new DOMParser().parseFromString('<div>' + ubah.html + '</div>', 'text/html');
    const tabel = doc.querySelectorAll('table');
    const sel = (tr) => [...tr.querySelectorAll('td')].map((c) => c.textContent.trim());
    const A = [...tabel[0].querySelectorAll('tbody tr')].map(sel).filter((t) => t.length === 6);
    const B = [...tabel[1].querySelectorAll('tbody tr')].map(sel);
    const C = [...tabel[2].querySelectorAll('tbody tr')].map(sel);
    const rhk = A.map((a, i) => ({
      teks: a[2] || (asli[i] || {}).teks || '',
      target: a[5],
      aksi: B[i] && B[i].length >= 6 ? B[i].slice(2, 6) : ((asli[i] || {}).aksi || []),
      bukti: C[i] && C[i][2] ? C[i][2].split(/;\s*/).filter(Boolean) : ((asli[i] || {}).bukti || []),
    }));
    return rhk.length ? { j, rhk, dariSkp: true } : { j, rhk: asli, dariSkp: false };
  } catch (e) { return { j, rhk: asli, dariSkp: false }; }
}

// target kuantitas tahunan ("12 laporan") dibagi rata ke tiap periode; sisa pembagian diletakkan di periode akhir
function bagiTarget(teks, n) {
  const m = /^\s*(\d{1,3}(?:\.\d{3})+|\d+)\s+([^\d].*?)\s*$/.exec(teks || '');
  if (!m) return null;
  const total = Number(m[1].replace(/\./g, ''));
  if (!(total > 0)) return null;
  const dasar = Math.floor(total / n), sisa = total - dasar * n;
  return Array.from({ length: n }, (_, i) => dasar + (i >= n - sisa ? 1 : 0)).map((v) => (v ? ribuan(v) + ' ' + m[2] : '–'));
}

async function salinTeks(tombol, teks, label) {
  try { await navigator.clipboard.writeText(teks); tombol.textContent = 'Tersalin'; } catch (e) { tombol.textContent = 'Gagal menyalin'; }
  setTimeout(() => { tombol.textContent = label; }, 1800);
  const d = document.querySelector('.dukung'); if (d) d.hidden = false;
}
function cetakDengan(kelas) { document.body.classList.add(kelas); window.print(); setTimeout(() => document.body.classList.remove(kelas), 500); }
function unduh(nama, isi, jenis) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([isi], { type: jenis }));
  a.download = nama;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// ---------------------------------------------------------------- rencana aksi
export function alatRencanaAksi(akar) {
  const sJ = $('#ra-jabatan', akar), sP = $('#ra-periode', akar), iT = $('#ra-tahun', akar), lembar = $('#ra-lembar', akar), catatan = $('.ra-catatan', akar);
  const tahunIni = new Date().getFullYear();
  const awal = ambil('ra', { periode: 'triwulan', tahun: tahunIni + (new Date().getMonth() >= 10 ? 1 : 0) });
  isiJabatan(sJ, jabatanAwal());
  sP.value = awal.periode === 'bulan' ? 'bulan' : 'triwulan';
  iT.value = awal.tahun;
  const dasar = (() => { try { return JSON.parse(document.getElementById('cfg').textContent).akar || '../'; } catch (e) { return '../'; } })();
  const kunci = () => `ra-isi-${sJ.value}-${sP.value}`;
  const ce = (t) => `<td contenteditable="true">${esc(t)}</td>`;

  function judul(data) {
    const sub = $('[data-sub]', lembar);
    if (sub) sub.textContent = `${data.j.nama}. ${sP.value === 'bulan' ? 'Rencana aksi bulanan' : 'Rencana aksi triwulanan'}, tahun ${iT.value || tahunIni}.`;
  }
  function render() {
    const data = daftarRHK(sJ.value);
    simpan('kinerja-jabatan', sJ.value);
    simpan('ra', { periode: sP.value, tahun: iT.value });
    catatan.innerHTML = data.dariSkp
      ? `Rencana hasil kerja diambil dari SKP yang Anda ubah di halaman <a href="${dasar}contoh-skp/">contoh SKP</a>.`
      : `Rencana hasil kerja diambil dari contoh jabatan. Ubah dulu SKP Anda di halaman <a href="${dasar}contoh-skp/">contoh SKP</a> agar rencana aksi ikut menyesuaikan.`;
    const tersimpan = ambil(kunci(), null);
    if (tersimpan && tersimpan.html && String(tersimpan.tahun) === String(iT.value)) { lembar.innerHTML = tersimpan.html; judul(data); return; }
    const bulanan = sP.value === 'bulan', n = bulanan ? 12 : 4;
    let h = '<h2>Rencana aksi</h2><p class="sub" data-sub></p>';
    data.rhk.forEach((r, i) => {
      const target = bagiTarget(r.target, n);
      const baris = Array.from({ length: n }, (_, p) => {
        const aksi = r.aksi[bulanan ? Math.floor(p / 3) : p] || '';
        const teks = bulanan && aksi ? `${aksi} (${TAHAP[p % 3]})` : aksi;
        return `<tr><td class="periode-ra">${bulanan ? BULAN[p] : 'Triwulan ' + ROMAWI[p]}</td>${ce(teks)}${ce(target ? target[p] : '')}${ce(r.bukti.join('; '))}</tr>`;
      }).join('');
      h += `<h3>RHK ${i + 1}. <span>${esc(r.teks)}</span></h3><table><thead><tr><th class="periode-ra">Periode</th><th>Rencana aksi</th><th class="target-ra">Target periode</th><th>Bukti dukung</th></tr></thead><tbody>${baris}</tbody></table>`;
    });
    h += '<p class="skp-petunjuk">Klik teks di tabel untuk mengubahnya; perubahan tersimpan di perangkat ini. Target periode dibagi rata dari target kuantitas tahunan, jadi sesuaikan dengan jadwal kerja Anda. <button type="button" class="tombol tombol-teks kembalikan">Kembalikan ke contoh</button></p>';
    lembar.innerHTML = h;
    judul(data);
  }
  lembar.addEventListener('input', () => simpan(kunci(), { tahun: iT.value, html: lembar.innerHTML }));
  lembar.addEventListener('click', (e) => { if (e.target.closest('.kembalikan')) { simpan(kunci(), null); render(); } });
  [sJ, sP].forEach((x) => x.addEventListener('change', render));
  iT.addEventListener('change', render);
  $('.salin-ra', akar).addEventListener('click', (e) => {
    const baris = [];
    lembar.querySelectorAll('h2, .sub, h3, tr').forEach((n) => {
      if (n.tagName === 'TR') baris.push([...n.children].map((c) => tsvSel(c.innerText)).join('\t'));
      else baris.push((n.tagName === 'H3' ? '\n' : '') + tsvSel(n.innerText));
    });
    salinTeks(e.target, baris.join('\n'), 'Salin tabel');
  });
  $('.cetak-ra', akar).addEventListener('click', () => cetakDengan('cetak-ra'));
  // Tautan "Ubah contoh ini" di artikel: pilih jabatannya lalu gulir ke alat.
  document.querySelectorAll('a[data-jabatan]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    sJ.value = a.dataset.jabatan; sP.value = a.dataset.periode || 'triwulan';
    render();
    akar.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    sJ.focus({ preventScroll: true });
  }));
  render();
}

// ---------------------------------------------------------------- laporan harian
const UMUM = ['Mengikuti apel pagi', 'Mengikuti rapat koordinasi internal', 'Konsultasi dengan atasan langsung', 'Mengikuti pelatihan atau webinar pengembangan kompetensi', 'Mengarsipkan dokumen kegiatan'];
const TAMBAHAN = ['Melaksanakan tugas tambahan dari pimpinan', 'Menjadi panitia atau narasumber kegiatan', 'Mengikuti rapat koordinasi lintas unit kerja'];
const PROFIL = [['nama', 'Nama'], ['nip', 'NIP'], ['jabatan', 'Jabatan'], ['unit', 'Unit kerja'], ['atasan', 'Nama atasan langsung'], ['nipAtasan', 'NIP atasan langsung'], ['jabatanAtasan', 'Jabatan atasan langsung'], ['kota', 'Tempat penandatanganan']];
const labelRHK = (k) => (k >= 0 ? 'RHK ' + (k + 1) : k === -1 ? 'Tugas tambahan' : 'Kegiatan umum');

export function alatHarian(akar) {
  const sJ = $('#h-jabatan', akar), iTgl = $('#h-tgl', akar), iMulai = $('#h-mulai', akar), iSelesai = $('#h-selesai', akar), sR = $('#h-rhk', akar);
  const iUraian = $('#h-uraian', akar), iHasil = $('#h-hasil', akar), galat = $('[data-galat]', akar), chip = $('.chip-wadah', akar);
  const tSimpan = $('.h-simpan', akar), tBatal = $('.h-batal', akar), daftar = $('.harian-daftar', akar), judulHari = $('.harian-judul-hari', akar), totalHari = $('.harian-total', akar);
  const sBulan = $('#h-bulan', akar), iTahun = $('#h-tahun', akar), rekap = $('.rekap-isi', akar), lembarCetak = $('.lembar-cetak', akar);
  const wProfil = $('.profil-isian', akar), info = $('.cadangan-info', akar);
  let data = ambil('harian', { entri: [] });
  if (!Array.isArray(data.entri)) data = { entri: [] };
  const profil = { nama: '', nip: '', jabatan: '', unit: '', atasan: '', nipAtasan: '', jabatanAtasan: '', kota: '', ...ambil('harian-profil', {}) };
  let rhk = [], ubahId = null;

  isiJabatan(sJ, jabatanAwal());
  const kini = new Date();
  iTgl.value = iso(kini);
  sBulan.innerHTML = BULAN.map((b, i) => `<option value="${i + 1}">${b}</option>`).join('');
  sBulan.value = String(kini.getMonth() + 1);
  iTahun.value = kini.getFullYear();
  wProfil.innerHTML = PROFIL.map(([k, l]) => `<div class="medan"><label for="hp-${k}">${l}</label><input id="hp-${k}" data-k="${k}" type="text"${k.startsWith('nip') ? ' inputmode="numeric" maxlength="21"' : ' maxlength="120"'}></div>`).join('');
  PROFIL.forEach(([k]) => { $('#hp-' + k, akar).value = profil[k] || ''; });

  function simpanData() { if (!simpan('harian', data)) info.textContent = 'Penyimpanan peramban penuh atau tidak tersedia. Unduh cadangan agar catatan tidak hilang.'; }
  function isiRHK() {
    const d = daftarRHK(sJ.value);
    rhk = d.rhk;
    const pilih = sR.value;
    sR.innerHTML = rhk.map((r, i) => `<option value="${i}">RHK ${i + 1}. ${esc(r.teks)}</option>`).join('') + '<option value="-1">Tugas tambahan</option><option value="-2">Kegiatan umum (apel, rapat, pelatihan)</option>';
    if ([...sR.options].some((o) => o.value === pilih)) sR.value = pilih;
    if (!$('#hp-jabatan', akar).value) $('#hp-jabatan', akar).placeholder = d.j.nama;
    isiChip();
  }
  function isiChip() {
    const k = Number(sR.value);
    const saran = k >= 0 && rhk[k] ? [...rhk[k].aksi, ...rhk[k].bukti.map((b) => 'Menyiapkan ' + hurufKecil(b))] : k === -1 ? TAMBAHAN : UMUM;
    chip.innerHTML = [...new Set(saran.filter(Boolean))].map((t) => `<button type="button" class="chip">${esc(t)}</button>`).join('');
  }
  function jamAwal() {
    const hari = data.entri.filter((x) => x.tgl === iTgl.value);
    const akhir = hari.reduce((m, x) => Math.max(m, keMenit(x.selesai)), -1);
    const mulai = akhir >= 0 ? akhir : 8 * 60;
    iMulai.value = keJam(mulai);
    iSelesai.value = keJam(Math.min(mulai + 60, 23 * 60 + 55));
  }
  function bersihkan() {
    ubahId = null; iUraian.value = ''; iHasil.value = ''; galat.hidden = true;
    tSimpan.textContent = 'Tambah aktivitas'; tBatal.hidden = true;
    jamAwal();
  }
  function tampilHari() {
    const hari = data.entri.filter((x) => x.tgl === iTgl.value).sort((a, b) => keMenit(a.mulai) - keMenit(b.mulai));
    judulHari.textContent = iTgl.value ? tglPanjang(iTgl.value) : 'Aktivitas';
    daftar.innerHTML = hari.length ? hari.map((x) => `<li${x.id === ubahId ? ' class="diubah"' : ''}><span class="jam">${esc(x.mulai)}–${esc(x.selesai)}</span>
      <div><p>${esc(x.uraian)}</p><p class="kecil">${x.hasil ? 'Hasil: ' + esc(x.hasil) + '. ' : ''}${esc(labelRHK(x.rhk))}, ${lama(keMenit(x.selesai) - keMenit(x.mulai))}</p></div>
      <span class="aksi-baris"><button type="button" class="tombol-kecil ubah" data-id="${x.id}" aria-label="Ubah aktivitas ${esc(x.mulai)}">Ubah</button><button type="button" class="hapus" data-id="${x.id}" aria-label="Hapus aktivitas ${esc(x.mulai)}">×</button></span></li>`).join('')
      : '<li class="kosong">Belum ada aktivitas pada tanggal ini. Isi formulir lalu pilih Tambah aktivitas.</li>';
    const total = hari.reduce((s, x) => s + keMenit(x.selesai) - keMenit(x.mulai), 0);
    totalHari.textContent = hari.length ? `${hari.length} aktivitas, ${lama(total)}.` : '';
  }
  function entriBulan() {
    const awalan = iTahun.value + '-' + String(sBulan.value).padStart(2, '0') + '-';
    return data.entri.filter((x) => x.tgl.startsWith(awalan)).sort((a, b) => (a.tgl === b.tgl ? keMenit(a.mulai) - keMenit(b.mulai) : a.tgl < b.tgl ? -1 : 1));
  }
  function perRHK(es) {
    const g = new Map();
    es.forEach((x) => {
      const k = x.rhk + '|' + (x.rhkTeks || '');
      const v = g.get(k) || { rhk: x.rhk, teks: x.rhkTeks || labelRHK(x.rhk), n: 0, menit: 0, hasil: [] };
      v.n++; v.menit += keMenit(x.selesai) - keMenit(x.mulai);
      if (x.hasil && !v.hasil.includes(x.hasil)) v.hasil.push(x.hasil);
      g.set(k, v);
    });
    return [...g.values()].sort((a, b) => (a.rhk < 0) - (b.rhk < 0) || (a.rhk >= 0 ? a.rhk - b.rhk : b.rhk - a.rhk));
  }
  function tampilRekap() {
    const es = entriBulan();
    const bulanTeks = BULAN[Number(sBulan.value) - 1] + ' ' + iTahun.value;
    if (!es.length) { rekap.innerHTML = `<p class="kosong">Belum ada aktivitas tercatat pada ${esc(bulanTeks)}.</p>`; return; }
    const menit = es.reduce((s, x) => s + keMenit(x.selesai) - keMenit(x.mulai), 0);
    const hari = new Set(es.map((x) => x.tgl)).size;
    const g = perRHK(es);
    rekap.innerHTML = `<p class="rekap-ringkas"><b>${es.length}</b> aktivitas pada <b>${hari}</b> hari, total <b>${lama(menit)}</b>.</p>
      <h3>Per rencana hasil kerja</h3><p class="bantu">Bahan untuk mengisi realisasi rencana aksi dan bukti dukung di e-Kinerja.</p>
      <div class="tabel-wadah"><table class="tabel-rekap"><thead><tr><th>Rencana hasil kerja</th><th class="angka">Aktivitas</th><th class="angka">Waktu</th><th>Hasil yang tercatat</th></tr></thead><tbody>
      ${g.map((v) => `<tr><td>${v.rhk >= 0 ? `<b>${labelRHK(v.rhk)}.</b> ` : ''}${esc(v.rhk >= 0 ? v.teks : labelRHK(v.rhk))}</td><td class="angka">${v.n}</td><td class="angka">${lama(v.menit)}</td><td>${esc(v.hasil.join('; ')) || '–'}</td></tr>`).join('')}</tbody></table></div>
      <h3>Per tanggal</h3>
      <div class="tabel-wadah"><table class="tabel-rekap"><thead><tr><th>Tanggal</th><th class="waktu">Waktu</th><th>Uraian aktivitas</th><th>Hasil</th><th>Keterangan</th></tr></thead><tbody>
      ${es.map((x) => `<tr><td>${esc(tglPanjang(x.tgl))}</td><td class="waktu">${esc(x.mulai)}–${esc(x.selesai)}</td><td>${esc(x.uraian)}</td><td>${esc(x.hasil) || '–'}</td><td>${esc(labelRHK(x.rhk))}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function segarkan() { tampilHari(); tampilRekap(); }

  function simpanEntri() {
    const m = keMenit(iMulai.value), s = keMenit(iSelesai.value), uraian = iUraian.value.trim();
    const salah = !iTgl.value ? 'Isi tanggal aktivitas.' : !uraian ? 'Isi uraian aktivitas.' : !(m >= 0) || !(s >= 0) ? 'Isi jam mulai dan jam selesai.' : s <= m ? 'Jam selesai harus setelah jam mulai.' : '';
    if (salah) { galat.textContent = salah; galat.hidden = false; return; }
    const k = Number(sR.value);
    const baru = { id: ubahId || Date.now().toString(36) + Math.random().toString(36).slice(2, 6), tgl: iTgl.value, mulai: iMulai.value, selesai: iSelesai.value, rhk: k, rhkTeks: k >= 0 && rhk[k] ? rhk[k].teks : '', uraian, hasil: iHasil.value.trim() };
    const tumpang = data.entri.find((x) => x.id !== baru.id && x.tgl === baru.tgl && keMenit(x.mulai) < s && m < keMenit(x.selesai));
    data.entri = data.entri.filter((x) => x.id !== baru.id).concat(baru);
    simpanData();
    const ganti = baru.tgl.slice(0, 7);
    sBulan.value = String(Number(ganti.slice(5, 7))); iTahun.value = ganti.slice(0, 4);
    bersihkan();
    segarkan();
    if (tumpang) { galat.textContent = `Tersimpan. Jamnya bertumpang dengan aktivitas ${tumpang.mulai}–${tumpang.selesai}; periksa lagi bila perlu.`; galat.hidden = false; }
    const d = document.querySelector('.dukung'); if (d) d.hidden = false;
  }

  function teksRekap() {
    const es = entriBulan();
    const baris = [`Rekap aktivitas harian ${BULAN[Number(sBulan.value) - 1]} ${iTahun.value}`, '', 'Rencana hasil kerja\tAktivitas\tWaktu\tHasil yang tercatat'];
    perRHK(es).forEach((v) => baris.push([tsvSel(v.rhk >= 0 ? labelRHK(v.rhk) + '. ' + v.teks : labelRHK(v.rhk)), v.n, lama(v.menit), tsvSel(v.hasil.join('; '))].join('\t')));
    baris.push('', 'Tanggal\tMulai\tSelesai\tUraian aktivitas\tHasil\tKeterangan');
    es.forEach((x) => baris.push([tglPanjang(x.tgl), x.mulai, x.selesai, tsvSel(x.uraian), tsvSel(x.hasil), labelRHK(x.rhk)].join('\t')));
    return baris.join('\n');
  }
  function csv() {
    const sel = (v) => { let t = String(v == null ? '' : v); if (/^[=+\-@]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
    const rows = [['Tanggal', 'Mulai', 'Selesai', 'Durasi (menit)', 'Uraian aktivitas', 'Hasil', 'Keterangan', 'Rencana hasil kerja']];
    entriBulan().forEach((x) => rows.push([x.tgl, x.mulai, x.selesai, keMenit(x.selesai) - keMenit(x.mulai), x.uraian, x.hasil, labelRHK(x.rhk), x.rhkTeks]));
    return '﻿' + rows.map((r) => r.map(sel).join(';')).join('\r\n');
  }
  function bangunCetak() {
    const es = entriBulan();
    const p = { ...profil, jabatan: profil.jabatan || (JABATAN.find((j) => j.id === sJ.value) || {}).nama || '' };
    const legenda = perRHK(es).filter((v) => v.rhk >= 0).map((v) => `<li><b>${labelRHK(v.rhk)}</b>: ${esc(v.teks)}</li>`).join('');
    const menit = es.reduce((s, x) => s + keMenit(x.selesai) - keMenit(x.mulai), 0);
    const garis = '……………………………';
    lembarCetak.innerHTML = `<h2>Laporan kegiatan harian</h2><p class="sub">Bulan ${BULAN[Number(sBulan.value) - 1]} ${esc(iTahun.value)}</p>
      <table class="identitas-cetak"><tbody>${[['Nama', p.nama], ['NIP', p.nip], ['Jabatan', p.jabatan], ['Unit kerja', p.unit]].map(([l, v]) => `<tr><td>${l}</td><td>: ${esc(v) || garis}</td></tr>`).join('')}</tbody></table>
      <table class="tabel-cetak"><thead><tr><th class="no">No</th><th>Hari, tanggal</th><th>Waktu</th><th>Uraian kegiatan</th><th>Hasil</th><th>Keterangan</th></tr></thead><tbody>
      ${es.map((x, i) => `<tr><td class="no">${i + 1}</td><td>${esc(tglPanjang(x.tgl))}</td><td>${esc(x.mulai)}–${esc(x.selesai)}</td><td>${esc(x.uraian)}</td><td>${esc(x.hasil)}</td><td>${esc(labelRHK(x.rhk))}</td></tr>`).join('') || '<tr><td colspan="6">Belum ada aktivitas tercatat.</td></tr>'}
      </tbody></table>
      <p>Jumlah: ${es.length} kegiatan, ${lama(menit)}.</p>
      ${legenda ? `<ul class="legenda">${legenda}</ul>` : ''}
      <div class="ttd-cetak"><div><p>Mengetahui,</p><p>${esc(p.jabatanAtasan) || 'Atasan langsung'},</p><p class="ruang"></p><p><b>${esc(p.atasan) || garis}</b></p><p>NIP ${esc(p.nipAtasan) || garis}</p></div>
      <div><p>${p.kota ? esc(p.kota) + ', ' : ''}${tglSurat(new Date())}</p><p>Yang melaporkan,</p><p class="ruang"></p><p><b>${esc(p.nama) || garis}</b></p><p>NIP ${esc(p.nip) || garis}</p></div></div>`;
  }

  // ---------------------------------------------------------- peristiwa
  sJ.addEventListener('change', () => { simpan('kinerja-jabatan', sJ.value); isiRHK(); });
  sR.addEventListener('change', isiChip);
  chip.addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) { iUraian.value = b.textContent; iUraian.focus(); } });
  iTgl.addEventListener('change', () => { if (!ubahId) jamAwal(); tampilHari(); });
  iMulai.addEventListener('change', () => { const m = keMenit(iMulai.value), s = keMenit(iSelesai.value); if (m >= 0 && !(s > m)) iSelesai.value = keJam(Math.min(m + 60, 23 * 60 + 55)); });
  tSimpan.addEventListener('click', simpanEntri);
  [iUraian, iHasil].forEach((x) => x.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); simpanEntri(); } }));
  tBatal.addEventListener('click', () => { bersihkan(); tampilHari(); });
  daftar.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const x = data.entri.find((y) => y.id === b.dataset.id); if (!x) return;
    if (b.classList.contains('hapus')) {
      if (!b.dataset.yakin) { b.dataset.yakin = '1'; b.textContent = 'Hapus?'; b.classList.add('yakin'); setTimeout(() => { if (b.isConnected) { delete b.dataset.yakin; b.textContent = '×'; b.classList.remove('yakin'); } }, 3000); return; }
      data.entri = data.entri.filter((y) => y.id !== x.id); simpanData();
      if (ubahId === x.id) bersihkan();
      segarkan(); return;
    }
    ubahId = x.id;
    iTgl.value = x.tgl; iMulai.value = x.mulai; iSelesai.value = x.selesai; iUraian.value = x.uraian; iHasil.value = x.hasil || '';
    sR.value = [...sR.options].some((o) => Number(o.value) === x.rhk) ? String(x.rhk) : '-2';
    isiChip();
    tSimpan.textContent = 'Simpan perubahan'; tBatal.hidden = false; galat.hidden = true;
    tampilHari();
    iUraian.focus();
  });
  [sBulan, iTahun].forEach((x) => x.addEventListener('change', tampilRekap));
  wProfil.addEventListener('input', (e) => { const k = e.target.dataset.k; if (k) { profil[k] = e.target.value; simpan('harian-profil', profil); } });
  $('.salin-rekap', akar).addEventListener('click', (e) => salinTeks(e.target, teksRekap(), 'Salin rekap'));
  $('.unduh-csv', akar).addEventListener('click', () => unduh(`laporan-harian-${iTahun.value}-${String(sBulan.value).padStart(2, '0')}.csv`, csv(), 'text/csv;charset=utf-8'));
  $('.cetak-harian', akar).addEventListener('click', () => { bangunCetak(); cetakDengan('cetak-harian'); });
  $('.unduh-cadangan', akar).addEventListener('click', () => {
    unduh(`cadangan-laporan-harian-${iso(new Date())}.json`, JSON.stringify({ aplikasi: 'pangkatku-laporan-harian', versi: 1, dibuat: new Date().toISOString(), profil, entri: data.entri }, null, 1), 'application/json');
    info.textContent = `Cadangan berisi ${data.entri.length} aktivitas sudah diunduh. Simpan berkasnya di tempat aman.`;
  });
  $('.pulihkan', akar).addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f) return;
    try {
      const isi = JSON.parse(await f.text());
      const masuk = (Array.isArray(isi.entri) ? isi.entri : []).filter((x) => x && typeof x.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.tgl) && keMenit(x.mulai) >= 0 && keMenit(x.selesai) > keMenit(x.mulai) && typeof x.uraian === 'string')
        .map((x) => ({ id: x.id.slice(0, 40), tgl: x.tgl, mulai: x.mulai.slice(0, 5), selesai: x.selesai.slice(0, 5), rhk: Number.isInteger(x.rhk) ? x.rhk : -2, rhkTeks: String(x.rhkTeks || '').slice(0, 400), uraian: x.uraian.slice(0, 300), hasil: String(x.hasil || '').slice(0, 200) }));
      if (!masuk.length) { info.textContent = 'Berkas itu tidak berisi catatan laporan harian Pangkatku.'; return; }
      const ada = new Set(data.entri.map((x) => x.id));
      const baru = masuk.filter((x) => !ada.has(x.id));
      data.entri = data.entri.concat(baru);
      simpanData();
      if (isi.profil && typeof isi.profil === 'object') PROFIL.forEach(([k]) => { if (!profil[k] && typeof isi.profil[k] === 'string') { profil[k] = isi.profil[k].slice(0, 120); $('#hp-' + k, akar).value = profil[k]; } });
      simpan('harian-profil', profil);
      info.textContent = `${baru.length} aktivitas dipulihkan${masuk.length - baru.length ? `, ${masuk.length - baru.length} sudah ada sebelumnya` : ''}.`;
      segarkan();
    } catch (err) { info.textContent = 'Berkas cadangan tidak bisa dibaca. Pilih berkas .json yang diunduh dari halaman ini.'; }
  });

  isiRHK();
  jamAwal();
  segarkan();
}
