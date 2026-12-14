# Panduan lengkap Arena Legends MOBA

## 1. Persiapan
Install Node.js versi LTS dan VS Code. Buka terminal VS Code pada folder proyek.

## 2. Instalasi
```bash
npm install
```
`npm` adalah pengelola paket Node.js. `install` membaca `package.json`, mengunduh Wrangler, lalu membuat `node_modules` dan `package-lock.json` bila diperlukan.

## 3. Hubungkan Cloudflare
```bash
npx wrangler login
```
Perintah ini membuka proses login Cloudflare di browser.

## 4. Buat database D1
```bash
npx wrangler d1 create arena-db
```
Salin `database_id` dari hasil perintah. Buka `wrangler.jsonc`, cari teks `GANTI_DENGAN_DATABASE_ID`, lalu ganti dengan ID tersebut. Jangan mengubah tanda kutip.

## 5. Buat tabel lokal untuk pengujian
```bash
npm run db:local
```
Perintah ini menjalankan file SQL di `migrations/0001_initial.sql` pada database lokal Wrangler.

## 6. Jalankan di komputer
```bash
npm run dev
```
Buka alamat lokal yang ditampilkan Wrangler, biasanya `http://localhost:8787`.

## 7. Uji multiplayer
Buka alamat lokal di dua tab browser. Masukkan kode ruangan yang sama, misalnya `ARENA-01`, tetapi gunakan nickname berbeda. Klik MASUK ARENA pada kedua tab. Gerakkan hero dengan WASD atau tombol panah. Dekati pemain lawan dan tekan SPACE. Jika HP habis, tekan R.

## 8. Siapkan database online
```bash
npm run db:remote
```
Perintah ini menerapkan migrasi SQL ke database D1 Cloudflare yang terhubung pada konfigurasi.

## 9. Deploy
```bash
npm run deploy
```
Wrangler mengunggah Worker dan folder `public` sebagai static assets. Setelah selesai, buka URL `workers.dev` yang ditampilkan.

## 10. Struktur folder
- `public/index.html`: kerangka halaman, panel lobby, canvas arena, panel status.
- `public/style.css`: warna, tata letak, ukuran, dan tampilan responsif.
- `public/game.js`: gambar arena, input keyboard, WebSocket client, panel pemain.
- `src/index.js`: API profil/leaderboard, routing WebSocket, kelas Durable Object.
- `migrations/0001_initial.sql`: perintah SQL pembuat tabel dan index.
- `package.json`: identitas proyek, scripts, dan dependency Wrangler.
- `package-lock.json`: dibuat otomatis oleh `npm install`, mengunci versi dependency yang terpasang.
- `wrangler.jsonc`: konfigurasi Worker, static assets, D1, dan Durable Objects.

---

# Penjelasan elemen kode

## A. `public/index.html`
- `<!doctype html>`: memberi tahu browser bahwa dokumen memakai HTML modern.
- `<html lang="id">`: elemen akar; `lang` menyatakan bahasa Indonesia.
- `<head>`: metadata dan tautan file pendukung.
- `<meta charset="UTF-8">`: encoding karakter agar huruf dan simbol terbaca konsisten.
- `<meta name="viewport"...>`: membuat layout mengikuti lebar layar perangkat.
- `<title>`: judul tab browser.
- `<link rel="stylesheet"...>`: menghubungkan CSS.
- `<body>`: bagian halaman yang terlihat.
- `<main>`: konten utama halaman.
- `<header>`: bagian judul dan status koneksi.
- `<section>`: mengelompokkan panel lobby dan area permainan.
- `<div>`: wadah untuk mengatur kelompok elemen.
- `<h1>`, `<h2>`, `<h3>`: judul dengan tingkat hierarki.
- `<p>`: paragraf.
- `<input>`: tempat pengguna mengetik nickname dan kode room.
- `<button>`: tombol untuk masuk arena.
- `<small>`: keterangan tambahan.
- `<canvas>`: bidang gambar 2D yang digambar JavaScript.
- `<aside>`: panel informasi samping.
- `<ul>` / `<ol>` / `<li>`: daftar pemain dan leaderboard.
- `<span>` / `<i>`: elemen kecil untuk teks status dan titik indikator.
- `<footer>`: catatan di bagian bawah.
- `id`: identitas unik elemen yang dicari JavaScript melalui `querySelector`.
- `class`: kelompok elemen untuk diberi gaya oleh CSS.
- `maxlength`: batas jumlah karakter input.
- `placeholder`: teks petunjuk dalam input.
- `aria-label`: keterangan aksesibilitas.
- `<script src="game.js">`: memuat JavaScript game.

