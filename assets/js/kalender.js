// Ekspor jadwal kepegawaian ke kalender: berkas .ics (iCalendar, RFC 5545) dan tautan Google Kalender.
// Semua dibuat di perangkat. Judul acara sengaja umum: tanpa nama, NIP, atau nominal gaji.
import { tanggal } from './angka.js?v=e39c6fe309';

const pad = (n) => String(n).padStart(2, '0');
export const isoBulan = (i) => `${Math.floor(i / 12)}-${pad((i % 12) + 1)}-01`; // indeks bulan Pangkatku -> tanggal 1
export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function geserBulan(iso, bulan) {
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date(y, m - 1 + bulan, 1);
  const akhir = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  return isoDate(new Date(t.getFullYear(), t.getMonth(), Math.min(d, akhir)));
}
const ymd = (iso) => iso.replace(/-/g, '');
function besok(iso) { const [y, m, d] = iso.split('-').map(Number); return isoDate(new Date(y, m - 1, d + 1)); }
const hariIniIso = () => isoDate(new Date());
const escIcs = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const escHtml = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// baris lebih dari 75 oktet dilipat (RFC 5545 bagian 3.1)
function lipat(baris) {
  const enc = new TextEncoder(), out = [];
  let cur = '', len = 0;
  for (const ch of baris) {
    const b = enc.encode(ch).length;
    if (len + b > 74 && cur) { out.push(cur); cur = ' '; len = 1; }
    cur += ch; len += b;
  }
  out.push(cur);
  return out.join('\r\n');
}
function sidik(s) { let h = 5381; for (const c of s) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); }

// acara: [{judul, tanggal: 'YYYY-MM-DD', ket, ingat: [hari sebelum, ...]}]
export function buatICS(acara, nama = 'Pangkatku') {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pangkatku//Pengingat kepegawaian//ID', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + escIcs(nama)];
  acara.forEach((a) => {
    L.push('BEGIN:VEVENT', `UID:pk-${sidik(a.judul + '|' + a.tanggal)}@rahmat24434.github.io`, 'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + ymd(a.tanggal), 'DTEND;VALUE=DATE:' + ymd(besok(a.tanggal)), 'SUMMARY:' + escIcs(a.judul), 'TRANSP:TRANSPARENT');
    if (a.ket) L.push('DESCRIPTION:' + escIcs(a.ket));
    (a.ingat || []).forEach((h) => {
      // pengingat pukul 09.00 waktu setempat, h hari sebelum tanggal acara
      L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + escIcs(a.judul), 'TRIGGER;RELATED=START:' + (h > 0 ? `-P${h - 1}DT15H` : 'PT9H'), 'END:VALARM');
    });
    L.push('END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.map(lipat).join('\r\n') + '\r\n';
}

export function tautanGoogle(a) {
  const q = new URLSearchParams({ action: 'TEMPLATE', text: a.judul, dates: ymd(a.tanggal) + '/' + ymd(besok(a.tanggal)), details: a.ket || '' });
  return 'https://calendar.google.com/calendar/render?' + q.toString();
}

function unduh(nama, isi) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([isi], { type: 'text/calendar;charset=utf-8' }));
  a.download = nama;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// Hanya acara yang belum lewat.
export const akanDatang = (acara) => acara.filter((a) => a && a.tanggal && a.tanggal >= hariIniIso());

export function panelKalender(acara) {
  const ac = akanDatang(acara);
  if (!ac.length) return '';
  return `<div class="kalender-blok"><h3>Simpan ke kalender</h3>
    <ul class="kalender-daftar">${ac.map((a) => `<li><span><b>${tanggal(a.tanggal)}</b>${escHtml(a.judul)}</span><a href="${escHtml(tautanGoogle(a))}" target="_blank" rel="noopener">Google Kalender</a></li>`).join('')}</ul>
    <div class="tombol-baris"><button type="button" class="tombol" data-ics>Unduh pengingat (.ics)</button></div>
    <p class="bantu">Berkas .ics bisa dibuka di kalender ponsel, Outlook, atau diimpor ke Google Kalender, lengkap dengan pengingat. Isinya hanya judul umum dan tanggal, tanpa nama atau NIP.</p></div>`;
}

// ambilAcara: fungsi yang mengembalikan daftar acara terbaru saat tombol ditekan
export function pasangKalender(akar, ambilAcara, namaBerkas, namaKalender) {
  akar.addEventListener('click', (e) => {
    if (!e.target.closest('[data-ics]')) return;
    const ac = akanDatang(ambilAcara());
    if (ac.length) unduh(namaBerkas, buatICS(ac, namaKalender));
  });
}
