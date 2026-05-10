const rooms = new Map();

const USER_COLORS = [
  "#00E5FF",
  "#FF6B6B",
  "#A8FF3E",
  "#FF9F43",
  "#C56BFF",
  "#FFE66D",
];

function createRoom(roomId) {
  const room = {
    id: roomId,
    code: "// Start coding here...\n// Your pair will join shortly.\n",
    language: "javascript",
    users: new Map(),
    createdAt: new Date(),
    lastActivity: new Date(),
    chatHistory: [],
    aiHistory: [],
  };
  rooms.set(roomId, room);
  return room;
}

function getRoom(roomId) {
  return rooms.get(roomId) || null;
}

function getOrCreateRoom(roomId) {
  return getRoom(roomId) || createRoom(roomId);
}

function addUser(roomId, socketId, userName) {
  const room = getOrCreateRoom(roomId);
  const colorIndex = room.users.size % USER_COLORS.length;
  const user = {
    id: socketId,
    name: userName || `Dev${Math.floor(Math.random() * 1000)}`,
    color: USER_COLORS[colorIndex],
    cursor: null,
    joinedAt: new Date(),
  };
  room.users.set(socketId, user);
  room.lastActivity = new Date();
  return { room, user };
}

function removeUser(roomId, socketId) {
  const room = getRoom(roomId);
  if (!room) return null;
  const user = room.users.get(socketId);
  room.users.delete(socketId);
  room.lastActivity = new Date();
  if (room.users.size === 0) {
    setTimeout(() => {
      if (rooms.has(roomId) && rooms.get(roomId).users.size === 0) {
        rooms.delete(roomId);
        console.log(`🗑️  Room ${roomId} cleaned up`);
      }
    }, 10 * 60 * 1000);
  }
  return { room, user };
}

function updateCode(roomId, code) {
  const room = getRoom(roomId);
  if (!room) return;
  room.code = code;
  room.lastActivity = new Date();
}

function updateLanguage(roomId, language) {
  const room = getRoom(roomId);
  if (!room) return;
  room.language = language;
}

function updateCursor(roomId, socketId, cursor) {
  const room = getRoom(roomId);
  if (!room) return;
  const user = room.users.get(socketId);
  if (user) user.cursor = cursor;
}

function addChatMessage(roomId, message) {
  const room = getRoom(roomId);
  if (!room) return;
  room.chatHistory.push({ ...message, timestamp: new Date() });
  if (room.chatHistory.length > 100) room.chatHistory.shift();
}

function addAIHistory(roomId, entry) {
  const room = getRoom(roomId);
  if (!room) return;
  room.aiHistory.push({ ...entry, timestamp: new Date() });
  if (room.aiHistory.length > 50) room.aiHistory.shift();
}

function getRoomSnapshot(room) {
  return {
    id: room.id,
    code: room.code,
    language: room.language,
    users: Array.from(room.users.values()),
    chatHistory: room.chatHistory,
    aiHistory: room.aiHistory,
  };
}

module.exports = {
  createRoom,
  getRoom,
  getOrCreateRoom,
  addUser,
  removeUser,
  updateCode,
  updateLanguage,
  updateCursor,
  addChatMessage,
  addAIHistory,
  getRoomSnapshot,
};