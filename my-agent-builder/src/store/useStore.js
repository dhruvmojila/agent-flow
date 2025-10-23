import { create } from "zustand";
import { applyNodeChanges, applyEdgeChanges, addEdge } from "@xyflow/react";

const API_URL = "http://localhost:3001";

const useStore = create((set, get) => ({
  nodes: [],
  edges: [],
  workflowId: null,
  workflowName: "Untitled Workflow",
  selectedNode: null,
  executionState: {},
  // Execution history state
  viewMode: "edit", // 'edit' or 'view'
  executions: [],
  selectedExecution: null,
  originalGraph: null, // To store the graph when entering view mode
  reactFlowInstance: null, // Store the React Flow instance

  // Function to set the React Flow instance
  setReactFlowInstance: (instance) => set({ reactFlowInstance: instance }),

  // Function to directly set nodes
  setNodes: (nodes) => set({ nodes }),

  // Function to directly set edges
  setEdges: (edges) => set({ edges }),

  // Function to fit view using the stored React Flow instance
  fitView: (options = { padding: 0.1 }) => {
    const instance = get().reactFlowInstance;
    if (instance) {
      instance.fitView(options);
    }
  },

  onNodesChange: (changes) => {
    if (get().viewMode === "view") return; // Disallow changes in view mode
    set({ nodes: applyNodeChanges(changes, get().nodes) });
  },

  onEdgesChange: (changes) => {
    if (get().viewMode === "view") return;
    set({ edges: applyEdgeChanges(changes, get().edges) });
  },

  onConnect: (params) => {
    if (get().viewMode === "view") return;
    const existingEdge = get().edges.find(
      (edge) =>
        edge.target === params.target &&
        edge.targetHandle === params.targetHandle
    );
    if (existingEdge) return;
    set({ edges: addEdge(params, get().edges) });
  },

  addNode: (node) => {
    if (get().viewMode === "view") return;
    set({ nodes: [...get().nodes, node] });
  },

  updateNodeData: (nodeId, data) => {
    if (get().viewMode === "view") return;
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, ...data } } : node
      ),
    }));
  },

  setSelectedNode: (node) => {
    set({ selectedNode: node });
  },

  updateNodeStatus: (nodeId, status, error = null) => {
    set((state) => ({
      executionState: { ...state.executionState, [nodeId]: { status, error } },
    }));
  },

  clearExecutionState: () => set({ executionState: {} }),

  setWorkflowName: (name) => set({ workflowName: name }),

  newWorkflow: () => {
    get().exitExecutionView(); // Ensure we are in edit mode
    set({
      nodes: [],
      edges: [],
      workflowId: null,
      workflowName: "Untitled Workflow",
      executions: [],
      selectedExecution: null,
    });
  },

  setGraph: (graph) => {
    set({
      nodes: graph.content.nodes || [],
      edges: graph.content.edges || [],
      workflowId: graph.id,
      workflowName: graph.name,
    });
    get().fetchExecutions();
  },

  saveWorkflow: async () => {
    const { nodes, edges, workflowId, workflowName } = get();
    if (get().viewMode === "view") {
      alert("Cannot save while in view mode.");
      return;
    }
    const content = { nodes, edges };
    const method = workflowId ? "PUT" : "POST";
    const url = workflowId
      ? `${API_URL}/api/workflows/${workflowId}`
      : `${API_URL}/api/workflows`;

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: workflowName, content }),
      });
      if (!response.ok) throw new Error("Failed to save");
      const savedWorkflow = await response.json();
      if (!workflowId) {
        set({ workflowId: savedWorkflow.id });
      }
      alert("Workflow saved!");
    } catch (error) {
      console.error(error);
      alert("Error saving workflow.");
    }
  },

  loadWorkflow: async (id) => {
    get().exitExecutionView();
    try {
      const response = await fetch(`${API_URL}/api/workflows/${id}`);
      if (!response.ok) throw new Error("Failed to load");
      const graph = await response.json();
      get().setGraph(graph);
    } catch (error) {
      console.error(error);
      alert("Error loading workflow.");
    }
  },

  runWorkflow: async () => {
    const {
      nodes,
      edges,
      workflowId,
      updateNodeStatus,
      clearExecutionState,
      fetchExecutions,
    } = get();
    if (!workflowId) {
      alert("Please save the workflow before running it.");
      return;
    }
    clearExecutionState();

    try {
      const res = await fetch(`${API_URL}/api/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workflowId, nodes, edges }),
      });
      if (res.status !== 202) throw new Error("Failed to start execution");
      const { executionId } = await res.json();

      const ws = new WebSocket(`ws://localhost:3001/subscribe/${executionId}`);
      ws.onopen = () => console.log("WebSocket connected");
      ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        updateNodeStatus(message.nodeId, message.status, message.error);
      };
      ws.onclose = () => {
        console.log("WebSocket disconnected");
        fetchExecutions(); // Refresh executions list after run
      };
      ws.onerror = (error) => console.error("WebSocket error:", error);
    } catch (error) {
      console.error(error);
      alert("Error running workflow.");
    }
  },

  // Execution history actions
  fetchExecutions: async () => {
    const { workflowId } = get();
    if (!workflowId) return;
    try {
      const response = await fetch(
        `${API_URL}/api/workflows/${workflowId}/executions`
      );
      if (!response.ok) throw new Error("Failed to fetch executions");
      const executions = await response.json();
      set({ executions });
    } catch (error) {
      console.error(error);
    }
  },

  selectExecution: async (executionId) => {
    const { nodes, edges, workflowId, workflowName } = get();
    // Save current graph if we are in edit mode
    if (get().viewMode === "edit") {
      set({ originalGraph: { nodes, edges, workflowId, workflowName } });
    }

    try {
      const response = await fetch(`${API_URL}/api/executions/${executionId}`);
      if (!response.ok) throw new Error("Failed to fetch execution details");
      const executionDetails = await response.json();

      // Find the original workflow content for this execution
      const workflowResponse = await fetch(
        `${API_URL}/api/workflows/${executionDetails.workflow_id}`
      );
      if (!workflowResponse.ok)
        throw new Error("Failed to fetch original workflow");
      const originalWorkflow = await workflowResponse.json();

      set({
        viewMode: "view",
        selectedExecution: executionDetails,
        nodes: originalWorkflow.content.nodes,
        edges: originalWorkflow.content.edges,
        selectedNode: null,
      });
    } catch (error) {
      console.error(error);
      alert("Error loading execution details.");
    }
  },

  exitExecutionView: () => {
    const { originalGraph } = get();
    if (originalGraph) {
      set({
        viewMode: "edit",
        selectedExecution: null,
        nodes: originalGraph.nodes,
        edges: originalGraph.edges,
        workflowId: originalGraph.workflowId,
        workflowName: originalGraph.workflowName,
        originalGraph: null,
        selectedNode: null,
      });
    } else {
      set({ viewMode: "edit", selectedExecution: null, selectedNode: null });
    }
  },
}));

export default useStore;
