const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

// Store online users
let onlineUsers = {};

io.on("connection", (socket) => {
  console.log("A user connected");

  // When user joins
  socket.on("user joined", (username) => {
    socket.username = username;
    onlineUsers[socket.id] = username;

    io.emit("system message", `${username} joined the chat`);
    io.emit("user list", Object.values(onlineUsers)); // send updated user list
  });

  // Chat messages
  socket.on("chat message", (msg) => {
    io.emit("chat message", msg);
  });

  // When user leaves
  socket.on("disconnect", () => {
    if (socket.username) {
      io.emit("system message", `${socket.username} left the chat`);
      delete onlineUsers[socket.id];
      io.emit("user list", Object.values(onlineUsers)); // update list
    }
    console.log("A user disconnected");
  });
});

server.listen(3000, () => {
  console.log("Chat server running on http://localhost:3000");
});
