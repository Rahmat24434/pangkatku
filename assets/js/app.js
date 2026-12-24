// Pengendali halaman Pangkatku.
import { rupiah, tanggal, terbilang } from './angka.js?v=e39c6fe309';
import { GAJI, GOLONGAN, PANGKAT, PREDIKAT, PERSEN, JENJANG, URUTAN_JENJANG, MIN_BULAN_PANGKAT, PENSIUN } from './data.js?v=af5467aca8';
import { indeks, tahunDari, namaBulan, tmt, indeksHariIni, lamaBulan, fAK, akTahun, akPeriode, target, simulasi, gajiPokok, batasMKG, jadwalKGB, tanggalBUP, selisih, pensiunPokok, bacaNIP } from './hitung.js?v=cd3f6cea0c';
import { JABATAN, BERAKHLAK } from './skp.js?v=61125f4499';
import { alatUji } from './uji.js?v=f253f8d045';
import { alatRencanaAksi, alatHarian } from './kinerja.js?v=b31e395cfc';
import { alatBerkas } from './berkas.js?v=37300f58a9';
import { alatPohon } from './pohon.js?v=7e20b9015d';
import { alatPredikat } from './predikat.js?v=a0ceaab232';
import { isoBulan, geserBulan, panelKalender, pasangKalender } from './kalender.js?v=71f2c36a79';

const cfg = JSON.parse(document.getElementById('cfg').textContent);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const simpan = (k, v) => { try { localStorage.setItem('pangkatku:' + k, JSON.stringify(v)); } catch (e) { /* penyimpanan tidak tersedia */ } };
const ambil = (k, d) => { try { const v = JSON.parse(localStorage.getItem('pangkatku:' + k)); return v == null ? d : v; } catch (e) { return d; } };
const bacaAngka = (s) => { const v = Number(String(s || '').trim().replace(/\./g, '').replace(',', '.')); return Number.isFinite(v) ? v : NaN; };
const KINI = indeksHariIni();
const THN = tahunDari(KINI);
// SKP disusun menjelang dan pada awal tahun: November dan Desember memakai tahun depan, bulan lain memakai tahun berjalan.
const THN_SKP = THN + (KINI % 12 >= 10 ? 1 : 0);
const BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const namaPredikat = (id) => (PREDIKAT.find((p) => p.id === id) || {}).nama || '';
const garisPangkat = (g) => { const n = 'abcde'.indexOf(g.split('/')[1]) + 1; return '<span class="garis-pangkat" aria-hidden="true">' + [0, 1, 2, 3].map((i) => `<b class="${i < Math.min(n, 4) ? '' : 'kosong'}"></b>`).join('') + '</span>'; };
const golLengkap = (g) => g + ' ' + PANGKAT[g];
const isoLokal = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

function tampilDukung() { const d = $('.dukung'); if (d) d.hidden = false; }
function bacaBT(id) { const b = Number($('#' + id + '-bln').value), t = Number($('#' + id + '-thn').value); return t >= 1960 && t <= 2100 ? indeks(t, b) : null; }
function isiBT(id, i) { if (i == null) return; $('#' + id + '-bln').value = String((i % 12) + 1); $('#' + id + '-thn').value = String(Math.floor(i / 12)); }

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(cfg.sw).catch(() => {});
// di layar sempit menu bisa digeser; tampilkan menu halaman yang sedang dibuka
{ const nav = $('.navigasi'), aktif = $('.navigasi [aria-current]'); if (nav && aktif && nav.scrollWidth > nav.clientWidth) nav.scrollLeft += aktif.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - aktif.offsetWidth) / 2; }

