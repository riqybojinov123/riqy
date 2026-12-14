const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const statusDot = document.querySelector(".connection");
const statusText = document.querySelector("#statusText");
const joinButton = document.querySelector("#joinButton");
const nicknameInput = document.querySelector("#nickname");
const roomInput = document.querySelector("#roomCode");

let socket = null;
let myId = null;
let players = [];
let keys = {};
let lastAttack = 0;
let localPosition = { x: 110, y: 300 };

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function connect() {
  const nickname = nicknameInput.value.trim().slice(0, 16) || "Pemain";
  const room = roomInput.value.trim().toUpperCase() || "PUBLIC";
  if (socket) socket.close();

  // Simpan profil dasar ke D1. ID browser dibuat sekali agar profil tetap dikenali.
  let profileId = localStorage.getItem("arena-player-id");
  if (!profileId) {
    profileId = crypto.randomUUID();
    localStorage.setItem("arena-player-id", profileId);
  }
  fetch("/api/profile", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id: profileId, nickname })
  }).then(loadLeaderboard).catch(() => {});

  const protocol = location.protocol === "https:" ? "wss:" : "ws:";
  socket = new WebSocket(`${protocol}//${location.host}/ws/${encodeURIComponent(room)}`);

  socket.addEventListener("open", () => {
    statusDot.classList.add("online");
    statusText.textContent = `Terhubung • ${room}`;
    socket.send(JSON.stringify({ type: "nickname", nickname }));
  });

  socket.addEventListener("message", (event) => {
    const data = JSON.parse(event.data);
    if (data.type === "welcome") {
      myId = data.playerId;
      players = data.players;
      const me = players.find(p => p.id === myId);
      if (me) localPosition = { x: me.x, y: me.y };
    }
    if (data.type === "state") players = data.players;
    updatePanel();
  });

  socket.addEventListener("close", () => {
    statusDot.classList.remove("online");
    statusText.textContent = "Terputus";
  });
  socket.addEventListener("error", () => {
    statusText.textContent = "Koneksi bermasalah";
  });
}

joinButton.addEventListener("click", connect);

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) event.preventDefault();
  keys[key] = true;
  if (key === " " && Date.now() - lastAttack > 600) attackNearest();
  if (key === "r") send({ type: "respawn" });
});
window.addEventListener("keyup", (event) => { keys[event.key.toLowerCase()] = false; });

function send(data) {
  if (socket && socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(data));
}

function attackNearest() {
  const me = players.find(p => p.id === myId);
  if (!me || me.hp <= 0) return;
  const enemies = players.filter(p => p.team !== me.team && p.hp > 0);
  enemies.sort((a, b) => Math.hypot(a.x-me.x, a.y-me.y) - Math.hypot(b.x-me.x, b.y-me.y));
  if (enemies[0]) send({ type: "attack", targetId: enemies[0].id });
  lastAttack = Date.now();
}

