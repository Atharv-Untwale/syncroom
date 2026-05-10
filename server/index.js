const express = require("express");
const http = require("http");
const cors = require("cors");
const dotenv = require("dotenv");
const { Server } = require("socket.io");
const { handleSocketEvents } = require("./socket");

dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/", (req, res) => res.json({ status: "SyncRoom server running 🚀" }));

app.post("/ai/stream", async (req, res) => {
  const { code, language, prompt, type } = req.body;

  if (!process.env.XAI_API_KEY) {
    return res.status(500).json({ error: "XAI_API_KEY not configured" });
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", process.env.CLIENT_URL || "http://localhost:5173");
  res.flushHeaders();

  try {
    const { streamGrokResponse } = require("./ai");
    await streamGrokResponse({ code, language, prompt, type, res });
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
    res.end();
  }
});

handleSocketEvents(io);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`✅ SyncRoom server running on port ${PORT}`);
});