## B. `public/style.css`
- `@import`: memuat font eksternal.
- `:root`: tempat menyimpan variabel CSS global.
- `--nama`: variabel CSS, dipanggil memakai `var(--nama)`.
- `*`: selector universal.
- `body`: mengatur halaman secara umum.
- `margin`, `padding`: jarak luar dan dalam.
- `background`: warna/latar.
- `color`: warna teks.
- `font-family`: jenis huruf.
- `width`, `min-height`: ukuran elemen.
- `display: flex`: menyusun elemen dalam satu sumbu.
- `display: grid`: menyusun elemen berbentuk kolom/baris.
- `gap`: jarak antar-item flex/grid.
- `align-items`: perataan pada sumbu silang.
- `justify-content`: perataan pada sumbu utama.
- `border`: garis tepi.
- `border-radius`: sudut membulat.
- `font-size`, `font-weight`: ukuran dan ketebalan teks.
- `:hover`: gaya ketika pointer berada di atas elemen.
- `@media`: aturan responsif berdasarkan ukuran layar.
- `box-sizing: border-box`: memasukkan padding dan border ke perhitungan ukuran.

## C. `public/game.js`
- `document.querySelector(...)`: mengambil elemen HTML.
- `getContext("2d")`: meminta API gambar 2D dari canvas.
- `let`: membuat variabel yang nilainya dapat berubah.
- `const`: membuat variabel yang tidak dapat di-assign ulang.
- `[]`: array untuk daftar pemain atau tombol.
- `{}`: object untuk menyimpan beberapa properti.
- `function`: mendefinisikan fungsi.
- `=>`: sintaks fungsi arrow.
- `addEventListener`: menjalankan fungsi saat event terjadi.
- `keydown` / `keyup`: event tombol keyboard ditekan/dilepas.
- `WebSocket`: koneksi komunikasi dua arah real-time.
- `JSON.stringify`: mengubah object menjadi teks JSON.
- `JSON.parse`: mengubah teks JSON menjadi object.
- `fetch`: meminta data dari endpoint HTTP.
- `async` / `await`: menangani operasi asynchronous.
- `Math.hypot`: menghitung jarak Euclidean dua titik.
- `Math.max` / `Math.min`: membatasi nilai.
- `requestAnimationFrame`: meminta browser menggambar frame berikutnya.
- `fillRect`: menggambar persegi panjang.
- `beginPath`, `arc`, `fill`, `stroke`: membuat dan menggambar bentuk lingkaran.
- `fillText`: menggambar teks pada canvas.
- `innerHTML`: mengubah isi elemen; teks nickname disaring melalui `escapeHtml`.
- `location.protocol` dan `location.host`: menentukan alamat WebSocket sesuai HTTP/HTTPS.
- `clamp`: fungsi pembantu agar posisi hero tetap di dalam arena.
- `connect`: membuat koneksi ke room.
- `send`: mengirim pesan jika WebSocket sudah terbuka.
- `attackNearest`: memilih lawan terdekat lalu mengirim permintaan serangan.
- `drawMap`: menggambar arena, jalur, markas, dan menara.
- `drawPlayers`: menggambar hero dan bar HP.
- `gameLoop`: membaca input, memperbarui posisi, lalu menggambar frame.
- `loadLeaderboard`: mengambil data leaderboard dari API.

