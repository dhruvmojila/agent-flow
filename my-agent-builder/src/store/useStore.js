import { create } from "zustand";
import { applyNodeChanges, applyEdgeChanges, addEdge } from "@xyflow/react";

const API_URL = 'http://localhost:3001';

const useStore = create((set, get) => ({
  nodes: [],
  edges: [],
  workflowId: null,
  workflowName: 'Untitled Workflow',
  selectedNode: null,
  executionState: {}, // { [nodeId]: { status: 'RUNNING' | 'SUCCESS' | 'FAILED', error?: string } }

  onNodesChange: (changes) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes),
    });
  },

  onEdgesChange: (changes) => {
    set({
      edges: applyEdgeChanges(changes, get().edges),
    });
  },

  onConnect: (params) => {
    const sourceNode = get().nodes.find((node) => node.id === params.source);
    const targetNode = get().nodes.find((node) => node.id === params.target);

    if (params.source === params.target) return;

    const existingEdge = get().edges.find(
      (edge) =>
        edge.target === params.target &&
        edge.targetHandle === params.targetHandle
    );
    if (existingEdge) return;

    set({
      edges: addEdge(params, get().edges),
    });
  },

  addNode: (node) => {
    set({
      nodes: [...get().nodes, node],
    });
  },

  updateNodeData: (nodeId, data) => {
    set((state) => {
      const newNodes = state.nodes.map((node) => {
        if (node.id === nodeId) {
          return { ...node, data: { ...node.data, ...data } };
        }
        return node;
      });

      const newSelectedNode =
        state.selectedNode && state.selectedNode.id === nodeId
          ? newNodes.find((n) => n.id === nodeId)
          : state.selectedNode;

      return {
        nodes: newNodes,
        selectedNode: newSelectedNode,
      };
    });
  },

  deleteNode: (nodeId) => {
    set({
      nodes: get().nodes.filter((node) => node.id !== nodeId),
    });
  },

  setSelectedNode: (node) => {
    set({ selectedNode: node });
  },

  updateNodeStatus: (nodeId, status, error = null) => {
    set((state) => ({
      executionState: {
        ...state.executionState,
        [nodeId]: { status, error },
      },
    }));
  },

  clearExecutionState: () => {
    set({ executionState: {} });
  },

  // New actions for persistence and execution
  setWorkflowName: (name) => {
    set({ workflowName: name });
  },

  newWorkflow: () => {
    set({ 
      nodes: [], 
      edges: [], 
      workflowId: null, 
      workflowName: 'Untitled Workflow' 
    });
  },

  setGraph: (graph) => {
    set({
      nodes: graph.content.nodes || [],
      edges: graph.content.edges || [],
      workflowId: graph.id,
      workflowName: graph.name,
    });
  },

  saveWorkflow: async () => {
    const { nodes, edges, workflowId, workflowName } = get();
    const content = { nodes, edges };
    const method = workflowId ? 'PUT' : 'POST';
    const url = workflowId ? `${API_URL}/api/workflows/${workflowId}` : `${API_URL}/api/workflows`;

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: workflowName, content }),
      });
      if (!response.ok) throw new Error('Failed to save workflow');
      const savedWorkflow = await response.json();
      if (!workflowId) {
        set({ workflowId: savedWorkflow.id });
      }
      alert('Workflow saved!');
    } catch (error) {
      console.error(error);
      alert('Error saving workflow.');
    }
  },

  loadWorkflow: async (id) => {
    try {
      const response = await fetch(`${API_URL}/api/workflows/${id}`);
      if (!response.ok) throw new Error('Failed to load workflow');
      const graph = await response.json();
      get().setGraph(graph);
    } catch (error) {
      console.error(error);
      alert('Error loading workflow.');
    }
  },

  runWorkflow: async () => {
    const { nodes, edges, updateNodeStatus, clearExecutionState } = get();
    clearExecutionState();

    try {
      const res = await fetch(`${API_URL}/api/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodes, edges }),
      });

      if (res.status !== 202) {
        throw new Error('Failed to start workflow execution.');
      }

      const { executionId } = await res.json();

      const ws = new WebSocket(`ws://localhost:3001/subscribe/${executionId}`);

      ws.onopen = () => {
        console.log('WebSocket connection established for execution');
      };

      ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        updateNodeStatus(message.nodeId, message.status, message.error);
      };

      ws.onclose = () => {
        console.log('WebSocket connection closed.');
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

    } catch (error) {
      console.error(error);
      alert('Error running workflow.');
    }
  },
}));

export default useStore;