// ---------------------------------------------------------------- kenaikan pangkat
function alatKarier(akar) {
  const sJ = $('#k-jenjang', akar), sG = $('#k-gol', akar), iAK = $('#k-ak', akar), sP = $('#k-predikat', akar), wadahTahun = $('.predikat-tahun', akar);
  const hasil = $('.hasil', akar), papan = $('.papan', akar);
  const awal = ambil('karier', { jenjang: 'ahliPertama', gol: 'III/a', tmt: indeks(THN - 3, 4), ak: '31,25', per: indeks(THN - 1, 12), predikat: 'b', perTahun: {} });
  let perTahun = awal.perTahun || {};
  let acaraKarier = [];
  pasangKalender(akar, () => acaraKarier, 'pengingat-kenaikan-pangkat.ics', 'Pangkatku: kenaikan pangkat');

  function isiGol(pilih) {
    const J = JENJANG[sJ.value];
    const bawah = (() => { // golongan sebelum naik pangkat setelah naik jenjang
      const i = GOLONGAN.indexOf(J.gol[0]);
      return i > 0 && URUTAN_JENJANG.some((id) => JENJANG[id].naik === sJ.value) ? GOLONGAN[i - 1] : null;
    })();
    const daftar = (bawah ? [[bawah, golLengkap(bawah) + ' (belum naik pangkat)']] : []).concat(J.gol.map((g) => [g, golLengkap(g)]));
    sG.innerHTML = daftar.map(([g, n]) => `<option value="${g}">${n}</option>`).join('');
    sG.value = daftar.some(([g]) => g === pilih) ? pilih : J.gol[0];
  }
  function isiTahun() {
    const per = bacaBT('k-per') ?? KINI;
    const mulai = tahunDari(per + 1);
    wadahTahun.innerHTML = Array.from({ length: 8 }, (_, k) => mulai + k).map((t) =>
      `<label>${t}<select data-tahun="${t}"><option value="">Ikut pilihan</option>${PREDIKAT.map((p) => `<option value="${p.id}"${perTahun[t] === p.id ? ' selected' : ''}>${p.nama}</option>`).join('')}</select></label>`).join('');
  }

  sJ.value = awal.jenjang; isiGol(awal.gol);
  isiBT('k-tmt', awal.tmt); isiBT('k-per', awal.per);
  iAK.value = awal.ak; sP.value = awal.predikat;
  isiTahun();

  function hitung() {
    const jenjang = sJ.value, gol = sG.value, tmtGol = bacaBT('k-tmt'), per = bacaBT('k-per');
    const ak = bacaAngka(iAK.value);
    simpan('karier', { jenjang, gol, tmt: tmtGol, ak: iAK.value, per, predikat: sP.value, perTahun });
    if (tmtGol == null || per == null || !Number.isFinite(ak) || ak < 0) {
      hasil.innerHTML = '<div class="ringkas"><p>Lengkapi TMT pangkat, angka kredit, dan bulan perhitungannya.</p></div>';
      papan.innerHTML = '';
      return;
    }
    const pilih = (thn) => perTahun[thn] || sP.value;
    const sim = simulasi({ jenjang, gol, ak, tmtGol, mulai: per + 1, batas: per + 12 * 36, predikatTahun: pilih });
    const simSB = simulasi({ jenjang, gol, ak, tmtGol, mulai: per + 1, batas: per + 12 * 36, predikatTahun: () => 'sb' });
    const tg = target(jenjang, gol);
    const J = JENJANG[jenjang];
    const per1 = sim.ev.find((e) => e.jenis === 'kp' || e.jenis === 'kj');
    const perSB = simSB.ev.find((e) => e.jenis === 'kp' || e.jenis === 'kj');
    let judul, besar = '', kemajuan = '';
    if (!tg.jenis) judul = 'Anda sudah di pangkat dan jenjang tertinggi jalur ini';
    else if (tg.dibawah) judul = `Naik pangkat ke ${golLengkap(tg.ke)}`;
    else if (tg.jenis === 'kp') judul = `Naik pangkat ke ${golLengkap(tg.ke)}`;
    else judul = `Naik jenjang ke ${JENJANG[tg.ke].nama}, lalu pangkat ${tg.golKe}`;
    if (tg.jenis && !tg.dibawah) {
      const kurang = Math.max(0, tg.ambang - ak);
      besar = `<p class="angka-besar">${fAK(ak)}<small>dari ${fAK(tg.ambang)} angka kredit</small></p>`;
      kemajuan = `<div class="kemajuan" role="progressbar" aria-valuemin="0" aria-valuemax="${tg.ambang}" aria-valuenow="${Math.min(ak, tg.ambang)}"><i style="width:${Math.min(100, (ak / tg.ambang) * 100).toFixed(1)}%"></i></div>
        <p>${kurang > 0 ? `Kurang <b>${fAK(kurang)}</b> angka kredit, per ${namaBulan(per)}.` : 'Angka kredit sudah cukup.'}</p>`;
    } else if (tg.dibawah) {
      besar = `<p>Kenaikan pangkat ini memakai angka kredit kenaikan jenjang yang sudah dicapai, tinggal menunggu syarat 2 tahun dalam pangkat.</p>`;
    }
    const rinci = [];
    if (tg.jenis) {
      rinci.push(['Angka kredit per tahun (' + namaPredikat(sP.value) + ')', fAK(akTahun(jenjang, sP.value))]);
      rinci.push(['Perkiraan TMT', per1 ? tmt(per1.i) : 'Lebih dari 36 tahun']);
      if (perSB && (!per1 || perSB.i < per1.i)) rinci.push(['Bila selalu Sangat Baik', tmt(perSB.i)]);
      rinci.push(['Syarat 2 tahun dalam pangkat terpenuhi', tmt(tmtGol + MIN_BULAN_PANGKAT)]);
    }
    const peringatan = [];
    if ((PERSEN[sP.value] || 0) < 100) peringatan.push('Predikat di bawah Baik menunda kenaikan pangkat dan jenjang, karena keduanya mensyaratkan predikat paling rendah Baik.');
    if (tg.jenis === 'kj') peringatan.push(`Naik jenjang ke ${JENJANG[tg.ke].nama} juga mensyaratkan lulus uji kompetensi dan tersedia kebutuhan jabatan.`);
    if (per1 && per1.i <= KINI) peringatan.push(`Menurut perkiraan ini, syaratnya sudah terpenuhi sejak ${tmt(per1.i)}. Bila belum diusulkan, minta penetapan angka kredit terbaru ke pengelola kepegawaian.`);
    if (per < KINI - 13) peringatan.push(`Perhitungan dimulai dari ${namaBulan(per + 1)}. Bila sudah ada PAK yang lebih baru, isi angka kreditnya agar perkiraan lebih tepat.`);
    const tabelTahun = sim.perTahun.slice(0, 12).map((r) => `<tr><td>${r.tahun}</td><td>${JENJANG[r.jenjang].nama}</td><td>${namaPredikat(r.predikat)}</td><td class="angka">${fAK(r.ak)}</td></tr>`).join('');
    acaraKarier = [];
    if (per1 && per1.i > KINI) acaraKarier.push({ judul: per1.jenis === 'kp' ? `Perkiraan kenaikan pangkat ke ${per1.ke}` : `Perkiraan kenaikan jenjang ke ${JENJANG[per1.ke].nama}`, tanggal: isoBulan(per1.i),
      ket: 'Perkiraan dari Pangkatku. Siapkan usul dan cocokkan dengan penetapan angka kredit terbaru sebelum periode usul dibuka.', ingat: [90, 30] });
    if (tg.jenis && tmtGol + MIN_BULAN_PANGKAT > KINI && (!per1 || tmtGol + MIN_BULAN_PANGKAT !== per1.i)) acaraKarier.push({ judul: 'Syarat 2 tahun dalam pangkat terpenuhi', tanggal: isoBulan(tmtGol + MIN_BULAN_PANGKAT),
      ket: 'Perkiraan dari Pangkatku. Kenaikan pangkat jabatan fungsional mensyaratkan paling singkat 2 tahun dalam pangkat terakhir.', ingat: [30] });
    hasil.innerHTML = `<div class="ringkas"><h2>${esc(judul)}</h2>${besar}${kemajuan}
      ${rinci.length ? '<dl class="rincian">' + rinci.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('') + '</dl>' : ''}
      ${peringatan.map((p) => `<p class="peringatan">${p}</p>`).join('')}
      <details class="catatan"><summary>Rincian angka kredit per tahun</summary><div class="tabel-wadah"><table><thead><tr><th>Tahun</th><th>Jenjang</th><th>Predikat</th><th class="angka">Angka kredit</th></tr></thead><tbody>${tabelTahun}</tbody></table></div>
      <p>Tahun pertama hanya menghitung bulan setelah ${namaBulan(per)}.</p></details>${panelKalender(acaraKarier)}</div>`;
    // tangga pangkat: pangkat sekarang dan perkiraan berikutnya
    const anak = [];
    let jenjangKini = jenjang;
    anak.push({ g: gol, kelas: 'kini', ket: `<strong>${PANGKAT[gol]}</strong>${J.nama}, sejak ${tmt(tmtGol)}`, tgl: 'Sekarang' });
    let catatanKJ = null;
    for (const e of sim.ev) {
      if (e.jenis === 'kj') { catatanKJ = { ke: e.ke, i: e.i }; jenjangKini = e.ke; continue; }
      if (e.jenis !== 'kp') continue;
      let ket = `<strong>${PANGKAT[e.ke]}</strong>${JENJANG[e.jenjang].nama}`;
      if (catatanKJ) ket += catatanKJ.i === e.i ? ', bersamaan dengan naik jenjang' : `, naik jenjang lebih dulu pada ${tmt(catatanKJ.i)}`;
      anak.push({ g: e.ke, kelas: catatanKJ ? 'jenjang-baru' : '', ket, tgl: 'Perkiraan ' + tmt(e.i) });
      catatanKJ = null;
      if (anak.length >= 7) break;
    }
    if (catatanKJ) anak.push({ g: '', kelas: 'jenjang-baru', ket: `<strong>Naik jenjang ke ${JENJANG[catatanKJ.ke].nama}</strong>`, tgl: 'Perkiraan ' + tmt(catatanKJ.i) });
    papan.innerHTML = anak.reverse().map((a) => `<li class="${a.kelas}">${a.g ? garisPangkat(a.g) : '<span></span>'}<span class="gol">${a.g || ''}</span><span class="ket">${a.ket}<span class="tgl">${a.tgl}</span></span></li>`).join('');
    tampilDukung();
  }
  sJ.addEventListener('change', () => { isiGol(sG.value); hitung(); });
  $('#k-per-bln', akar).addEventListener('change', () => { isiTahun(); hitung(); });
  $('#k-per-thn', akar).addEventListener('change', () => { isiTahun(); hitung(); });
  wadahTahun.addEventListener('change', (e) => { const t = e.target.dataset.tahun; if (!t) return; if (e.target.value) perTahun[t] = e.target.value; else delete perTahun[t]; hitung(); });
  [sG, sP, $('#k-tmt-bln', akar), $('#k-tmt-thn', akar)].forEach((x) => x.addEventListener('change', hitung));
  iAK.addEventListener('input', hitung);
  $('#k-tmt-thn', akar).addEventListener('input', hitung);
  hitung();
}

