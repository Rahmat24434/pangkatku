// Latihan uji kompetensi dan ujian dinas: mode latihan (pembahasan langsung) dan simulasi (waktu, nilai di akhir).
import { SOAL, PAKET } from './soal.js?v=5ff049c2f9';

const HURUF = ['A', 'B', 'C', 'D', 'E'];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const simpan = (k, v) => { try { localStorage.setItem('pangkatku:' + k, JSON.stringify(v)); } catch (e) { /* penyimpanan tidak tersedia */ } };
const ambil = (k, d) => { try { const v = JSON.parse(localStorage.getItem('pangkatku:' + k)); return v == null ? d : v; } catch (e) { return d; } };
const acak = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const namaPaket = (id) => (PAKET.find((p) => p.id === id) || { nama: id }).nama;
const mmss = (d) => String(Math.floor(d / 60)).padStart(2, '0') + ':' + String(d % 60).padStart(2, '0');
const PRESET = { 'ujian-dinas': ['asn', 'publik'], 'uji-kompetensi': ['asn', 'kinerja', 'publik', 'manajerial'] };

// nilai satu jawaban: pilihan ganda benar = 5; soal situasional = nilai opsi (1 sampai 4)
const nilai = (x, pilih) => (pilih == null ? 0 : x.s.t === 'pg' ? (x.urut[pilih] === x.s.a ? 5 : 0) : x.s.n[x.urut[pilih]]);
const maks = (x) => (x.s.t === 'pg' ? 5 : 4);
const benar = (x, pilih) => pilih != null && (x.s.t === 'pg' ? x.urut[pilih] === x.s.a : x.s.n[x.urut[pilih]] === 4);
const terbaik = (x) => x.urut.findIndex((asli) => (x.s.t === 'pg' ? asli === x.s.a : x.s.n[asli] === 4));

