import express from "express";
import http from "http";
import { WebSocketServer } from "ws";
import cors from "cors";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from "uuid";
import { topologicalSort } from "./engine/topologicalSort.js";
import ExecutionContext from "./engine/execution-context.js";
import db from "./database.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3001;

// Create HTTP server
const server = http.createServer(app);

// Create WebSocket server
const wss = new WebSocketServer({ server });

const executions = new Map(); // Stores ws connections for each execution

wss.on("connection", (ws, req) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const executionId = url.pathname.split("/").pop();

  if (executions.has(executionId)) {
    console.log(`WebSocket client connected for executionId: ${executionId}`);
    executions.set(executionId, ws); // Store the WebSocket connection
  } else {
    console.log(
      `WebSocket client connected with invalid executionId: ${executionId}`
    );
    ws.close();
  }

  ws.on("close", () => {
    console.log(
      `WebSocket client disconnected for executionId: ${executionId}`
    );
    // Clean up if necessary, though the map will be cleared on execution end
  });
});

function sendMessage(executionId, data) {
  const ws = executions.get(executionId);
  if (ws && ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

async function runWorkflow(executionId, nodes, edges) {
  const context = new ExecutionContext();
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));

  try {
    const executionOrder = topologicalSort(nodes, edges);
    console.log(`[${executionId}] Execution Order:`, executionOrder);

    for (const nodeId of executionOrder) {
      const node = nodeMap.get(nodeId);
      if (!node) continue;

      sendMessage(executionId, { nodeId, status: "RUNNING" });

      const parentEdges = edges.filter((edge) => edge.target === nodeId);
      const parentNodeIds = parentEdges.map((edge) => edge.source);
      const inputs = context.getMultipleOutputs(parentNodeIds);

      try {
        const nodeExecutor = require(path.join(
          __dirname,
          `./engine/nodes/${node.type}.js`
        ));
        const output = await nodeExecutor.execute(node, inputs);
        context.setOutput(nodeId, output);
        sendMessage(executionId, { nodeId, status: "SUCCESS", output });
      } catch (error) {
        console.error(
          `[${executionId}] Error executing node ${nodeId} (${node.type}):`,
          error
        );
        sendMessage(executionId, {
          nodeId,
          status: "FAILED",
          error: error.message,
        });
        return; // Halt execution
      }
    }
    console.log(`[${executionId}] Workflow execution completed.`);
  } catch (error) {
    console.error(`[${executionId}] Workflow execution failed:`, error);
    // If sorting fails, we don't have a specific node to blame yet
    // We can invent a special nodeId for general errors
    sendMessage(executionId, {
      nodeId: "workflow-error",
      status: "FAILED",
      error: error.message,
    });
  } finally {
    // Clean up the execution from the map
    const ws = executions.get(executionId);
    if (ws) ws.close();
    executions.delete(executionId);
    console.log(`[${executionId}] Cleaned up execution.`);
  }
}

app.use(cors());
app.use(express.json());

// Workflow Persistence API
app.get("/api/workflows", (req, res) => {
  db.all("SELECT id, name FROM workflows", [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.post("/api/workflows", (req, res) => {
  const { name, content } = req.body;
  const newId = uuidv4();
  const contentStr = JSON.stringify(content);

  db.run(
    "INSERT INTO workflows (id, name, content) VALUES (?, ?, ?)",
    [newId, name, contentStr],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.status(201).json({ id: newId, name, content });
    }
  );
});

app.get("/api/workflows/:id", (req, res) => {
  const { id } = req.params;
  db.get("SELECT * FROM workflows WHERE id = ?", [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (row) {
      res.json({ ...row, content: JSON.parse(row.content) });
    } else {
      res.status(404).json({ error: "Workflow not found" });
    }
  });
});

app.put("/api/workflows/:id", (req, res) => {
  const { id } = req.params;
  const { name, content } = req.body;
  const contentStr = JSON.stringify(content);

  db.run(
    "UPDATE workflows SET name = ?, content = ? WHERE id = ?",
    [name, contentStr, id],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: "Workflow not found" });
      } else {
        res.json({ id, name, content });
      }
    }
  );
});

app.post("/api/execute", (req, res) => {
  const { nodes, edges } = req.body;
  const executionId = crypto.randomBytes(16).toString("hex");

  console.log(`Received workflow, created executionId: ${executionId}`);

  // Register the executionId so the WebSocket connection will be accepted
  executions.set(executionId, null);

  // Start the workflow execution asynchronously
  runWorkflow(executionId, nodes, edges);

  // Immediately return the executionId to the client
  res.status(202).json({ executionId });
});

server.listen(port, () => {
  console.log(
    `Execution server with WebSocket listening at http://localhost:${port}`
  );
});