## D. `src/index.js`
- `import { DurableObject } ...`: mengambil kelas dasar Durable Object dari runtime Cloudflare.
- `json`: helper untuk mengirim response JSON.
- `export default`: Worker utama yang menerima request.
- `fetch(request, env)`: handler setiap request; `request` berisi permintaan, `env` berisi binding.
- `new URL(request.url)`: membaca path URL.
- `request.method`: memeriksa metode HTTP.
- `request.json()`: membaca body JSON.
- `String(...).trim().slice(...)`: mengubah, membersihkan spasi, dan membatasi input.
- `env.DB.prepare(...)`: menyiapkan query SQL D1.
- `bind(...)`: memasukkan nilai ke placeholder SQL dengan aman.
- `run()` / `all()`: menjalankan query atau mengambil banyak baris.
- `env.MATCH_ROOM.idFromName(roomCode)`: mendapatkan ID Durable Object berdasarkan nama room.
- `get(id).fetch(request)`: meneruskan request ke instance room.
- `export class MatchRoom`: kelas server untuk mengelola koneksi pemain dalam satu room.
- `constructor`: menyiapkan state object.
- `WebSocketPair`: membuat pasangan socket server/client.
- `acceptWebSocket`: menerima koneksi WebSocket di Durable Object.
- `serializeAttachment` / `deserializeAttachment`: menyimpan dan membaca identitas koneksi.
- `webSocketMessage`: menangani pesan pemain.
- `webSocketClose`: menghapus pemain ketika koneksi ditutup.
- `broadcast`: mengirim state terbaru ke semua socket di room.
- `Map`: struktur data pasangan key-value untuk pemain.

## E. `migrations/0001_initial.sql`
- `CREATE TABLE`: membuat tabel.
- `IF NOT EXISTS`: mencegah error jika tabel sudah ada.
- `TEXT`: tipe data teks.
- `INTEGER`: tipe data bilangan bulat.
- `PRIMARY KEY`: identitas unik setiap baris.
- `NOT NULL`: kolom wajib berisi nilai.
- `DEFAULT`: nilai awal otomatis.
- `CURRENT_TIMESTAMP`: waktu saat baris dibuat.
- `CREATE INDEX`: membuat index agar pencarian/pengurutan tertentu lebih efisien.
- `DESC`: urutan menurun.

## F. `package.json`
- `name`: nama proyek.
- `version`: versi proyek.
- `private`: mencegah publikasi tidak sengaja ke npm.
- `type: module`: memakai sistem JavaScript ES Modules.
- `scripts`: nama shortcut perintah npm.
- `devDependencies`: paket yang dibutuhkan saat pengembangan.
- `wrangler`: CLI untuk menjalankan dan deploy Cloudflare Worker.

## G. `package-lock.json`
File ini dibuat otomatis oleh `npm install`. Isinya rincian versi dependency dan dependency turunannya agar instalasi berikutnya konsisten. Tidak perlu diedit manual.

## H. `wrangler.jsonc`
- `$schema`: bantuan validasi dan autocomplete konfigurasi.
- `name`: nama Worker.
- `main`: file entry point Worker.
- `compatibility_date`: tanggal kompatibilitas runtime.
- `assets.directory`: folder file frontend.
- `assets.binding`: nama binding static assets.
- `run_worker_first`: path API/WebSocket harus diproses Worker lebih dulu.
- `d1_databases`: daftar database D1 yang dihubungkan.
- `binding`: nama variabel akses D1 di kode (`env.DB`).
- `database_name`: nama database D1.
- `database_id`: ID unik database dari Cloudflare.
- `migrations_dir`: lokasi file SQL migrasi.
- `durable_objects.bindings`: nama binding Durable Object.
- `class_name`: nama kelas JavaScript yang dipakai.
- `migrations`: instruksi pendaftaran kelas Durable Object.

---

## Batasan versi ini
Versi ini adalah kerangka MOBA multiplayer yang bisa diuji, bukan replika Dota 2. Belum tersedia minion AI, sistem item, skill unik tiap hero, matchmaking otomatis, autentikasi akun, penyimpanan hasil pertandingan, dan sistem turret aktif. Serangan demo hanya mengurangi HP lawan dalam jarak tertentu. Untuk game publik, server perlu menjadi sumber kebenaran penuh dan semua aksi perlu validasi/rate limit.