export function alatUji(akar) {
  const panggung = akar.querySelector('.uji-panggung');
  const umum = akar.querySelector('.uji-umum');
  const preset = akar.dataset.preset || 'uji-kompetensi';
  let atur = { mode: 'latihan', jumlah: '20', ...ambil('uji-atur-' + preset, {}) };
  if (!Array.isArray(atur.paket) || !atur.paket.length) atur.paket = PRESET[preset] || PRESET['uji-kompetensi'];
  let sesi = null, detik = 0, pewaktu = 0;
  const kabar = (t) => { umum.textContent = ''; setTimeout(() => { umum.textContent = t; }, 30); };

  function siap() {
    clearInterval(pewaktu);
    const hitung = Object.fromEntries(PAKET.map((p) => [p.id, SOAL.filter((s) => s.k === p.id).length]));
    const riwayat = ambil('uji-riwayat', []);
    panggung.innerHTML = `<div class="uji-siap">
      <fieldset class="medan"><legend>Mode</legend>
        <div class="segmen"><label><input type="radio" name="u-mode" value="latihan"${atur.mode === 'latihan' ? ' checked' : ''}><span>Latihan</span></label><label><input type="radio" name="u-mode" value="simulasi"${atur.mode === 'simulasi' ? ' checked' : ''}><span>Simulasi</span></label></div>
        <p class="bantu" data-ket-mode></p></fieldset>
      <fieldset class="medan"><legend>Materi</legend><div class="u-paket">
        ${PAKET.map((p) => `<label class="u-pilih"><input type="checkbox" value="${p.id}"${atur.paket.includes(p.id) ? ' checked' : ''}><span><b>${esc(p.nama)}</b><small>${esc(p.ket)}. ${hitung[p.id]} soal.</small></span></label>`).join('')}
      </div></fieldset>
      <div class="medan u-jumlah"><label for="u-jumlah">Jumlah soal</label><select id="u-jumlah">${['10', '20', '30', '50', 'semua'].map((v) => `<option value="${v}"${atur.jumlah === v ? ' selected' : ''}>${v === 'semua' ? 'Semua soal dari materi terpilih' : v + ' soal'}</option>`).join('')}</select></div>
      <p class="peringatan" data-galat hidden>Pilih sedikitnya satu materi.</p>
      <div class="tombol-baris"><button type="button" class="tombol tombol-utama u-mulai">Mulai</button></div>
      ${riwayat.length ? `<div class="u-riwayat"><h3>Hasil terakhir di perangkat ini</h3><ul>${riwayat.slice(0, 5).map((r) => `<li><span>${esc(r.tgl)}</span><span>${r.mode === 'simulasi' ? 'Simulasi' : 'Latihan'}, ${r.n} soal</span><b>${r.persen}%</b></li>`).join('')}</ul></div>` : ''}
    </div>`;
    const ketMode = () => {
      const m = panggung.querySelector('input[name="u-mode"]:checked').value;
      panggung.querySelector('[data-ket-mode]').textContent = m === 'latihan'
        ? 'Jawaban, pembahasan, dan dasar hukum langsung muncul setiap kali Anda memilih.'
        : 'Satu menit per soal. Anda bisa berpindah nomor dan mengganti jawaban; nilai dan pembahasan muncul setelah selesai.';
    };
    ketMode();
    panggung.querySelector('.segmen').addEventListener('change', ketMode);
    panggung.querySelector('.u-mulai').addEventListener('click', () => {
      const paket = [...panggung.querySelectorAll('.u-paket input:checked')].map((x) => x.value);
      if (!paket.length) { panggung.querySelector('[data-galat]').hidden = false; return; }
      atur = { mode: panggung.querySelector('input[name="u-mode"]:checked').value, paket, jumlah: panggung.querySelector('#u-jumlah').value };
      simpan('uji-atur-' + preset, atur);
      const kolam = SOAL.filter((s) => paket.includes(s.k));
      const n = atur.jumlah === 'semua' ? kolam.length : Math.min(kolam.length, Number(atur.jumlah));
      mulai(pilihSeimbang(kolam, paket, n), atur.mode);
    });
  }

  // ambil soal dari tiap materi secara bergiliran agar seimbang, lalu acak urutannya
  function pilihSeimbang(kolam, paket, n) {
    const per = paket.map((id) => acak(kolam.filter((s) => s.k === id)));
    const out = [];
    for (let i = 0; out.length < n && per.some((x) => x.length); i = (i + 1) % per.length) if (per[i].length) out.push(per[i].shift());
    return acak(out);
  }

  function mulai(daftar, mode) {
    sesi = { mode, i: 0, item: daftar.map((s) => ({ s, urut: acak(s.o.map((_, j) => j)) })), jawab: daftar.map(() => null), selesai: false };
    detik = mode === 'simulasi' ? daftar.length * 60 : 0;
    clearInterval(pewaktu);
    if (mode === 'simulasi') {
      pewaktu = setInterval(() => {
        detik--;
        const w = panggung.querySelector('.u-waktu');
        if (w) { w.textContent = mmss(Math.max(0, detik)); w.classList.toggle('mepet', detik <= 60); }
        if (detik <= 0) { kabar('Waktu habis.'); akhiri(); }
      }, 1000);
    }
    soal('tanya');
    akar.scrollIntoView({ block: 'start' });
  }

  function soal(fokus) {
    const { i, item, jawab, mode } = sesi, x = item[i], pilih = jawab[i];
    const terbuka = mode === 'latihan' && pilih != null;
    const tb = terbaik(x);
    const opsi = x.urut.map((asli, j) => {
      let kelas = 'pilihan';
      if (pilih === j) kelas += ' dipilih';
      if (terbuka) kelas += j === tb ? ' terbaik' : pilih === j ? ' keliru' : '';
      const skor = terbuka && x.s.t === 'sk' ? `<i title="Nilai pilihan ini">${x.s.n[asli]}</i>` : '';
      return `<button type="button" class="${kelas}" data-j="${j}" aria-pressed="${pilih === j}"${terbuka ? ' disabled' : ''}><b>${HURUF[j]}</b><span>${esc(x.s.o[asli])}</span>${skor}</button>`;
    }).join('');
    let umpan = '';
    if (terbuka) {
      const ok = benar(x, pilih);
      const putus = x.s.t === 'pg'
        ? (ok ? 'Benar, nilai 5.' : `Belum tepat. Jawaban yang benar ${HURUF[tb]}.`)
        : `Nilai pilihan Anda ${x.s.n[x.urut[pilih]]} dari 4.${ok ? '' : ` Pilihan bernilai 4 adalah ${HURUF[tb]}.`}`;
      umpan = `<div class="umpan ${ok ? 'ok' : 'tidak'}"><p class="putusan">${putus}</p><p>${esc(x.s.p)}</p>${x.s.d ? `<p class="dasar">Dasar: ${esc(x.s.d)}</p>` : ''}</div>`;
      if (fokus === 'lanjut') kabar(putus);
    }
    const terjawab = jawab.filter((v) => v != null).length;
    const maju = i < item.length - 1;
    panggung.innerHTML = `<div class="uji-kerja">
      <div class="uji-kepala"><span>Soal <b>${i + 1}</b> dari ${item.length}</span><span class="u-kategori">${esc(x.s.t === 'sk' ? 'Situasional: ' + x.s.kom : namaPaket(x.s.k))}</span>${mode === 'simulasi' ? `<span class="u-waktu${detik <= 60 ? ' mepet' : ''}" role="timer" aria-label="Sisa waktu">${mmss(Math.max(0, detik))}</span>` : `<span>${terjawab} terjawab</span>`}</div>
      <div class="kemajuan" aria-hidden="true"><i style="width:${Math.round((terjawab / item.length) * 100)}%"></i></div>
      <p class="tanya" tabindex="-1">${esc(x.s.q)}</p>
      <div class="opsi" role="group" aria-label="Pilihan jawaban soal ${i + 1}">${opsi}</div>
      ${umpan}
      <div class="uji-navigasi">
        <button type="button" class="tombol u-mundur"${i === 0 ? ' disabled' : ''}>Sebelumnya</button>
        ${mode === 'simulasi' && maju ? '<button type="button" class="tombol tombol-teks u-akhiri">Selesai</button>' : ''}
        ${maju ? `<button type="button" class="tombol tombol-utama u-maju">Berikutnya</button>` : `<button type="button" class="tombol tombol-utama u-akhiri">${mode === 'simulasi' ? 'Selesai dan lihat nilai' : 'Lihat hasil'}</button>`}
      </div>
      ${mode === 'simulasi' ? `<div class="kisi-nomor" role="group" aria-label="Nomor soal">${item.map((_, k) => `<button type="button" data-k="${k}" class="${jawab[k] != null ? 'terisi' : ''}${k === i ? ' kini' : ''}" aria-label="Soal ${k + 1}${jawab[k] != null ? ', sudah dijawab' : ''}"${k === i ? ' aria-current="true"' : ''}>${k + 1}</button>`).join('')}</div>` : ''}
    </div>`;
    if (fokus === 'tanya') panggung.querySelector('.tanya').focus({ preventScroll: true });
    else if (fokus === 'lanjut') (panggung.querySelector('.u-maju') || panggung.querySelector('.uji-navigasi .tombol-utama')).focus({ preventScroll: true });
    else if (fokus === 'pilihan') { const d = panggung.querySelector('.pilihan.dipilih'); if (d) d.focus({ preventScroll: true }); }
  }

  function akhiri() {
    clearInterval(pewaktu);
    sesi.selesai = true;
    const per = {};
    let skor = 0, total = 0;
    sesi.item.forEach((x, k) => {
      const v = nilai(x, sesi.jawab[k]), m = maks(x);
      skor += v; total += m;
      const g = per[x.s.k] = per[x.s.k] || { n: 0, ok: 0, skor: 0, maks: 0, sk: x.s.t === 'sk' };
      g.n++; g.skor += v; g.maks += m; if (benar(x, sesi.jawab[k])) g.ok++;
    });
    const persen = total ? Math.round((skor / total) * 100) : 0;
    const d = new Date();
    const riwayat = ambil('uji-riwayat', []);
    riwayat.unshift({ tgl: d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(), mode: sesi.mode, n: sesi.item.length, persen });
    simpan('uji-riwayat', riwayat.slice(0, 20));
    sesi.ringkas = { skor, total, persen, per };
    hasil('semua');
    panggung.querySelector('.uji-hasil h2').focus({ preventScroll: true });
    akar.scrollIntoView({ block: 'start' });
    const dk = document.querySelector('.dukung'); if (dk) dk.hidden = false;
  }

  function hasil(saring) {
    const { item, jawab, ringkas: r } = sesi;
    const salah = item.map((x, k) => !benar(x, jawab[k]));
    const nSalah = salah.filter(Boolean).length;
    const baris = Object.entries(r.per).map(([id, g]) => `<dt>${esc(namaPaket(id))}</dt><dd>${g.sk ? `nilai ${g.skor} dari ${g.maks}` : `${g.ok} benar dari ${g.n} soal`}</dd>`).join('');
    const ulas = item.map((x, k) => ({ x, k })).filter(({ k }) => saring === 'semua' || salah[k]).map(({ x, k }) => {
      const p = jawab[k], tb = terbaik(x);
      const anda = p == null ? 'tidak dijawab' : `${HURUF[p]}. ${esc(x.s.o[x.urut[p]])}${x.s.t === 'sk' ? ` (nilai ${x.s.n[x.urut[p]]})` : ''}`;
      return `<li class="${salah[k] ? 'tidak' : 'ok'}"><p class="tanya"><b>${k + 1}.</b> ${esc(x.s.q)}</p>
        <p><span class="label-kecil">Jawaban Anda</span> ${anda}</p>
        ${salah[k] ? `<p><span class="label-kecil">${x.s.t === 'pg' ? 'Jawaban benar' : 'Pilihan bernilai 4'}</span> ${HURUF[tb]}. ${esc(x.s.o[x.urut[tb]])}</p>` : ''}
        <p class="bahas">${esc(x.s.p)}</p>${x.s.d ? `<p class="dasar">Dasar: ${esc(x.s.d)}</p>` : ''}</li>`;
    }).join('');
    panggung.innerHTML = `<div class="uji-hasil">
      <div class="ringkas"><h2 tabindex="-1">Hasil ${sesi.mode === 'simulasi' ? 'simulasi' : 'latihan'}</h2>
        <p class="angka-besar">${r.persen}<small>%</small></p>
        <p>Nilai ${r.skor} dari ${r.total}. Soal pilihan ganda bernilai 5 bila benar, seperti pada ujian dinas dengan CAT BKN. Soal situasional bernilai 1 sampai 4.</p>
        <dl class="rincian">${baris}</dl></div>
      <div class="tombol-baris">${nSalah ? `<button type="button" class="tombol tombol-utama u-ulang-salah">Ulangi ${nSalah} soal yang belum tepat</button>` : ''}<button type="button" class="tombol u-baru">Latihan baru</button></div>
      <div class="u-ulasan"><div class="u-ulasan-kepala"><h3>Pembahasan</h3>
        <div class="segmen segmen-kecil"><label><input type="radio" name="u-saring" value="semua"${saring === 'semua' ? ' checked' : ''}><span>Semua soal</span></label><label><input type="radio" name="u-saring" value="salah"${saring === 'salah' ? ' checked' : ''}><span>Belum tepat (${nSalah})</span></label></div></div>
        <ol class="daftar-ulas">${ulas || '<li class="ok"><p>Semua jawaban sudah tepat.</p></li>'}</ol></div>
    </div>`;
  }

  panggung.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled || !sesi) return;
    if (b.classList.contains('pilihan')) { sesi.jawab[sesi.i] = Number(b.dataset.j); soal(sesi.mode === 'latihan' ? 'lanjut' : 'pilihan'); return; }
    if (b.classList.contains('u-maju')) { sesi.i++; soal('tanya'); return; }
    if (b.classList.contains('u-mundur')) { sesi.i--; soal('tanya'); return; }
    if (b.dataset.k != null && b.closest('.kisi-nomor')) { sesi.i = Number(b.dataset.k); soal('tanya'); return; }
    if (b.classList.contains('u-akhiri')) {
      const kosong = sesi.jawab.filter((v) => v == null).length;
      if (sesi.mode === 'simulasi' && kosong && !b.dataset.yakin) { b.dataset.yakin = '1'; b.textContent = `${kosong} soal belum dijawab. Klik lagi untuk selesai`; return; }
      akhiri(); return;
    }
    if (b.classList.contains('u-ulang-salah')) { mulai(acak(sesi.item.filter((x, k) => !benar(x, sesi.jawab[k])).map((x) => x.s)), 'latihan'); return; }
    if (b.classList.contains('u-baru')) { sesi = null; siap(); akar.scrollIntoView({ block: 'start' }); }
  });
  panggung.addEventListener('change', (e) => { if (e.target.name === 'u-saring') hasil(e.target.value); });
  // papan ketik: huruf A sampai E memilih jawaban, panah kiri dan kanan berpindah soal
  document.addEventListener('keydown', (e) => {
    if (!sesi || sesi.selesai || e.ctrlKey || e.metaKey || e.altKey || /^(input|select|textarea)$/i.test(e.target.tagName || '')) return;
    const j = HURUF.indexOf((e.key || '').toUpperCase());
    const tombol = panggung.querySelectorAll('.pilihan');
    if (j >= 0 && j < tombol.length) { if (!tombol[j].disabled) { e.preventDefault(); tombol[j].click(); } }
    else if (e.key === 'ArrowRight') { const m = panggung.querySelector('.u-maju'); if (m) { e.preventDefault(); m.click(); } }
    else if (e.key === 'ArrowLeft') { const m = panggung.querySelector('.u-mundur'); if (m && !m.disabled) { e.preventDefault(); m.click(); } }
  });
  siap();
}