// ---------------------------------------------------------------- konversi
function alatKonversi(akar) {
  const daftar = $('.periode-daftar', akar), jumlahSel = $('.jumlah-ak', akar), iAwal = $('#kv-awal', akar), out = $('.hasil-konversi', akar);
  const triwulan = (thn, jenjang = 'ahliPertama', predikat = 'b') => [0, 3, 6, 9].map((m) => ({ mulai: indeks(thn, m + 1), sampai: indeks(thn, m + 3), jenjang, predikat }));
  let baris = ambil('konversi', null) || triwulan(THN);
  iAwal.value = ambil('konversi-awal', '0');
  const btSel = (k, i, judul, n) => `<fieldset class="medan bt"><legend>${judul}</legend><div class="pasang"><select data-k="${k}-b" aria-label="Bulan ${judul.toLowerCase()} periode ${n + 1}">${BULAN_PENDEK.map((b, j) => `<option value="${j}"${i % 12 === j ? ' selected' : ''}>${b}</option>`).join('')}</select><input data-k="${k}-t" type="number" inputmode="numeric" value="${Math.floor(i / 12)}" aria-label="Tahun ${judul.toLowerCase()} periode ${n + 1}"></div></fieldset>`;
  function render() {
    daftar.innerHTML = baris.map((r, n) => `<div class="periode" role="listitem" data-n="${n}">${btSel('mulai', r.mulai, 'Mulai', n)}${btSel('sampai', r.sampai, 'Sampai', n)}
      <label class="medan">Jenjang<select data-k="jenjang">${URUTAN_JENJANG.map((id) => `<option value="${id}"${id === r.jenjang ? ' selected' : ''}>${JENJANG[id].nama}</option>`).join('')}</select></label>
      <label class="medan">Predikat<select data-k="predikat">${PREDIKAT.map((p) => `<option value="${p.id}"${p.id === r.predikat ? ' selected' : ''}>${p.nama}</option>`).join('')}</select></label>
      <p class="periode-ak"><span>Angka kredit</span><b data-ak></b></p><button type="button" class="hapus" aria-label="Hapus periode ${n + 1}">×</button></div>`).join('');
    hitung();
  }
  function hitung() {
    let total = 0;
    baris.forEach((r, n) => {
      const bln = Math.max(0, r.sampai - r.mulai + 1);
      const ak = akPeriode(r.jenjang, r.predikat, bln);
      total += ak;
      const sel = $(`.periode[data-n="${n}"] [data-ak]`, daftar);
      if (sel) sel.textContent = bln ? fAK(ak) + ' (' + bln + ' bulan)' : 'Periode tidak valid';
    });
    jumlahSel.textContent = fAK(total);
    const awal = bacaAngka(iAwal.value) || 0;
    const akhir = baris.length ? baris[baris.length - 1] : null;
    let info = '';
    if (akhir) {
      const J = JENJANG[akhir.jenjang];
      const target = J.gol.map((g) => J.ambang[g]).filter(Boolean).map((a, k) => (a.kp ? `${a.kp} untuk ${J.gol[k + 1]}` : `${a.kj} untuk naik jenjang`)).join(', ');
      if (target) info = `<p class="catatan">Kebutuhan angka kredit kumulatif jenjang ${J.nama}: ${target}.</p>`;
    }
    out.innerHTML = `<div class="ringkas"><h2>Angka kredit kumulatif</h2><p class="angka-besar">${fAK(awal + total)}</p>
      <dl class="rincian"><dt>Angka kredit sebelumnya</dt><dd>${fAK(awal)}</dd><dt>Dari periode di atas</dt><dd>${fAK(total)}</dd></dl>${info}
      <p class="catatan">Lanjutkan ke <a href="${cfg.akar}">perkiraan kenaikan pangkat</a> dengan angka kredit kumulatif ini.</p></div>`;
    simpan('konversi', baris); simpan('konversi-awal', iAwal.value);
    tampilDukung();
  }
  function ubah(e) {
    const kotak = e.target.closest('.periode'); if (!kotak) return;
    const r = baris[+kotak.dataset.n], k = e.target.dataset.k;
    if (!k) return;
    if (k === 'jenjang' || k === 'predikat') r[k] = e.target.value;
    else {
      const [nama] = k.split('-');
      const b = Number($(`[data-k="${nama}-b"]`, kotak).value), t = Number($(`[data-k="${nama}-t"]`, kotak).value);
      if (t >= 1960 && t <= 2100) r[nama] = t * 12 + b;
    }
    hitung();
  }
  daftar.addEventListener('input', ubah);
  daftar.addEventListener('change', ubah);
  daftar.addEventListener('click', (e) => { if (!e.target.closest('.hapus')) return; baris.splice(+e.target.closest('.periode').dataset.n, 1); render(); });
  $('.tambah-periode', akar).addEventListener('click', () => {
    const akhir = baris[baris.length - 1];
    baris.push(akhir ? { mulai: akhir.sampai + 1, sampai: akhir.sampai + 3, jenjang: akhir.jenjang, predikat: akhir.predikat } : triwulan(THN)[0]);
    render();
  });
  $('.isi-tahunan', akar).addEventListener('click', () => { const a = baris[0] || {}; baris = triwulan(THN, a.jenjang, a.predikat); render(); });
  iAwal.addEventListener('input', hitung);
  render();
}

