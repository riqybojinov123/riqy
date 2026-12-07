# Panduan tugas akhir: Dino Runner

## 1. Hasil dan fitur
Game ini memiliki dinosaur, tanah, rintangan, lompatan, skor, rekor tertinggi, game over, dan tombol ulangi. Pemain bisa menggunakan keyboard atau layar sentuh.

## 2. Langkah membuat dari awal
1. Buat folder bernama `dino-web-game`.
2. Buka folder di VS Code: **File → Open Folder**.
3. Buat tiga file: `index.html`, `style.css`, dan `game.js`.
4. Salin kode dari masing-masing file proyek.
5. Jalankan `index.html` dengan browser atau Live Server.
6. Uji tombol mulai, lompatan, tabrakan, skor, dan restart.
7. Untuk presentasi, jelaskan alur: HTML menyediakan elemen, CSS mempercantik, JS mengatur logika game.

## 3. Pilihan cara membuat
- **Cara 1 — Canvas (proyek ini):** karakter dan rintangan digambar memakai JavaScript. Cocok untuk memahami game loop dan collision.
- **Cara 2 — HTML/CSS saja untuk tampilan:** buat karakter dan rintangan sebagai elemen div, lalu gerakkan dengan CSS animation. Lebih mudah untuk tampilan sederhana, tetapi logika tabrakan dan skor tetap perlu JS.
- **Cara 3 — Framework game:** gunakan library seperti Phaser jika ingin sprite, level, suara, dan fitur lebih kompleks. Untuk tugas yang harus diterangkan per baris, versi JavaScript murni lebih mudah dijelaskan.

## 4. HTML per baris
`<!DOCTYPE html>` — memberi tahu browser bahwa dokumen menggunakan HTML modern.
`<html lang="id">` — awal dokumen dan bahasa Indonesia.
`<head>` — bagian metadata dan pengaturan halaman.
`<meta charset="UTF-8">` — agar karakter teks tampil dengan benar.
`<meta name="viewport" ...>` — membuat layout menyesuaikan ukuran layar HP.
`<title>...` — judul tab browser.
`<link rel="stylesheet" href="style.css">` — menghubungkan file CSS.
`</head>` — menutup bagian head.
`<body>` — awal konten yang terlihat.
`<main class="game-card">` — wadah utama game.
`<h1>` — judul game.
`<p class="subtitle">` — petunjuk kontrol.
`<div class="hud">` — wadah informasi skor.
`<span>` — menampilkan label skor dan rekor.
`<strong id="score">0</strong>` — tempat JS memasukkan skor; id menjadi penanda unik.
`<canvas id="game" width="800" height="250">` — area gambar game dengan ukuran internal 800×250.
`aria-label` — deskripsi aksesibilitas untuk area game.
`</canvas>` — menutup canvas.
`<p id="message">` — area pesan awal dan game over.
`<button id="startButton">` — tombol memulai atau mengulang game.
`<p class="small">` — keterangan teknologi.
`</main>` — menutup wadah utama.
`<script src="game.js"></script>` — memuat JavaScript setelah elemen HTML tersedia.
`</body>` — menutup konten.
`</html>` — menutup dokumen.

## 5. CSS per baris/aturan
CSS dibaca sebagai selector lalu deklarasi di dalam `{ }`. Setiap properti mengatur satu aspek tampilan.

`*` — memilih semua elemen.
`box-sizing: border-box` — ukuran elemen sudah termasuk padding dan border.
`body` — mengatur seluruh halaman.
`margin: 0` — menghapus margin bawaan browser.
`min-height: 100vh` — tinggi minimum satu layar.
`display: grid` dan `place-items: center` — menempatkan game di tengah.
`padding: 20px` — memberi ruang di tepi layar.
`background` — warna latar.
`color` — warna teks.
`font-family` — jenis huruf.
`.game-card` — memilih elemen dengan class game-card.
`width: min(900px, 100%)` — lebar maksimal 900px, tetapi tidak melebihi layar.
`padding` — jarak isi dari tepi wadah.
`text-align: center` — teks rata tengah.
`background` — latar kartu putih.
`border-radius` — membuat sudut membulat.
`box-shadow` — memberi bayangan.
`h1` — mengatur jarak judul.
`.subtitle, .small` — dua class yang memakai warna teks sekunder.
`.hud` — mengatur bar skor.
`display: flex` — menata skor dan rekor dalam satu baris.
`justify-content: space-between` — memberi jarak di antara keduanya.
`margin` — jarak luar.
`max-width` — membatasi lebar bar skor.
`font-size` — ukuran teks.
`canvas` — tampilan area permainan.
`display: block` — menghindari ruang inline di bawah canvas.
`width: 100%; height: auto` — canvas mengikuti lebar kartu dengan rasio tetap.
`border` — garis tepi.
`border-radius` — sudut canvas membulat.
`touch-action: manipulation` — membuat interaksi sentuh lebih responsif.
`#message` — memilih elemen berdasarkan id message.
`min-height` — menjaga ruang pesan agar layout tidak meloncat.
`font-weight: bold` — menebalkan pesan.
`button` — gaya tombol.
`padding` — ukuran ruang dalam tombol.
`border: 0` — menghilangkan garis bawaan.
`background` dan `color` — warna tombol dan teksnya.
`cursor: pointer` — kursor berubah saat diarahkan.
`button:hover` — gaya saat pointer berada di tombol.
`button:focus-visible` — garis fokus keyboard agar tombol mudah dikenali.
`outline-offset` — jarak garis fokus dari tombol.

