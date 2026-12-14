// Hitungan Pangkatku: angka kredit, perkiraan kenaikan pangkat, gaji berkala, pensiun, dan NIP.
// Semua tanggal TMT memakai tanggal 1 sehingga cukup disimpan sebagai indeks bulan (tahun x 12 + bulan).
import { GAJI, JENJANG, PERSEN, MIN_BULAN_PANGKAT, PENSIUN } from './data.js?v=af5467aca8';
import { BULAN } from './angka.js?v=e39c6fe309';

// ---------------------------------------------------------------- bulan
export const indeks = (y, m) => y * 12 + (m - 1); // m: 1..12
export const tahunDari = (i) => Math.floor(i / 12);
export const bulanDari = (i) => (i % 12) + 1;
export const namaBulan = (i) => BULAN[i % 12] + ' ' + Math.floor(i / 12);
export const tmt = (i) => '1 ' + namaBulan(i);
export function indeksHariIni() { const d = new Date(); return indeks(d.getFullYear(), d.getMonth() + 1); }
export function lamaBulan(n) {
  n = Math.max(0, Math.round(n));
  const y = Math.floor(n / 12), m = n % 12;
  if (!y) return m + ' bulan';
  return y + ' tahun' + (m ? ' ' + m + ' bulan' : '');
}

// ---------------------------------------------------------------- angka
export function fAK(x, d = 3) {
  const v = Math.round(x * 10 ** d) / 10 ** d;
  let s = v.toFixed(d).replace(/\.?0+$/, '');
  const [a, b] = s.split('.');
  return a.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (b ? ',' + b : '');
}

// ---------------------------------------------------------------- angka kredit
export function akTahun(jenjang, predikat) { return JENJANG[jenjang].koef * (PERSEN[predikat] || 0) / 100; }
export function akPeriode(jenjang, predikat, bulan) { return akTahun(jenjang, predikat) * bulan / 12; }

// Target berikutnya dari posisi sekarang: {jenis: 'kp'|'kj'|null, ambang, ke}
export function target(jenjang, gol) {
  const J = JENJANG[jenjang];
  const a = J.ambang[gol] || {};
  if (J.gol.indexOf(gol) < 0) return { jenis: 'kp', ambang: 0, ke: J.gol[0], dibawah: true };
  if (a.kp != null) return { jenis: 'kp', ambang: a.kp, ke: J.gol[J.gol.indexOf(gol) + 1] };
  if (a.kj != null && J.naik) return { jenis: 'kj', ambang: a.kj, ke: J.naik, golKe: JENJANG[J.naik].gol[0] };
  return { jenis: null };
}

// Simulasi bulanan. predikatTahun(tahun) -> id predikat.
// Kenaikan pangkat butuh: AK cukup, paling singkat 2 tahun dalam pangkat, predikat paling rendah Baik dua tahun terakhir.
// Kenaikan jenjang butuh: AK kumulatif cukup dan predikat paling rendah Baik setahun terakhir (ditambah uji kompetensi dan kebutuhan jabatan).
export function simulasi({ jenjang, gol, ak, tmtGol, mulai, batas, predikatTahun }) {
  let j = jenjang, g = gol, a = ak, t = tmtGol, tunda = JENJANG[j].gol.indexOf(g) < 0;
  const ev = [], perTahun = new Map();
  const akhir = Math.min(batas, mulai + 12 * 40);
  const baik = (thn) => (PERSEN[predikatTahun(thn)] || 0) >= 100;
  for (let i = mulai; i <= akhir; i++) {
    const thn = tahunDari(i), p = predikatTahun(thn);
    const tambah = akTahun(j, p) / 12;
    a += tambah;
    const rek = perTahun.get(thn) || { tahun: thn, predikat: p, ak: 0, jenjang: j };
    rek.ak += tambah; perTahun.set(thn, rek);
    const tm = i + 1, lama = tm - t;
    const okKP = baik(thn) && baik(thn - 1) && lama >= MIN_BULAN_PANGKAT;
    if (tunda) {
      if (okKP) { const ke = JENJANG[j].gol[0]; ev.push({ i: tm, jenis: 'kp', dari: g, ke, ak: a, jenjang: j }); g = ke; t = tm; tunda = false; }
      continue;
    }
    const am = JENJANG[j].ambang[g] || {};
    if (am.kj != null && JENJANG[j].naik && a + 1e-9 >= am.kj && baik(thn)) {
      const baru = JENJANG[j].naik;
      ev.push({ i: tm, jenis: 'kj', dari: j, ke: baru, ak: a, gol: g });
      j = baru; a = 0;
      if (JENJANG[j].gol.indexOf(g) < 0) {
        tunda = true;
        if (okKP) { const ke = JENJANG[j].gol[0]; ev.push({ i: tm, jenis: 'kp', dari: g, ke, ak: 0, jenjang: j, bersama: true }); g = ke; t = tm; tunda = false; }
      }
    } else if (am.kp != null && a + 1e-9 >= am.kp && okKP) {
      const gs = JENJANG[j].gol, ke = gs[gs.indexOf(g) + 1];
      ev.push({ i: tm, jenis: 'kp', dari: g, ke, ak: a, jenjang: j });
      g = ke; t = tm;
    }
    const tg = target(j, g);
    if (!tg.jenis && !tunda) { // sudah di puncak jenjang dan pangkat
      ev.push({ i: tm, jenis: 'puncak', gol: g, jenjang: j });
      break;
    }
  }
  return { ev, perTahun: [...perTahun.values()], akhir: { jenjang: j, gol: g, ak: a, tmtGol: t } };
}