// ---------------------------------------------------------------- KGB
function alatKGB(akar) {
  const sG = $('#g-gol', akar), iT = $('#g-mkg-t', akar), iB = $('#g-mkg-b', akar), out = $('.hasil-kgb', akar);
  const awal = ambil('kgb', { gol: 'III/a', t: 2, b: 0, tmt: indeks(THN - 1, 1) });
  let acaraKGB = [];
  pasangKalender(akar, () => acaraKGB, 'pengingat-kgb.ics', 'Pangkatku: kenaikan gaji berkala');
  sG.value = awal.gol; iT.value = awal.t; iB.value = awal.b; isiBT('g-tmt', awal.tmt);
  function hitung() {
    const gol = sG.value, t = Math.max(0, Math.floor(+iT.value || 0)), b = Math.min(11, Math.max(0, Math.floor(+iB.value || 0))), tm = bacaBT('g-tmt');
    simpan('kgb', { gol, t, b, tmt: tm });
    if (tm == null) { out.innerHTML = '<div class="ringkas"><p>Isi TMT SK terlebih dahulu.</p></div>'; return; }
    const lewat = Math.max(0, KINI - tm), mkgKini = t * 12 + b + lewat;
    const gpKini = gajiPokok(gol, Math.floor(mkgKini / 12));
    const semua = jadwalKGB(gol, t, b, tm, 20);
    const nanti = semua.filter((x) => x.i > KINI), terlewat = semua.filter((x) => x.i <= KINI);
    const berikut = nanti[0];
    let isi = `<div class="ringkas"><h2>${berikut ? 'Kenaikan gaji berkala berikutnya' : 'Masa kerja golongan sudah di angka tertinggi'}</h2>`;
    if (berikut) {
      isi += `<p class="angka-besar">${tmt(berikut.i)}</p>
        <dl class="rincian"><dt>Gaji pokok sekarang</dt><dd>${rupiah(gpKini)}</dd><dt>Gaji pokok baru (MKG ${berikut.mkg} tahun)</dt><dd>${rupiah(berikut.gaji)}</dd>
        <dt>Kenaikan</dt><dd>${rupiah(berikut.gaji - gpKini)}</dd><dt>Masa kerja golongan hari ini</dt><dd>${lamaBulan(mkgKini)}</dd></dl>
        <h3 style="margin-top:16px">Jadwal berikutnya</h3><ul class="jadwal">${nanti.slice(1, 6).map((x) => `<li><span>${tmt(x.i)} <small>(MKG ${x.mkg})</small></span><b>${rupiah(x.gaji)}</b></li>`).join('')}</ul>`;
    } else {
      isi += `<dl class="rincian"><dt>Gaji pokok</dt><dd>${rupiah(gpKini)}</dd><dt>MKG tertinggi golongan ${gol}</dt><dd>${batasMKG(gol)} tahun</dd></dl><p>Gaji pokok baru naik lagi bila naik pangkat.</p>`;
    }
    if (terlewat.length) isi += `<p class="peringatan">Sejak TMT SK sudah ada ${terlewat.length} kenaikan gaji berkala (terakhir ${tmt(terlewat[terlewat.length - 1].i)}). Pastikan SK KGB-nya sudah terbit; bila sudah, isi data dari SK KGB terbaru.</p>`;
    acaraKGB = nanti.slice(0, 2).map((x) => ({ judul: `Perkiraan KGB, masa kerja golongan ${x.mkg} tahun`, tanggal: isoBulan(x.i),
      ket: 'Perkiraan dari Pangkatku. Pastikan usul SK KGB sudah diproses; syaratnya penilaian kinerja paling rendah Baik.', ingat: [60, 14] }));
    isi += `<p class="catatan">Kenaikan gaji berkala mensyaratkan penilaian kinerja paling rendah Baik. <a href="${cfg.akar}tabel-gaji-pns/">Lihat tabel gaji lengkap</a>.</p>${panelKalender(acaraKGB)}</div>`;
    out.innerHTML = isi;
    tampilDukung();
  }
  [sG, iT, iB, $('#g-tmt-bln', akar), $('#g-tmt-thn', akar)].forEach((x) => { x.addEventListener('input', hitung); x.addEventListener('change', hitung); });
  hitung();
}

