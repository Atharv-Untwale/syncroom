const {
  addUser,
  removeUser,
  updateCode,
  updateLanguage,
  updateCursor,
  addChatMessage,
  getRoomSnapshot,
  getRoom,
} = require("./rooms");

const socketRoomMap = new Map();
const lineEditTracker = new Map();

function handleSocketEvents(io) {
  io.on("connection", (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    socket.on("join-room", ({ roomId, userName }) => {
      const { room, user } = addUser(roomId, socket.id, userName);
      socket.join(roomId);
      socketRoomMap.set(socket.id, roomId);
      socket.emit("room-state", getRoomSnapshot(room));
      socket.to(roomId).emit("user-joined", {
        user,
        users: Array.from(room.users.values()),
      });
      console.log(`👤 ${user.name} joined room ${roomId}`);
    });

    socket.on("code-change", ({ roomId, code, changes }) => {
      updateCode(roomId, code);

      if (changes && changes.length > 0) {
        if (!lineEditTracker.has(roomId)) lineEditTracker.set(roomId, new Map());
        const roomLines = lineEditTracker.get(roomId);

        changes.forEach((change) => {
          const startLine = change.range?.startLineNumber;
          if (startLine) {
            const prev = roomLines.get(startLine);
            const now = Date.now();
            if (prev && prev.socketId !== socket.id && now - prev.timestamp < 2000) {
              const room = getRoom(roomId);
              const conflictUser = room?.users.get(prev.socketId);
              const currentUser = room?.users.get(socket.id);
              io.to(roomId).emit("conflict-detected", {
                line: startLine,
                users: [
                  { id: socket.id, name: currentUser?.name || "Unknown" },
                  { id: prev.socketId, name: conflictUser?.name || "Unknown" },
                ],
                code,
              });
            }
            roomLines.set(startLine, { socketId: socket.id, timestamp: Date.now() });
          }
        });
      }

      socket.to(roomId).emit("code-update", { code, changes, from: socket.id });
    });

    socket.on("cursor-move", ({ roomId, cursor }) => {
      updateCursor(roomId, socket.id, cursor);
      const room = getRoom(roomId);
      const user = room?.users.get(socket.id);
      if (user) {
        socket.to(roomId).emit("cursor-update", {
          socketId: socket.id,
          name: user.name,
          color: user.color,
          cursor,
        });
      }
    });

    socket.on("language-change", ({ roomId, language }) => {
      updateLanguage(roomId, language);
      socket.to(roomId).emit("language-update", { language });
    });

    socket.on("chat-message", ({ roomId, message }) => {
      const room = getRoom(roomId);
      const user = room?.users.get(socket.id);
      if (!user) return;
      const msg = {
        userId: socket.id,
        name: user.name,
        color: user.color,
        message,
        timestamp: new Date(),
      };
      addChatMessage(roomId, msg);
      io.to(roomId).emit("chat-message", msg);
    });

    socket.on("code-save", ({ roomId }) => {
      const room = getRoom(roomId);
      if (!room) return;
      io.to(roomId).emit("code-saved", {
        code: room.code,
        language: room.language,
        triggeredBy: socket.id,
      });
    });

    socket.on("ai-result", ({ roomId, result, type }) => {
      socket.to(roomId).emit("ai-result", { result, type, from: socket.id });
    });

    socket.on("disconnect", () => {
      const roomId = socketRoomMap.get(socket.id);
      if (!roomId) return;
      const result = removeUser(roomId, socket.id);
      socketRoomMap.delete(socket.id);
      if (result?.user) {
        socket.to(roomId).emit("user-left", {
          user: result.user,
          users: Array.from(result.room.users.values()),
        });
        console.log(`👋 ${result.user.name} left room ${roomId}`);
      }
    });
  });
}

module.exports = { handleSocketEvents };