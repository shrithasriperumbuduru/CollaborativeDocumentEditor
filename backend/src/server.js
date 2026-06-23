import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createServer } from "http";
import { WebSocketServer } from "ws";
import * as Y from "yjs";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Collaborative Editor API Running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/documents", documentRoutes);

const server = createServer(app);

// ── Yjs WebSocket server (manual, no y-websocket/bin/utils) ──────────────────
// Each document room is keyed by its ID. We store the Y.Doc and all connected
// clients so we can broadcast Yjs update messages between them.
const rooms = new Map(); // roomName -> { ydoc, clients: Set<ws> }

function getRoom(roomName) {
  if (!rooms.has(roomName)) {
    rooms.set(roomName, { ydoc: new Y.Doc(), clients: new Set() });
  }
  return rooms.get(roomName);
}

const wss = new WebSocketServer({ server });

wss.on("connection", (ws, req) => {
  // Room name comes from the URL path: /document-<id>
  const roomName = (req.url || "").replace(/^\//, "") || "default";
  const room = getRoom(roomName);
  room.clients.add(ws);

  // Send the current document state to the newly connected client
  const stateVector = Y.encodeStateAsUpdate(room.ydoc);
  if (stateVector.length > 0) {
    ws.send(stateVector);
  }

  ws.on("message", (data) => {
    try {
      // Apply the incoming update to the server's Y.Doc
      Y.applyUpdate(room.ydoc, new Uint8Array(data));

      // Broadcast to all OTHER clients in the same room
      room.clients.forEach((client) => {
        if (client !== ws && client.readyState === 1) {
          client.send(data);
        }
      });
    } catch (err) {
      console.error("Yjs update error:", err.message);
    }
  });

  ws.on("close", () => {
    room.clients.delete(ws);
    // Clean up empty rooms
    if (room.clients.size === 0) {
      rooms.delete(roomName);
    }
  });

  ws.on("error", (err) => console.error("WS error:", err.message));
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));