// ---------------------------------------------------------------- tabel gaji
function alatTabelGaji(akar) {
  const sG = $('#t-gol', akar), iM = $('#t-mkg', akar), out = $('.hasil-gaji', akar);
  const q = new URLSearchParams(location.search);
  if (q.get('gol') && GAJI[q.get('gol')]) sG.value = q.get('gol');
  if (q.get('mkg')) iM.value = q.get('mkg');
  function hitung() {
    const g = sG.value, m = Math.max(0, Math.floor(+iM.value || 0));
    const gp = gajiPokok(g, m);
    const baris = GAJI[g].filter(([mm]) => mm <= m).pop() || GAJI[g][0];
    out.innerHTML = `<div class="ringkas"><h2>${golLengkap(g)}, MKG ${m} tahun</h2><p class="angka-besar">${rupiah(gp)}</p><p class="catatan">${terbilang(gp).replace(/^./, (c) => c.toUpperCase())} rupiah per bulan. Memakai baris MKG ${baris[0]} pada tabel.</p></div>`;
    $$('.sorot').forEach((x) => x.classList.remove('sorot'));
    const sel = $(`tr[data-mkg="${baris[0]}"] td[data-gol="${g}"]`);
    if (sel) sel.classList.add('sorot');
  }
  sG.addEventListener('change', hitung); iM.addEventListener('input', hitung);
  hitung();
}