## 6. JavaScript per baris/kelompok
JavaScript menjalankan logika game. Baris komentar `// ...` hanya catatan untuk pembaca dan tidak dieksekusi.

### Mengambil elemen
`const canvas = document.getElementById("game");` — mencari canvas berdasarkan id.
`const ctx = canvas.getContext("2d");` — mengambil alat gambar 2D.
`scoreElement`, `bestElement`, `messageElement`, `startButton` — mengambil elemen HTML skor, rekor, pesan, dan tombol.

### Konstanta arena
`WIDTH` dan `HEIGHT` — menyimpan ukuran canvas.
`GROUND_Y` — posisi garis tanah.

### Objek dinosaur
`const dino = { ... };` — menyimpan semua data dinosaur.
`x`, `y` — koordinat posisi.
`width`, `height` — ukuran kotak karakter.
`velocityY` — kecepatan vertikal.
`jumpPower` — dorongan awal lompatan; angka negatif bergerak ke atas pada canvas.
`onGround` — penanda apakah dinosaur sedang di tanah.

### Variabel permainan
`obstacles` — array daftar rintangan.
`score` — nilai skor berjalan.
`speed` — kecepatan rintangan.
`spawnTimer` — penghitung waktu munculnya rintangan.
`gameRunning` — apakah game sedang berjalan.
`gameOver` — penanda game selesai.
`animationId` — ID frame animasi agar bisa dihentikan.

### Rekor
`localStorage.getItem("dinoBest")` — membaca rekor yang tersimpan di browser.
`Number(...)` — mengubah teks menjadi angka.
`|| 0` — memakai 0 jika belum ada rekor.
`bestElement.textContent = bestScore` — menampilkan rekor di halaman.

### `drawDino()`
`function drawDino()` — membuat fungsi menggambar dinosaur.
`ctx.fillStyle` — menentukan warna bentuk berikutnya.
`ctx.fillRect(x, y, width, height)` — menggambar persegi panjang; beberapa kotak digabung menjadi karakter.
`ctx.fillStyle = "#ffffff"` — mengganti warna menjadi putih untuk mata.
Setiap `fillRect` menentukan bagian tubuh, kepala, moncong, mata, dan kaki.

### `drawScene()`
`ctx.clearRect(...)` — menghapus gambar frame sebelumnya.
`ctx.strokeStyle` — warna garis tanah.
`ctx.lineWidth` — ketebalan garis.
`ctx.beginPath()` — memulai jalur gambar.
`ctx.moveTo()` — menentukan titik awal garis.
`ctx.lineTo()` — menentukan titik akhir.
`ctx.stroke()` — menggambar garis.
`obstacles.forEach(...)` — menjalankan fungsi untuk setiap rintangan.
`ctx.fillRect(...)` — menggambar rintangan.
`drawDino()` — menggambar dinosaur di atas arena.

### `jump()`
`if (gameRunning && dino.onGround)` — lompatan hanya boleh ketika game berjalan dan dinosaur di tanah.
`dino.velocityY = dino.jumpPower` — memberi kecepatan awal ke atas.
`dino.onGround = false` — menandai dinosaur sedang di udara.

### `createObstacle()`
`Math.random()` — menghasilkan angka acak antara 0 dan kurang dari 1.
`height` dan `width` — ukuran rintangan acak.
`obstacles.push({...})` — menambahkan rintangan baru ke array.
`x: WIDTH` — rintangan muncul di tepi kanan canvas.
`y: GROUND_Y - height` — bagian bawah rintangan sejajar dengan tanah.

