import { useCallback, useMemo } from "react";
import { ReactFlow, Controls, Background, MiniMap } from "@xyflow/react";
import useStore from "../store/useStore";
import { nodeRegistry } from "../nodes/nodeRegistry";
import "@xyflow/react/dist/style.css";

let id = 0;
const getId = () => `dndnode_${id++}`;

function Canvas() {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    setSelectedNode,
    viewMode,
    setReactFlowInstance,
  } = useStore();

  const isViewMode = viewMode === "view";

  const onInit = useCallback(
    (reactFlowInstance) => {
      setReactFlowInstance(reactFlowInstance);
    },
    [setReactFlowInstance]
  );

  const nodeTypes = useMemo(() => {
    return Object.values(nodeRegistry).reduce((acc, node) => {
      acc[node.type] = node.component;
      return acc;
    }, {});
  }, []);

  const onDragOver = useCallback(
    (event) => {
      if (isViewMode) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
    },
    [isViewMode]
  );

  const onDrop = useCallback(
    (event) => {
      if (isViewMode) return;
      event.preventDefault();

      const type = event.dataTransfer.getData("application/reactflow");
      if (typeof type === "undefined" || !type) return;

      const position = {
        x: event.clientX - event.target.getBoundingClientRect().left,
        y: event.clientY - event.target.getBoundingClientRect().top,
      };

      const contract = nodeRegistry[type];
      const newNode = {
        id: getId(),
        type,
        position,
        data: contract.defaultData,
      };

      addNode(newNode);
    },
    [addNode, isViewMode]
  );

  const onNodeClick = useCallback(
    (event, node) => {
      setSelectedNode(node);
    },
    [setSelectedNode]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  return (
    <div
      style={{ height: "100%", width: "100%" }}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onInit={onInit}
        snapToGrid
        snapGrid={[15, 15]}
        defaultEdgeOptions={{
          type: "smoothstep",
          style: { stroke: "#555" },
          animated: true,
        }}
        connectionMode="loose"
        fitView
        // Read-only props for view mode
        nodesDraggable={!isViewMode}
        nodesConnectable={!isViewMode}
        edgesFocusable={!isViewMode}
        deleteKeyCode={isViewMode ? null : ["Backspace", "Delete"]}
        multiSelectionKeyCode={isViewMode ? null : ["Control", "Meta"]}
        selectionKeyCode={isViewMode ? null : ["Shift"]}
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}

export default Canvas;