// ---------------------------------------------------------------- pensiun
function alatPensiun(akar) {
  const iN = $('#p-nip', akar), iL = $('#p-lahir', akar), sB = $('#p-bup', akar), sG = $('#p-gol', akar), iM = $('#p-mkg', akar), out = $('.hasil-pensiun', akar);
  const awal = ambil('pensiun', { lahir: '', bup: '58', cpns: null, gol: 'III/a', mkg: 0 });
  let acaraPensiun = [];
  pasangKalender(akar, () => acaraPensiun, 'pengingat-pensiun.ics', 'Pangkatku: pensiun');
  const titip = ambil('nip-titip', null);
  iL.value = awal.lahir; sB.value = awal.bup; sG.value = awal.gol; iM.value = awal.mkg; isiBT('p-cpns', awal.cpns);
  if (titip) { iN.value = titip; simpan('nip-titip', null); dariNIP(); }
  function dariNIP() {
    const n = bacaNIP(iN.value);
    if (n.galat) return;
    const d = n.lahir;
    iL.value = isoLokal(d);
    if (n.tmtCpns != null) isiBT('p-cpns', n.tmtCpns);
  }
  function hitung() {
    const lahir = iL.value ? new Date(iL.value + 'T00:00:00') : null;
    const usia = Number(sB.value), cpns = bacaBT('p-cpns'), gol = sG.value, mkg = Math.max(0, Math.floor(+iM.value || 0));
    simpan('pensiun', { lahir: iL.value, bup: sB.value, cpns, gol, mkg });
    if (!lahir || Number.isNaN(lahir.getTime())) { out.innerHTML = '<div class="ringkas"><p>Isi NIP atau tanggal lahir untuk mulai menghitung.</p></div>'; return; }
    const { bup, tmtIdx } = tanggalBUP(lahir, usia);
    const hariIni = new Date(); hariIni.setHours(0, 0, 0, 0);
    const tglPensiun = new Date(Math.floor(tmtIdx / 12), tmtIdx % 12, 1);
    const sisa = selisih(hariIni, tglPensiun), umur = selisih(lahir, hariIni);
    let isi = `<div class="ringkas"><h2>TMT pensiun</h2><p class="angka-besar">${tmt(tmtIdx)}</p><dl class="rincian">
      <dt>Batas usia ${usia} tahun tercapai</dt><dd>${tanggal(isoLokal(bup))}</dd>
      <dt>Usia hari ini</dt><dd>${umur ? umur.y + ' tahun ' + umur.m + ' bulan' : '-'}</dd>
      <dt>Sisa waktu</dt><dd>${sisa ? `${sisa.y} tahun ${sisa.m} bulan ${sisa.d} hari` : 'Sudah lewat'}</dd>`;
    if (cpns != null) {
      const mk = tmtIdx - cpns;
      const mkTahun = Math.floor(mk / 12);
      const mkgPensiun = Math.min(batasMKG(gol), mkg + Math.max(0, Math.floor((tmtIdx - KINI) / 12)));
      const gp = gajiPokok(gol, mkgPensiun), pp = pensiunPokok(gp, mkTahun);
      isi += `<dt>Masa kerja saat pensiun</dt><dd>${lamaBulan(mk)}</dd><dt>Gaji pokok terakhir (${gol}, MKG ${mkgPensiun})</dt><dd>${rupiah(gp)}</dd>
        <dt>Perkiraan pensiun pokok (${Math.round(pp.persen * 1000) / 10}%)</dt><dd>${rupiah(pp.nilai)}</dd></dl>`;
      if (mkTahun < PENSIUN.minMasaKerja) isi += `<p class="peringatan">Masa kerja untuk pensiun kurang dari ${PENSIUN.minMasaKerja} tahun, sehingga hak pensiun karena batas usia belum terpenuhi.</p>`;
      isi += `<p class="catatan">Memakai masa kerja tahun penuh, tabel gaji PP 5/2024, dan golongan yang tidak berubah sampai pensiun. Belum termasuk tunjangan keluarga dan tunjangan pangan.</p>`;
    } else {
      isi += `</dl><p class="catatan">Isi TMT CPNS untuk menghitung masa kerja dan perkiraan pensiun pokok.</p>`;
    }
    const bupIso = isoLokal(bup);
    acaraPensiun = [
      { judul: 'Perkiraan BKN mengirim daftar nominatif dan DPCP calon pensiun', tanggal: geserBulan(bupIso, -15), ket: 'Sekitar 15 bulan sebelum batas usia pensiun (Peraturan BKN 2/2018). Mulai siapkan berkas usul pensiun bersama pengelola kepegawaian.', ingat: [7] },
      { judul: 'Batas usia pensiun tercapai', tanggal: bupIso, ket: 'Perkiraan dari Pangkatku. Pensiun diberikan mulai bulan berikutnya.', ingat: [90] },
      { judul: 'TMT pensiun', tanggal: isoBulan(tmtIdx), ket: 'Perkiraan dari Pangkatku. Penetapan resmi oleh BKN; pembayaran oleh Taspen.', ingat: [30] },
    ];
    out.innerHTML = isi + panelKalender(acaraPensiun) + '</div>';
    tampilDukung();
  }
  iN.addEventListener('input', () => { dariNIP(); hitung(); });
  [iL, sB, sG, iM, $('#p-cpns-bln', akar), $('#p-cpns-thn', akar)].forEach((x) => { x.addEventListener('input', hitung); x.addEventListener('change', hitung); });
  hitung();
}

