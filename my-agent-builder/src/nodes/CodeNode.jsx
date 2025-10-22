import { Handle, Position } from "@xyflow/react";
import { CodeIcon } from "@radix-ui/react-icons";
import { useNodeStatus } from "../hooks/useNodeStatus";
import useStore from "../store/useStore";
import { useState } from "react";

const statusStyles = {
  RUNNING: { borderColor: "#f5a623" },
  SUCCESS: { borderColor: "#28a745" },
  FAILED: { borderColor: "#dc3545" },
};

function CodeNode({ id, data }) {
  const status = useNodeStatus(id);
  const updateNodeData = useStore((state) => state.updateNodeData);
  const [isEditing, setIsEditing] = useState(false);

  const style = {
    border: "1px solid #f5a623",
    padding: "10px",
    borderRadius: "4px",
    background: "white",
    width: 200,
    ...(status && statusStyles[status]),
  };

  const handleLabelEdit = (e) => {
    updateNodeData(id, { label: e.target.value });
  };

  const handleCodeEdit = (e) => {
    updateNodeData(id, { code: e.target.value });
  };

  const onDoubleClick = () => {
    setIsEditing(true);
  };

  return (
    <div style={style}>
      <Handle
        type="target"
        position={Position.Left}
        id="input"
        style={{ background: "#555" }}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {isEditing ? (
            <input
              value={data.label || "Code Node"}
              onChange={handleLabelEdit}
              onBlur={() => setIsEditing(false)}
              onKeyDown={(e) => e.key === "Enter" && setIsEditing(false)}
              autoFocus
              style={{
                border: "none",
                background: "transparent",
                fontSize: "14px",
                fontWeight: "bold",
                width: "100%",
                padding: "2px",
              }}
            />
          ) : (
            <strong onDoubleClick={onDoubleClick}>
              {data.label || "Code Node"}
            </strong>
          )}
          <CodeIcon />
        </div>

        <textarea
          value={data.code || "// Enter your code here"}
          onChange={handleCodeEdit}
          style={{
            width: "100%",
            minHeight: "100px",
            fontFamily: "monospace",
            fontSize: "12px",
            resize: "vertical",
            border: "1px solid #ccc",
            borderRadius: "4px",
            padding: "4px",
          }}
          placeholder="Enter your code here"
        />
      </div>

      <Handle
        type="source"
        position={Position.Right}
        id="output"
        style={{ background: "#555" }}
      />
    </div>
  );
}

export default CodeNode;
