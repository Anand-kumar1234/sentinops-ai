import "dotenv/config"; // .env file ko sabse pehle load karne ke liye
import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import { buildSentinOpsGraph } from "./graph/workflow.js";

const app = express();
const server = http.createServer(app);

// Frontend dashboard se live connection ke liye Socket.io setup
const io = new Server(server, {
  cors: {
    origin: "*", // Local testing ke liye; deploy ke baad Vercel URL daal denge
    methods: ["GET", "POST"],
  },
});

app.use(cors());
app.use(express.json());

// LangGraph workflow compile karo (ek baar startup par)
const sentinOpsGraph = buildSentinOpsGraph();

// 1. Health Check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "SentinOps AI Backend" });
});

// 2. Main Incident Webhook route
app.post("/api/incident", async (req, res) => {
  const { errorLog, filePath } = req.body;

  // Guardrail: Bina zaroori data ke AI call mat karo
  if (!errorLog || !filePath) {
    return res.status(400).json({
      error: "Both 'errorLog' and 'filePath' are required.",
    });
  }

  const incidentId = `INC-${Date.now()}`;

  // Initial state jo StateGraph ko milegi
  const initialState = {
    incidentId,
    errorLog,
    filePath,
    retryCount: 0,
    traceLogs: [`[System] Incident ${incidentId} received for ${filePath}`],
  };

  try {
    console.log(`\n🚀 Starting workflow for ${incidentId}...`);

    // .stream() se har agent ke finish hote hi update milta hai
    const stream = await sentinOpsGraph.stream(initialState);
    let finalState = { ...initialState };

    for await (const chunk of stream) {
      // chunk mein jis node (agent) ne abhi kaam kiya uska naam aur output hota hai
      const nodeName = Object.keys(chunk)[0];
      const nodeUpdate = chunk[nodeName];

      console.log(`✅ Node finished: ${nodeName}`);
      if (nodeUpdate.traceLogs) {
        console.log("   ", nodeUpdate.traceLogs.join("\n    "));
      }

      // Live update frontend ko bhejo
      io.emit("agent_update", {
        incidentId,
        node: nodeName,
        logs: nodeUpdate.traceLogs || [],
        data: nodeUpdate,
      });

      finalState = { ...finalState, ...nodeUpdate };
    }

    return res.status(200).json({
      incidentId,
      status: finalState.prUrl ? "PR_CREATED" : "COMPLETED",
      isCritical: finalState.isCritical,
      prUrl: finalState.prUrl || null,
      retryCount: finalState.retryCount,
      traceLogs: finalState.traceLogs,
    });
  } catch (error) {
    console.error("❌ Workflow Error:", error.message);
    return res.status(500).json({
      incidentId,
      error: error.message,
    });
  }
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`⚡ SentinOps AI Backend running on http://localhost:${PORT}`);
});