// ---------------------------------------------------------------- NIP
function alatNIP(akar) {
  const iN = $('#n-nip', akar), out = $('.hasil-nip', akar);
  function hitung() {
    const s = iN.value.replace(/\D/g, '');
    if (!s) { out.innerHTML = ''; return; }
    const n = bacaNIP(s);
    if (n.galat) { out.innerHTML = `<div class="ringkas"><p class="peringatan">${n.galat}</p></div>`; return; }
    const hariIni = new Date(), umur = selisih(n.lahir, hariIni);
    const tglLahir = n.lahir.getDate() + ' ' + namaBulan(indeks(n.lahir.getFullYear(), n.lahir.getMonth() + 1));
    let kedua;
    if (n.jenis === 'PPPK') kedua = `<div class="n2"><b>${s.slice(8, 14)}</b><span>Tahun pengangkatan ${n.tahunAngkat}, kode 21 untuk PPPK</span></div>`;
    else {
      const mk = KINI - n.tmtCpns;
      kedua = `<div class="n2"><b>${s.slice(8, 14)}</b><span>TMT CPNS ${namaBulan(n.tmtCpns)}${mk >= 0 ? ', masa kerja sekitar ' + lamaBulan(mk) : ''}</span></div>`;
    }
    out.innerHTML = `<div class="ringkas"><h2>${n.jenis}, ${n.jk.toLowerCase()}</h2><div class="nip-urai">
      <div class="n1"><b>${s.slice(0, 8)}</b><span>Lahir ${tglLahir}${umur ? ', usia ' + umur.y + ' tahun' : ''}</span></div>${kedua}
      <div class="n3"><b>${s[14]}</b><span>${n.jk}</span></div><div class="n4"><b>${s.slice(15)}</b><span>Nomor urut</span></div></div>
      <p class="catatan" style="margin-top:14px"><a href="${cfg.akar}pensiun-pns/" class="ke-pensiun">Hitung tanggal pensiun dari NIP ini</a></p></div>`;
    $('.ke-pensiun', out).addEventListener('click', () => simpan('nip-titip', s));
  }
  iN.addEventListener('input', hitung);
}

