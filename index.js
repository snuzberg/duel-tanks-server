import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

const rooms = {};

io.on("connection", (socket) => {
  console.log("🔌 New connection:", socket.id);

  socket.on("joinRoom", (roomId, user) => {
    if (!rooms[roomId]) rooms[roomId] = [];
    rooms[roomId].push({ id: socket.id, user });
    socket.join(roomId);
    console.log(`👥 ${user.first_name} joined room ${roomId}`);

    if (rooms[roomId].length === 2) {
      io.to(roomId).emit("startGame", rooms[roomId]);
    }
  });

  socket.on("shoot", (roomId, data) => {
    socket.to(roomId).emit("enemyShoot", data);
  });

  socket.on("disconnect", () => {
    for (const [roomId, players] of Object.entries(rooms)) {
      rooms[roomId] = players.filter(p => p.id !== socket.id);
      if (rooms[roomId].length === 0) delete rooms[roomId];
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`✅ Duel Tanks server running on port ${PORT}`));
