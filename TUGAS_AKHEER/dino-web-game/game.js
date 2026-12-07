// Njopok elemen-elemen seng ndek html gae JavaScript.
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const bestElement = document.getElementById("best");
const messageElement = document.getElementById("message");
const startButton = document.getElementById("startButton");

// Ombone arena permainan.
const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const GROUND_Y = 205;

// Data dinosaurus e.
const dino = {
  x: 70,
  y: GROUND_Y - 48,
  width: 42,
  height: 48,
  velocityY: 0,
  jumpPower: -13,
  onGround: true
};

// Data permainan seng berubah pas main.
let obstacles = [];
let score = 0;
let speed = 6;
let spawnTimer = 0;
let gameRunning = false;
let gameOver = false;
let animationId = null;

// Njopok rekor teko penyimpanan browser, utowo mulai teko nol.
let bestScore = Number(localStorage.getItem("dinoBest")) || 0;
bestElement.textContent = bestScore;

// Gambar dinosaurus bentuk sederhana.
function drawDino() {
  ctx.fillStyle = "#171717";
  ctx.fillRect(dino.x + 8, dino.y + 12, 30, 30);
  ctx.fillRect(dino.x + 22, dino.y, 30, 22);
  ctx.fillRect(dino.x + 35, dino.y + 8, 10, 8);
  ctx.fillRect(dino.x + 2, dino.y + 28, 12, 12);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(dino.x + 38, dino.y + 5, 5, 5);
  ctx.fillStyle = "#171717";
  ctx.fillRect(dino.x + 12, dino.y + 39, 9, 9);
  ctx.fillRect(dino.x + 30, dino.y + 39, 9, 9);
}

// Gambar garis tanah dan rintangan.
function drawScene() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.strokeStyle = "#222222";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(WIDTH, GROUND_Y);
  ctx.stroke();

  ctx.fillStyle = "#171717";
  obstacles.forEach(function (obstacle) {
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
  });

  drawDino();
}

// Mulai lompatan jika dinosaur sedang menyentuh tanah.
function jump() {
  if (gameRunning && dino.onGround) {
    dino.velocityY = dino.jumpPower;
    dino.onGround = false;
  }
}

// Buat rintangan baru di sisi kanan arena.
function createObstacle() {
  const height = 28 + Math.random() * 25;
  const width = 18 + Math.random() * 14;
  obstacles.push({
    x: WIDTH,
    y: GROUND_Y - height,
    width: width,
    height: height
  });
}

// Periksa apakah kotak dinosaur bertabrakan dengan kotak rintangan.
function isCollision(dinoBox, obstacle) {
  const padding = 5;
  return (
    dinoBox.x + padding < obstacle.x + obstacle.width &&
    dinoBox.x + dinoBox.width - padding > obstacle.x &&
    dinoBox.y + padding < obstacle.y + obstacle.height &&
    dinoBox.y + dinoBox.height - padding > obstacle.y
  );
}

// Perbarui posisi dan skor setiap frame.
function update() {
  dino.velocityY += 0.65;
  dino.y += dino.velocityY;

  if (dino.y + dino.height >= GROUND_Y) {
    dino.y = GROUND_Y - dino.height;
    dino.velocityY = 0;
    dino.onGround = true;
  }

  spawnTimer++;
  if (spawnTimer > 75 + Math.random() * 45) {
    createObstacle();
    spawnTimer = 0;
  }

  obstacles.forEach(function (obstacle) {
    obstacle.x -= speed;
  });

  obstacles = obstacles.filter(function (obstacle) {
    return obstacle.x + obstacle.width > 0;
  });

  score++;
  speed = Math.min(11, 6 + score / 900);
  scoreElement.textContent = Math.floor(score / 6);

  const dinoBox = {
    x: dino.x,
    y: dino.y,
    width: dino.width,
    height: dino.height
  };

  for (const obstacle of obstacles) {
    if (isCollision(dinoBox, obstacle)) {
      endGame();
      break;
    }
  }
}

// Satu putaran animasi: perbarui data, gambar, lalu jadwalkan frame berikutnya.
function gameLoop() {
  if (!gameRunning) return;
  update();
  drawScene();

  if (gameRunning) {
    animationId = requestAnimationFrame(gameLoop);
  }
}

// Jalankan saat terjadi tabrakan.
function endGame() {
  gameRunning = false;
  gameOver = true;
  cancelAnimationFrame(animationId);

  const finalScore = Math.floor(score / 6);
  if (finalScore > bestScore) {
    bestScore = finalScore;
    localStorage.setItem("dinoBest", bestScore);
    bestElement.textContent = bestScore;
  }

  messageElement.textContent = "Game Over! Skor: " + finalScore + ". Tekan Mulai / Ulangi.";
}

// Atur ulang semua data dan mulai permainan baru.
function startGame() {
  cancelAnimationFrame(animationId);
  obstacles = [];
  score = 0;
  speed = 6;
  spawnTimer = 0;
  dino.y = GROUND_Y - dino.height;
  dino.velocityY = 0;
  dino.onGround = true;
  gameOver = false;
  gameRunning = true;
  scoreElement.textContent = "0";
  messageElement.textContent = "Hindari rintangan!";
  gameLoop();
}

// Tombol keyboard: Space atau panah atas untuk melompat.
document.addEventListener("keydown", function (event) {
  if (event.code === "Space" || event.code === "ArrowUp") {
    event.preventDefault();
    jump();
  }
});

// Klik atau sentuh area permainan untuk melompat.
canvas.addEventListener("pointerdown", jump);

// Tombol mulai dan ulangi.
startButton.addEventListener("click", startGame);

// Tampilkan arena awal sebelum permainan dimulai.
drawScene();