// ---------------------------------------------------------------- gaji pokok dan KGB
export function gajiPokok(gol, mkgTahun) {
  const t = GAJI[gol];
  if (!t) return null;
  let v = t[0][1];
  for (const [m, g] of t) if (m <= mkgTahun) v = g;
  return v;
}
export function batasMKG(gol) { const t = GAJI[gol]; return t[t.length - 1][0]; }

// Jadwal kenaikan gaji berkala dari MKG pada suatu TMT. Mengembalikan daftar {i, mkg, gaji}.
export function jadwalKGB(gol, mkgTahun, mkgBulan, tmtIdx, jumlah = 6) {
  const t = GAJI[gol];
  if (!t) return [];
  const mkgBln = mkgTahun * 12 + mkgBulan, out = [];
  for (const [m, g] of t) {
    if (m * 12 <= mkgBln) continue;
    out.push({ i: tmtIdx + (m * 12 - mkgBln), mkg: m, gaji: g });
    if (out.length >= jumlah) break;
  }
  return out;
}

// ---------------------------------------------------------------- pensiun
export function tanggalBUP(lahir, usia) { // lahir: Date
  const bup = new Date(lahir.getFullYear() + usia, lahir.getMonth(), lahir.getDate());
  if (bup.getMonth() !== lahir.getMonth()) bup.setDate(0); // 29 Februari
  const tmtIdx = indeks(bup.getFullYear(), bup.getMonth() + 1) + 1; // bulan berikutnya
  return { bup, tmtIdx };
}

export function selisih(a, b) { // tahun, bulan, hari dari a ke b
  if (b < a) return null;
  let y = b.getFullYear() - a.getFullYear(), m = b.getMonth() - a.getMonth(), d = b.getDate() - a.getDate();
  if (d < 0) { m--; d += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); }
  if (m < 0) { y--; m += 12; }
  return { y, m, d };
}

export function pensiunPokok(gaji, masaKerjaTahun) {
  const persen = Math.min(PENSIUN.maks, Math.max(PENSIUN.min, PENSIUN.perTahun * masaKerjaTahun));
  return { persen, nilai: Math.max(PENSIUN.terendah, Math.round(gaji * persen)) };
}

// ---------------------------------------------------------------- NIP
export function bacaNIP(teks) {
  const s = String(teks || '').replace(/\D/g, '');
  if (s.length !== 18) return { galat: 'NIP terdiri dari 18 angka. Yang terbaca ' + s.length + ' angka.' };
  const y = +s.slice(0, 4), m = +s.slice(4, 6), d = +s.slice(6, 8);
  const lahir = new Date(y, m - 1, d);
  if (m < 1 || m > 12 || lahir.getDate() !== d || y < 1940 || y > 2015) return { galat: 'Delapan angka pertama harus tanggal lahir (tahun, bulan, tanggal) yang valid.' };
  const ta = +s.slice(8, 12), kode = s.slice(12, 14), jk = s[14], urut = s.slice(15);
  const out = { nip: s, lahir, jk: jk === '1' ? 'Laki-laki' : jk === '2' ? 'Perempuan' : null, urut };
  if (kode === '21') { out.jenis = 'PPPK'; out.tahunAngkat = ta; }
  else {
    const mb = +kode;
    if (mb < 1 || mb > 12 || ta < 1960) return { galat: 'Angka ke-9 sampai ke-14 harus tahun dan bulan TMT CPNS.' };
    out.jenis = 'PNS'; out.tmtCpns = indeks(ta, mb);
  }
  if (!out.jk) return { galat: 'Angka ke-15 menandai jenis kelamin (1 atau 2).' };
  return out;
}
