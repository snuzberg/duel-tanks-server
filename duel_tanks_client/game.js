const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// 🔗 Подключаемся к серверу Render (замени URL)
const socket = io("https://duel-tanks-server-1.onrender.com");

const params = new URLSearchParams(window.location.search);
const roomId = params.get("startapp") || "test";
const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user || { id: Math.random(), first_name: "Guest" };

socket.emit("joinRoom", roomId, tgUser);

let isMyTurn = false;

socket.on("startGame", (players) => {
  isMyTurn = players[0].user.id === tgUser.id;
  draw();
});

socket.on("enemyShoot", (data) => {
  simulateShot(data.angle, data.power, "red");
  isMyTurn = true;
});

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "green";
  ctx.fillRect(100, canvas.height - 50, 50, 30);
  ctx.fillStyle = "red";
  ctx.fillRect(canvas.width - 150, canvas.height - 50, 50, 30);
}

function simulateShot(angle, power, color) {
  const rad = (angle * Math.PI) / 180;
  const vx = Math.cos(rad) * power / 5;
  const vy0 = -Math.sin(rad) * power / 5;
  let x = 120, y = canvas.height - 60, vy = vy0;
  const interval = setInterval(() => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
    x += vx;
    y += vy;
    vy += 0.5;
    if (y > canvas.height - 50) clearInterval(interval);
  }, 30);
}

canvas.addEventListener("click", () => {
  if (!isMyTurn) return;
  simulateShot(45, 50, "blue");
  socket.emit("shoot", roomId, { angle: 45, power: 50 });
  isMyTurn = false;
});