### `isCollision()`
Fungsi ini memakai metode tabrakan kotak-persegi panjang.
`padding = 5` — memberi sedikit toleransi supaya tabrakan tidak terasa terlalu ketat.
Empat kondisi `return` membandingkan sisi kiri, kanan, atas, dan bawah dinosaur dengan rintangan. Jika semua kondisi benar, berarti kedua kotak bertumpang tindih.

### `update()`
`dino.velocityY += 0.65` — menambah gravitasi setiap frame.
`dino.y += dino.velocityY` — mengubah posisi berdasarkan kecepatan.
`if (dino.y + dino.height >= GROUND_Y)` — mendeteksi saat kaki menyentuh tanah.
Di dalam kondisi tersebut posisi dikembalikan ke tanah, kecepatan di-nol-kan, dan `onGround` menjadi true.
`spawnTimer++` — menambah penghitung.
`if (spawnTimer > ...)` — menentukan kapan rintangan baru dibuat.
`obstacle.x -= speed` — menggerakkan rintangan ke kiri.
`filter(...)` — membuang rintangan yang sudah keluar layar.
`score++` — menaikkan skor internal.
`Math.min(11, ...)` — meningkatkan kecepatan secara bertahap, maksimal 11.
`Math.floor(score / 6)` — mengubah hitungan frame menjadi skor yang lebih mudah dibaca.
`dinoBox` — membuat data kotak dinosaur untuk pemeriksaan tabrakan.
`for (const obstacle of obstacles)` — memeriksa semua rintangan.
`if (isCollision(...))` — jika bertabrakan, akhiri permainan.

### `gameLoop()`
`if (!gameRunning) return;` — menghentikan loop jika game tidak berjalan.
`update()` — memperbarui posisi dan skor.
`drawScene()` — menggambar frame terbaru.
`requestAnimationFrame(gameLoop)` — meminta browser menjalankan frame berikutnya dengan lancar.

### `endGame()`
`gameRunning = false` — menghentikan permainan.
`gameOver = true` — menandai game selesai.
`cancelAnimationFrame(animationId)` — membatalkan frame animasi yang terjadwal.
`finalScore` — menghitung skor akhir.
`if (finalScore > bestScore)` — menyimpan rekor hanya jika skor baru lebih tinggi.
`localStorage.setItem(...)` — menyimpan rekor pada browser.
`messageElement.textContent` — menampilkan pesan game over.

### `startGame()`
`cancelAnimationFrame(...)` — mencegah loop lama berjalan bersamaan.
`obstacles = []` — menghapus rintangan lama.
`score = 0`, `speed = 6`, `spawnTimer = 0` — mengembalikan nilai awal.
Baris `dino...` mengembalikan dinosaur ke tanah dan menghentikan gerak vertikal.
`gameRunning = true` — mengaktifkan permainan.
`scoreElement.textContent = "0"` — menampilkan skor nol.
`gameLoop()` — memulai loop animasi.

### Kontrol dan inisialisasi
`document.addEventListener("keydown", ...)` — mendengarkan tombol keyboard.
`event.code` — memeriksa tombol Space atau ArrowUp.
`event.preventDefault()` — mencegah Space menggulir halaman.
`jump()` — memanggil fungsi lompatan.
`canvas.addEventListener("pointerdown", jump)` — lompatan lewat klik atau sentuhan.
`startButton.addEventListener("click", startGame)` — tombol memulai ulang game.
`drawScene()` — menggambar arena awal sebelum tombol mulai ditekan.

## 7. Urutan menjelaskan saat presentasi
1. HTML membuat elemen dan area canvas.
2. CSS mengatur layout, warna, ukuran, dan responsif.
3. JavaScript mengambil elemen HTML.
4. Fungsi gambar membuat dinosaur dan rintangan.
5. Fungsi jump memberi kecepatan ke atas.
6. Update menambahkan gravitasi, menggerakkan rintangan, dan menghitung skor.
7. Collision mendeteksi tabrakan.
8. Game over menghentikan animasi dan menyimpan rekor.
9. Start mengatur ulang data sehingga game bisa dimainkan lagi.

## 8. Referensi konsep
- MDN Canvas API: https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API
- MDN requestAnimationFrame: https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame
- MDN localStorage: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
