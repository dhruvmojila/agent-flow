import express from "express";
import http from "http";
import { WebSocketServer } from "ws";
import cors from "cors";
import path from "path";
import crypto from "crypto";
import { fileURLToPath, pathToFileURL } from "url";
import { v4 as uuidv4 } from "uuid";
import { topologicalSort } from "./engine/topologicalSort.js";
import ExecutionContext from "./engine/execution-context.js";
import db from "./database.js";
import { encrypt, decrypt } from "./crypto.js";
import nodeRegistry from "./nodeRegistry.js";
import workflowGeneratorRouter from "./routes/workflowGenerator.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3001;

app.use(express.json());
app.use(cors());
app.use("/api", workflowGeneratorRouter);

const server = http.createServer(app);
const wss = new WebSocketServer({ server });
const executions = new Map();

wss.on("connection", (ws, req) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const executionId = url.pathname.split("/").pop();
  if (executions.has(executionId)) {
    console.log(`WebSocket client connected for executionId: ${executionId}`);
    executions.set(executionId, ws);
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
  });
});

function sendMessage(executionId, data) {
  const ws = executions.get(executionId);
  if (ws && ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

async function runWorkflow(executionId, workflowId, nodes, edges) {
  const context = new ExecutionContext();
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));
  const nodeLogs = [];
  let finalStatus = "SUCCESS";

  const started_at = new Date().toISOString();
  db.run(
    "INSERT INTO execution_logs (id, workflow_id, status, started_at) VALUES (?, ?, ?, ?)",
    [executionId, workflowId, "RUNNING", started_at]
  );

  try {
    const executionOrder = topologicalSort(nodes, edges);

    for (const nodeId of executionOrder) {
      const node = nodeMap.get(nodeId);
      if (!node) continue;

      sendMessage(executionId, { nodeId, status: "RUNNING" });
      const parentEdges = edges.filter((edge) => edge.target === nodeId);
      const parentNodeIds = parentEdges.map((edge) => edge.source);
      const inputs = context.getMultipleOutputs(parentNodeIds);

      const nodeLogEntry = {
        nodeId,
        type: node.type,
        inputs,
        started_at: new Date().toISOString(),
      };

      try {
        const nodeExecutorPath = path.join(
          __dirname,
          `./engine/nodes/${node.type}.js`
        );
        const nodeExecutorUrl = pathToFileURL(nodeExecutorPath); // ✅ convert path → file:// URL
        const nodeExecutor = await import(nodeExecutorUrl.href); // ✅ import using URL

        const output = await nodeExecutor.execute(node, inputs);
        context.setOutput(nodeId, output);
        sendMessage(executionId, { nodeId, status: "SUCCESS", output });

        nodeLogEntry.output = output;
        nodeLogEntry.status = "SUCCESS";
      } catch (error) {
        finalStatus = "FAILED";
        console.error(`Error executing node ${nodeId}:`, error);
        sendMessage(executionId, {
          nodeId,
          status: "FAILED",
          error: error.message,
        });

        nodeLogEntry.error = error.message;
        nodeLogEntry.status = "FAILED";
        nodeLogs.push(nodeLogEntry);
        return; // Halt execution
      } finally {
        nodeLogEntry.ended_at = new Date().toISOString();
        nodeLogs.push(nodeLogEntry);
      }
    }
  } catch (error) {
    finalStatus = "FAILED";
    console.error(`Workflow execution failed:`, error);
    sendMessage(executionId, {
      nodeId: "workflow-error",
      status: "FAILED",
      error: error.message,
    });
  } finally {
    const ended_at = new Date().toISOString();
    db.run(
      "UPDATE execution_logs SET status = ?, ended_at = ?, logs = ? WHERE id = ?",
      [finalStatus, ended_at, JSON.stringify(nodeLogs), executionId]
    );

    const ws = executions.get(executionId);
    if (ws) ws.close();
    executions.delete(executionId);
    console.log(`[${executionId}] Cleaned up execution.`);
  }
}

app.use(cors());
app.use(express.json());

app.get("/api/nodes", (req, res) => {
  res.json(nodeRegistry);
});

// Workflow Persistence API
app.get("/api/workflows", (req, res) => {
  db.all("SELECT id, name FROM workflows", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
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
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: newId, name, content });
    }
  );
});

app.get("/api/workflows/:id", (req, res) => {
  const { id } = req.params;
  db.get("SELECT * FROM workflows WHERE id = ?", [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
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
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) {
        return res.status(404).json({ error: "Workflow not found" });
      }
      res.json({ id, name, content });
    }
  );
});

// Execution History API
app.get("/api/workflows/:workflowId/executions", (req, res) => {
  const { workflowId } = req.params;
  db.all(
    "SELECT id, status, started_at, ended_at FROM execution_logs WHERE workflow_id = ? ORDER BY started_at DESC",
    [workflowId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

app.get("/api/executions/:executionId", (req, res) => {
  const { executionId } = req.params;
  db.get(
    "SELECT * FROM execution_logs WHERE id = ?",
    [executionId],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      if (row) {
        res.json({ ...row, logs: JSON.parse(row.logs) });
      } else {
        res.status(404).json({ error: "Execution not found" });
      }
    }
  );
});

app.delete("/api/workflows/:id", (req, res) => {
  db.run("DELETE FROM workflows WHERE id = ?", [req.params.id], function (err) {
    if (err) {
      console.error("Error deleting workflow:", err);
      return res.status(500).json({ error: "Failed to delete workflow" });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "Workflow not found" });
    }
    res.json({ message: "Workflow deleted successfully" });
  });
});

// Credentials API
app.get("/api/credentials", (req, res) => {
  db.all("SELECT id, name, type FROM credentials", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post("/api/credentials", (req, res) => {
  const { name, type, data } = req.body;
  if (!name || !type || !data) {
    return res
      .status(400)
      .json({ error: "Missing required fields: name, type, data" });
  }
  const newId = uuidv4();
  const encryptedData = encrypt(data);

  db.run(
    "INSERT INTO credentials (id, name, type, encrypted_data) VALUES (?, ?, ?, ?)",
    [newId, name, type, encryptedData],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: newId, name, type });
    }
  );
});

app.delete("/api/credentials/:id", (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM credentials WHERE id = ?", [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) {
      return res.status(404).json({ error: "Credential not found" });
    }
    res.status(204).send();
  });
});

// Workflow Execution API
app.post("/api/execute", (req, res) => {
  const { workflowId, nodes, edges } = req.body;
  if (!workflowId) {
    return res.status(400).json({ error: "workflowId is required" });
  }
  const executionId = uuidv4();

  console.log(
    `Received workflow ${workflowId}, created executionId: ${executionId}`
  );
  executions.set(executionId, null);
  runWorkflow(executionId, workflowId, nodes, edges);
  res.status(202).json({ executionId });
});

server.listen(port, () => {
  console.log(
    `Execution server with WebSocket listening at http://localhost:${port}`
  );
});
