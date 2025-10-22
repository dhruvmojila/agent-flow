import { Handle, Position } from "@xyflow/react";
import { PlayIcon } from "@radix-ui/react-icons";
import useStore from "../store/useStore";
import { useNodeStatus } from "../hooks/useNodeStatus";

const statusStyles = {
  RUNNING: { borderColor: "#f5a623" },
  SUCCESS: { borderColor: "#28a745" },
  FAILED: { borderColor: "#dc3545" },
};

function TriggerNode({ id, data }) {
  const { runWorkflow } = useStore();
  const status = useNodeStatus(id);

  const style = {
    border: "1px solid #ccc",
    padding: "10px",
    borderRadius: "4px",
    background: "white",
    width: 150,
    ...(status && statusStyles[status]),
  };

  return (
    <div style={style}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <strong>{data.label}</strong>
        <PlayIcon />
      </div>
      <button
        onClick={runWorkflow}
        style={{ marginTop: "10px", width: "100%" }}
      >
        Run
      </button>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

export default TriggerNode;
