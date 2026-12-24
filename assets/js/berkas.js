// Daftar periksa berkas layanan kepegawaian: syarat dan berkas per layanan, disaring menurut situasi pegawai.
import { LAYANAN, KONDISI, SUMBER_BERKAS } from './berkas-data.js?v=69bb039dba';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const simpan = (k, v) => { try { localStorage.setItem('pangkatku:' + k, JSON.stringify(v)); } catch (e) { /* penyimpanan tidak tersedia */ } };
const ambil = (k, d) => { try { const v = JSON.parse(localStorage.getItem('pangkatku:' + k)); return v == null ? d : v; } catch (e) { return d; } };

// butir tampil bila kondisinya terpenuhi: "x" dicentang, "!x" tidak dicentang, daftar berarti salah satunya dicentang
function tampil(k, aktif) {
  if (!k) return true;
  if (Array.isArray(k)) return k.some((x) => tampil(x, aktif));
  return k.startsWith('!') ? !aktif.includes(k.slice(1)) : aktif.includes(k);
}
const kondisiVarian = (v) => [...new Set(v.berkas.flatMap((b) => (Array.isArray(b.k) ? b.k : b.k ? [b.k] : [])).map((k) => k.replace(/^!/, '')))];

export function alatBerkas(akar) {
  const sL = $('#b-layanan', akar), wV = $('.b-varian', akar), wK = $('.b-kondisi', akar), fK = $('.b-situasi', akar);
  const uS = $('.b-syarat', akar), uB = $('.b-berkas', akar), info = $('.b-info', akar), maju = $('.b-kemajuan', akar), ringkas = $('.b-ringkas', akar), judulCetak = $('.b-judul-cetak', akar);
  let data = ambil('berkas', {});
  let L = LAYANAN.find((l) => l.id === akar.dataset.layanan) || LAYANAN[0];
  let V = L.varian[0];
  // #id-varian di alamat membuka varian itu, juga bila varian milik layanan lain
  const dariHash = () => { const h = decodeURIComponent(location.hash.slice(1)); for (const l of LAYANAN) { const v = l.varian.find((x) => x.id === h); if (v) return [l, v]; } return null; };
  const awal = dariHash();
  if (awal) [L, V] = awal; else V = L.varian.find((v) => v.id === (data.terakhir || {})[L.id]) || V;
  const kunci = () => L.id + '.' + V.id;
  const keadaan = () => { const k = data[kunci()] || {}; return { centang: k.centang || [], kondisi: k.kondisi || [], tambahan: k.tambahan || [] }; };
  const tulis = (st) => { data[kunci()] = st; data.terakhir = { ...(data.terakhir || {}), [L.id]: V.id }; simpan('berkas', data); };

  sL.innerHTML = LAYANAN.map((l) => `<option value="${l.id}">${esc(l.nama)}</option>`).join('');
  sL.value = L.id;

  function render() {
    const st = keadaan();
    wV.innerHTML = L.varian.length > 1 ? L.varian.map((v) => `<label><input type="radio" name="b-varian" value="${v.id}"${v.id === V.id ? ' checked' : ''}><span>${esc(v.nama)}</span></label>`).join('') : '';
    wV.hidden = L.varian.length < 2;
    ringkas.textContent = V.ringkas;
    const ks = kondisiVarian(V);
    fK.hidden = !ks.length;
    wK.innerHTML = ks.map((k) => `<label class="b-pilih-kondisi"><input type="checkbox" value="${k}"${st.kondisi.includes(k) ? ' checked' : ''}><span>${esc(KONDISI[k])}</span></label>`).join('');
    const kotak = (id, isi, ekstra = '') => `<li class="b-butir${st.centang.includes(id) ? ' siap' : ''}"><label><input type="checkbox" data-id="${id}"${st.centang.includes(id) ? ' checked' : ''}><span class="b-teks">${isi}</span></label>${ekstra}</li>`;
    uS.innerHTML = V.syarat.map((s) => kotak(s.id, esc(s.t))).join('');
    const berkas = V.berkas.filter((b) => tampil(b.k, st.kondisi));
    uB.innerHTML = berkas.map((b) => {
      const tag = [b.dari ? `<span class="b-tag">${esc(b.dari)}</span>` : '', b.umum ? '<span class="b-tag umum">Sering diminta instansi</span>' : ''].join('');
      const ket = b.ket ? `<small>${esc(b.ket)}${b.url ? ` <a href="${esc(b.url)}" target="_blank" rel="noopener">Buka</a>` : ''}</small>` : '';
      return kotak(b.id, esc(b.t) + ket, tag ? `<span class="b-tags">${tag}</span>` : '');
    }).join('') + st.tambahan.map((t, i) => kotak('t' + i, esc(t), `<button type="button" class="hapus" data-tambahan="${i}" aria-label="Hapus ${esc(t)}">×</button>`)).join('');
    info.innerHTML = V.info.length ? `<h3>Perlu diketahui</h3><ul>${V.info.map((x) => `<li>${esc(x.t)}</li>`).join('')}</ul>` : '';
    const semua = [...V.syarat.map((s) => s.id), ...berkas.map((b) => b.id), ...st.tambahan.map((_, i) => 't' + i)];
    const siap = semua.filter((id) => st.centang.includes(id)).length;
    maju.innerHTML = `<p><b>${siap}</b> dari ${semua.length} butir sudah siap</p><div class="kemajuan" aria-hidden="true"><i style="width:${semua.length ? Math.round((siap / semua.length) * 100) : 0}%"></i></div>`;
    judulCetak.textContent = 'Daftar periksa ' + (V.judul || L.nama).toLowerCase();
  }

  sL.addEventListener('change', () => { L = LAYANAN.find((l) => l.id === sL.value) || LAYANAN[0]; V = L.varian.find((v) => v.id === (data.terakhir || {})[L.id]) || L.varian[0]; render(); });
  wV.addEventListener('change', (e) => { V = L.varian.find((v) => v.id === e.target.value) || V; tulis(keadaan()); render(); });
  wK.addEventListener('change', () => { const st = keadaan(); st.kondisi = [...wK.querySelectorAll('input:checked')].map((x) => x.value); tulis(st); render(); });
  akar.addEventListener('change', (e) => {
    const id = e.target.dataset && e.target.dataset.id; if (!id) return;
    const st = keadaan();
    st.centang = e.target.checked ? [...new Set([...st.centang, id])] : st.centang.filter((x) => x !== id);
    tulis(st); render();
    const d = document.querySelector('.dukung'); if (d) d.hidden = false;
  });
  uB.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tambahan]'); if (!b) return;
    const st = keadaan(), i = Number(b.dataset.tambahan);
    st.tambahan.splice(i, 1);
    // geser centang butir tambahan setelah yang dihapus
    st.centang = st.centang.filter((x) => x !== 't' + i).map((x) => (/^t\d+$/.test(x) && Number(x.slice(1)) > i ? 't' + (Number(x.slice(1)) - 1) : x));
    tulis(st); render();
  });
  $('.b-tambah', akar).addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = $('.b-tambah input', akar), t = inp.value.trim(); if (!t) return;
    const st = keadaan(); st.tambahan.push(t.slice(0, 160)); tulis(st); inp.value = ''; render();
  });
  $('.b-atur-ulang', akar).addEventListener('click', (e) => {
    const b = e.target;
    if (!b.dataset.yakin) { b.dataset.yakin = '1'; b.textContent = 'Yakin hapus semua centang?'; setTimeout(() => { delete b.dataset.yakin; b.textContent = 'Hapus centang'; }, 3000); return; }
    delete b.dataset.yakin; b.textContent = 'Hapus centang';
    const st = keadaan(); st.centang = []; tulis(st); render();
  });
  $('.b-salin', akar).addEventListener('click', async (e) => {
    const st = keadaan(), cek = (id) => (st.centang.includes(id) ? '[x]' : '[ ]');
    const baris = [judulCetak.textContent, '', 'Syarat:', ...V.syarat.map((s) => `${cek(s.id)} ${s.t}`), '', 'Berkas:',
      ...V.berkas.filter((b) => tampil(b.k, st.kondisi)).map((b) => `${cek(b.id)} ${b.t}${b.dari ? ' (' + b.dari.toLowerCase() + ')' : ''}`),
      ...st.tambahan.map((t, i) => `${cek('t' + i)} ${t}`), '', 'Dasar: ' + V.sumber.map((k) => SUMBER_BERKAS[k]).filter(Boolean).join('; ')];
    try { await navigator.clipboard.writeText(baris.join('\n')); e.target.textContent = 'Tersalin'; } catch (err) { e.target.textContent = 'Gagal menyalin'; }
    setTimeout(() => { e.target.textContent = 'Salin daftar'; }, 1800);
  });
  $('.b-cetak', akar).addEventListener('click', () => { document.body.classList.add('cetak-berkas'); window.print(); setTimeout(() => document.body.classList.remove('cetak-berkas'), 500); });
  window.addEventListener('hashchange', () => { const h = dariHash(); if (h) { [L, V] = h; sL.value = L.id; render(); } });
  render();
}
