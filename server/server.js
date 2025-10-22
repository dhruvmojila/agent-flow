const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');
const { topologicalSort } = require('./engine/topologicalSort');
const ExecutionContext = require('./engine/execution-context');

const app = express();
const port = 3001;

// Create HTTP server
const server = http.createServer(app);

// Create WebSocket server
const wss = new WebSocketServer({ server });

const executions = new Map(); // Stores ws connections for each execution

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const executionId = url.pathname.split('/').pop();

  if (executions.has(executionId)) {
    console.log(`WebSocket client connected for executionId: ${executionId}`);
    executions.set(executionId, ws); // Store the WebSocket connection
  } else {
    console.log(`WebSocket client connected with invalid executionId: ${executionId}`);
    ws.close();
  }

  ws.on('close', () => {
    console.log(`WebSocket client disconnected for executionId: ${executionId}`);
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
    const nodeMap = new Map(nodes.map(node => [node.id, node]));

    try {
        const executionOrder = topologicalSort(nodes, edges);
        console.log(`[${executionId}] Execution Order:`, executionOrder);

        for (const nodeId of executionOrder) {
            const node = nodeMap.get(nodeId);
            if (!node) continue;

            sendMessage(executionId, { nodeId, status: 'RUNNING' });

            const parentEdges = edges.filter(edge => edge.target === nodeId);
            const parentNodeIds = parentEdges.map(edge => edge.source);
            const inputs = context.getMultipleOutputs(parentNodeIds);

            try {
                const nodeExecutor = require(path.join(__dirname, `./engine/nodes/${node.type}.js`));
                const output = await nodeExecutor.execute(node, inputs);
                context.setOutput(nodeId, output);
                sendMessage(executionId, { nodeId, status: 'SUCCESS', output });
            } catch (error) {
                console.error(`[${executionId}] Error executing node ${nodeId} (${node.type}):`, error);
                sendMessage(executionId, { nodeId, status: 'FAILED', error: error.message });
                return; // Halt execution
            }
        }
        console.log(`[${executionId}] Workflow execution completed.`);
    } catch (error) {
        console.error(`[${executionId}] Workflow execution failed:`, error);
        // If sorting fails, we don't have a specific node to blame yet
        // We can invent a special nodeId for general errors
        sendMessage(executionId, { nodeId: 'workflow-error', status: 'FAILED', error: error.message });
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

app.post('/api/execute', (req, res) => {
  const { nodes, edges } = req.body;
  const executionId = crypto.randomBytes(16).toString('hex');
  
  console.log(`Received workflow, created executionId: ${executionId}`);
  
  // Register the executionId so the WebSocket connection will be accepted
  executions.set(executionId, null); 

  // Start the workflow execution asynchronously
  runWorkflow(executionId, nodes, edges);

  // Immediately return the executionId to the client
  res.status(202).json({ executionId });
});

server.listen(port, () => {
  console.log(`Execution server with WebSocket listening at http://localhost:${port}`);
});
