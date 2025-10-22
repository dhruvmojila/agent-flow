import { create } from "zustand";
import { applyNodeChanges, applyEdgeChanges, addEdge } from "@xyflow/react";

const useStore = create((set, get) => ({
  nodes: [],
  edges: [],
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
    // Validate connection before adding
    const sourceNode = get().nodes.find((node) => node.id === params.source);
    const targetNode = get().nodes.find((node) => node.id === params.target);

    // Don't allow self-connections
    if (params.source === params.target) {
      return;
    }

    // Don't allow multiple connections to the same target handle
    const existingEdge = get().edges.find(
      (edge) =>
        edge.target === params.target &&
        edge.targetHandle === params.targetHandle
    );

    if (existingEdge) {
      return;
    }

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
}));

export default useStore;