function updatePanel() {
  const me = players.find(p => p.id === myId);
  document.querySelector("#heroName").textContent = me ? `${me.nickname} • ${me.team.toUpperCase()}` : "Belum masuk pertandingan";
  document.querySelector("#hpText").textContent = me ? `${me.hp}/100` : "—";
  document.querySelector("#hpBar").style.width = `${me ? me.hp : 0}%`;
  document.querySelector("#hpBar").style.background = me && me.hp < 35 ? "#ef6b70" : "#55d69a";
  document.querySelector("#playerList").innerHTML = players.length
    ? players.map(p => `<li>${escapeHtml(p.nickname)} — ${p.team} (${p.hp} HP)</li>`).join("")
    : "<li>Belum ada pemain.</li>";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function drawMap() {
  ctx.fillStyle = "#234338";
  ctx.fillRect(0, 0, 900, 600);

  // Jungle blocks and decorative trees.
  for (let y = 55; y < 560; y += 95) {
    for (let x = 250; x < 690; x += 110) {
      ctx.fillStyle = "#1a342d";
      ctx.fillRect(x, y, 52, 42);
      ctx.fillStyle = "#315846";
      ctx.beginPath(); ctx.arc(x + 25, y + 18, 12, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Three diagonal lanes.
  ctx.lineCap = "round";
  ctx.strokeStyle = "#827b62";
  ctx.lineWidth = 42;
  [[0, 70, 900, 530], [0, 300, 900, 300], [0, 530, 900, 70]].forEach(line => {
    ctx.beginPath(); ctx.moveTo(line[0], line[1]); ctx.lineTo(line[2], line[3]); ctx.stroke();
  });
  ctx.strokeStyle = "#b0a17c";
  ctx.lineWidth = 2;
  [[0, 70, 900, 530], [0, 300, 900, 300], [0, 530, 900, 70]].forEach(line => {
    ctx.beginPath(); ctx.moveTo(line[0], line[1]); ctx.lineTo(line[2], line[3]); ctx.stroke();
  });

  // Team bases.
  ctx.fillStyle = "#347b60"; ctx.beginPath(); ctx.arc(55, 300, 34, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = "#8d4148"; ctx.beginPath(); ctx.arc(845, 300, 34, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = "#e7d5a6"; ctx.font = "bold 12px sans-serif";
  ctx.fillText("RADIANT", 18, 355); ctx.fillText("DIRE", 825, 355);

  // Turrets as simple towers.
  for (const x of [180, 330, 570, 720]) {
    ctx.fillStyle = x < 450 ? "#5bd4a0" : "#ed7478";
    ctx.fillRect(x - 9, 286, 18, 28);
    ctx.fillStyle = "#d8d8c4"; ctx.fillRect(x - 5, 279, 10, 8);
  }
}

function drawPlayers() {
  for (const p of players) {
    ctx.beginPath();
    ctx.fillStyle = p.team === "radiant" ? "#5ce0a5" : "#f0787d";
    ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = p.id === myId ? "#fff0a6" : "#15211c";
    ctx.lineWidth = p.id === myId ? 4 : 2;
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(p.nickname, p.x, p.y - 22);
    ctx.fillStyle = "#1a2528"; ctx.fillRect(p.x - 16, p.y + 18, 32, 4);
    ctx.fillStyle = p.hp < 35 ? "#f0787d" : "#67dda4";
    ctx.fillRect(p.x - 16, p.y + 18, 32 * p.hp / 100, 4);
  }
  ctx.textAlign = "left";
}

function gameLoop() {
  const me = players.find(p => p.id === myId);
  if (me && me.hp > 0) {
    const speed = 3;
    let dx = 0, dy = 0;
    if (keys.w || keys.arrowup) dy -= speed;
    if (keys.s || keys.arrowdown) dy += speed;
    if (keys.a || keys.arrowleft) dx -= speed;
    if (keys.d || keys.arrowright) dx += speed;
    if (dx || dy) {
      const length = Math.hypot(dx, dy) || 1;
      localPosition.x = clamp(localPosition.x + dx / length * speed, 35, 865);
      localPosition.y = clamp(localPosition.y + dy / length * speed, 35, 565);
      send({ type: "move", x: localPosition.x, y: localPosition.y });
    } else {
      localPosition = { x: me.x, y: me.y };
    }
  }

  drawMap();
  drawPlayers();
  requestAnimationFrame(gameLoop);
}

async function loadLeaderboard() {
  try {
    const response = await fetch("/api/leaderboard");
    const rows = await response.json();
    document.querySelector("#leaderboard").innerHTML = rows.length
      ? rows.map(row => `<li>${escapeHtml(row.nickname)} — ${row.wins} menang</li>`).join("")
      : "<li>Belum ada data.</li>";
  } catch {
    document.querySelector("#leaderboard").innerHTML = "<li>Leaderboard belum tersedia.</li>";
  }
}

loadLeaderboard();
gameLoop();
