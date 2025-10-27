import { nodeRegistry } from "../nodes/nodeRegistry";
const API_URL = "http://localhost:3001";
// Generate the system prompt programmatically from the node registry
const generateSystemPrompt = () => {
  let nodesDescription = "";
  for (const [_, contract] of Object.entries(nodeRegistry)) {
    nodesDescription += `type: "${contract.type}", name: "${contract.name}", description: "${contract.description}"\n`;
    if (contract.settings) {
      nodesDescription += "settings: {\n";
      contract.settings.forEach((setting) => {
        nodesDescription += `  ${setting.name}: "${setting.type}",\n`;
      });
      nodesDescription += "}\n\n";
    }
  }

  return `You are an expert agent builder. Your task is to convert a user's request into a valid workflow JSON. The JSON must have two keys: "nodes" and "edges".

Here are the available nodes you can use:

${nodesDescription}

When connecting nodes:
- Each node must have a unique ID (e.g., "node_1", "node_2")
- Give each node appropriate labels as well based on its funtion and task like "data": { "label": "Start" }, keep default label if nothing.
- The "source" in the edge object must be the ID of the source node
- The "target" must be the ID of the target node
- Workflows must start with a triggerNode
- Each node can have multiple inputs and outputs based on its type
- No preambles or explanations, just return the JSON.
- No markdown formatting, just the raw JSON.

Expected output format:
{
  "nodes": [
    {
      "id": "node_1",
      "type": "triggerNode",
      "position": { "x": 100, "y": 100 },
      "data": { "label": "Start" }
    },
    ...
    {
      "id": "node_4",
      "type": "llm",
      "position": {
        "x": 700,
        "y": 100
      },
      "data": {
        "label": "Generate Introduction",
        "model": "llama-3.1-8b-instant",
        "credentialId": "credential_select",
        "prompt": ".... {{input}}....."
      }
    }
    ...
    {
      "id": "node_3",
      "type": "apiRequest",
      "position": {
        "x": 375,
        "y": 375
      },
      "data": {
        "label": "Get Owner Data",
        "url": "https://jsonplaceholder.typicode.com/users/1"
      }
    }
      ...
  ],
  "edges": [
    {
      "id": "edge_1",
      "source": "node_1",
      "target": "node_2"
    },
    ...
  ]
}`;
};

// Call OpenAI API to generate the workflow
export const generateWorkflow = async (userPrompt) => {
  const systemPrompt = generateSystemPrompt();

  try {
    const response = await fetch(`${API_URL}/api/generate-workflow`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemPrompt,
        userPrompt,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to generate workflow");
    }

    const workflowJson = await response.json();
    return workflowJson;
  } catch (error) {
    console.error("Error generating workflow:", error);
    throw error;
  }
};