// ---------------------------------------------------------------- SKP
function alatSKP(akar) {
  const sJ = $('#s-jabatan', akar), iU = $('#s-unit', akar), iT = $('#s-tahun', akar), iA = $('#s-atasan', akar), lembar = $('#skp-lembar', akar);
  const kelompok = [...new Set(JABATAN.map((j) => j.kelompok))];
  sJ.innerHTML = kelompok.map((k) => `<optgroup label="${k}">${JABATAN.filter((j) => j.kelompok === k).map((j) => `<option value="${j.id}">${j.nama}</option>`).join('')}</optgroup>`).join('');
  const awal = ambil('skp', { jabatan: 'pranata-komputer', unit: '', tahun: THN_SKP, atasan: '' });
  sJ.value = awal.jabatan; iU.value = awal.unit; iT.value = awal.tahun; iA.value = awal.atasan;
  const ce = (t) => `<td contenteditable="true">${esc(t)}</td>`;
  function render() {
    const j = JABATAN.find((x) => x.id === sJ.value) || JABATAN[0];
    simpan('skp', { jabatan: j.id, unit: iU.value, tahun: iT.value, atasan: iA.value });
    const tersimpan = ambil('skp-isi-' + j.id, null);
    const atasan = iA.value.trim() || 'Diisi dari SKP atasan langsung';
    const thn = iT.value || THN_SKP;
    if (tersimpan && tersimpan.tahun === thn) { lembar.innerHTML = tersimpan.html; pasangJudul(j, thn); return; }
    let utama = '';
    j.rhk.forEach((r, n) => {
      r.iki.forEach(([aspek, iki, target], k) => {
        utama += '<tr>' + (k === 0 ? `<td class="no" rowspan="3">${n + 1}</td><td rowspan="3" contenteditable="true">${esc(atasan)}</td><td rowspan="3" contenteditable="true">${esc(r.teks)}</td>` : '') +
          `<td class="aspek">${aspek}</td>${ce(iki)}${ce(target)}</tr>`;
      });
    });
    const aksi = j.rhk.map((r, n) => `<tr><td class="no">${n + 1}</td>${ce(r.teks)}${r.aksi.map(ce).join('')}</tr>`).join('');
    const bukti = j.rhk.map((r, n) => `<tr><td class="no">${n + 1}</td>${ce(r.teks)}${ce(r.bukti.join('; '))}</tr>`).join('');
    const perilaku = BERAKHLAK.map(([nilai, pp], n) => `<tr><td class="no">${n + 1}</td><td><b>${nilai}</b></td><td>${pp.join('; ')}</td>${ce('')}</tr>`).join('');
    lembar.innerHTML = `<h2>Sasaran Kinerja Pegawai</h2><p class="sub" data-sub></p>
      <h3>A. Hasil kerja</h3><table><thead><tr><th class="no">No</th><th>Rencana hasil kerja atasan yang diintervensi</th><th>Rencana hasil kerja</th><th class="aspek">Aspek</th><th>Indikator kinerja individu</th><th>Target</th></tr></thead><tbody>${utama}</tbody></table>
      <h3>B. Rencana aksi per triwulan</h3><table><thead><tr><th class="no">No</th><th>Rencana hasil kerja</th><th>Triwulan I</th><th>Triwulan II</th><th>Triwulan III</th><th>Triwulan IV</th></tr></thead><tbody>${aksi}</tbody></table>
      <h3>C. Bukti dukung</h3><table><thead><tr><th class="no">No</th><th>Rencana hasil kerja</th><th>Bukti dukung</th></tr></thead><tbody>${bukti}</tbody></table>
      <h3>D. Perilaku kerja</h3><table><thead><tr><th class="no">No</th><th>Nilai</th><th>Panduan perilaku</th><th>Ekspektasi khusus pimpinan</th></tr></thead><tbody>${perilaku}</tbody></table>
      <p class="skp-petunjuk">Klik teks di tabel untuk mengubahnya. Perubahan tersimpan di perangkat ini. <button type="button" class="tombol tombol-teks kembalikan">Kembalikan ke contoh</button></p>`;
    pasangJudul(j, thn);
  }
  function pasangJudul(j, thn) {
    const sub = $('[data-sub]', lembar);
    if (sub) sub.textContent = `${j.nama}${iU.value.trim() ? ', ' + iU.value.trim() : ''}. Periode 1 Januari sampai 31 Desember ${thn}.`;
  }
  lembar.addEventListener('input', () => simpan('skp-isi-' + sJ.value, { tahun: iT.value || String(THN_SKP), html: lembar.innerHTML }));
  lembar.addEventListener('click', (e) => { if (e.target.closest('.kembalikan')) { simpan('skp-isi-' + sJ.value, null); render(); } });
  sJ.addEventListener('change', render);
  [iU, iT, iA].forEach((x) => x.addEventListener('change', () => { simpan('skp-isi-' + sJ.value, null); render(); }));
  iU.addEventListener('input', () => pasangJudul(JABATAN.find((x) => x.id === sJ.value), iT.value || THN_SKP));
  $('.salin-skp', akar).addEventListener('click', async (e) => {
    const baris = [];
    lembar.querySelectorAll('h2, .sub, h3, tr').forEach((n) => {
      if (n.tagName === 'TR') baris.push([...n.children].map((c) => c.innerText.trim()).join('\t'));
      else baris.push((n.tagName === 'H3' ? '\n' : '') + n.innerText.trim());
    });
    const teks = baris.join('\n');
    try { await navigator.clipboard.writeText(teks); e.target.textContent = 'Tersalin'; } catch (err) { e.target.textContent = 'Gagal menyalin'; }
    setTimeout(() => { e.target.textContent = 'Salin teks SKP'; }, 1800);
    tampilDukung();
  });
  $('.cetak-skp', akar).addEventListener('click', () => { document.body.classList.add('cetak-skp'); window.print(); setTimeout(() => document.body.classList.remove('cetak-skp'), 500); });
  // Tautan "Ubah dan salin contoh" di artikel: pilih jabatannya lalu gulir ke alat.
  $$('a[data-jabatan]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    sJ.value = a.dataset.jabatan;
    render();
    akar.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    sJ.focus({ preventScroll: true });
  }));
  render();
  const wadahNilai = $('.berakhlak');
  if (wadahNilai) wadahNilai.innerHTML = BERAKHLAK.map(([n, pp]) => `<div><h3>${n}</h3><ul>${pp.map((p) => `<li>${p}</li>`).join('')}</ul></div>`).join('');
}

const ALAT = { karier: alatKarier, konversi: alatKonversi, kgb: alatKGB, 'tabel-gaji': alatTabelGaji, pensiun: alatPensiun, nip: alatNIP, skp: alatSKP, uji: alatUji, 'rencana-aksi': alatRencanaAksi, harian: alatHarian, berkas: alatBerkas, pohon: alatPohon, predikat: alatPredikat };
$$('[data-alat]').forEach((a) => { const f = ALAT[a.dataset.alat]; if (f) f(a); });

// Statistik kunjungan anonim (GoatCounter, tanpa cookie, tanpa isian). Kodenya: /alatku/assets/stat.js
;(function () { try { if (location.hostname === 'rahmat24434.github.io' && !window.__rStatMuat) { window.__rStatMuat = 1; var s = document.createElement('script'); s.src = '/alatku/assets/stat.js?v=1'; s.async = true; (document.head || document.documentElement).appendChild(s); } } catch (e) { /* abaikan */ } })();
