import { Handle, Position } from '@xyflow/react';
import { useNodeStatus } from '../hooks/useNodeStatus';

const statusStyles = {
  RUNNING: { borderColor: '#f5a623' },
  SUCCESS: { borderColor: '#28a745' },
  FAILED: { borderColor: '#dc3545' },
};

function InputNode({ id, data }) {
  const status = useNodeStatus(id);
  const style = {
    border: '1px solid #0041d0',
    padding: '10px',
    borderRadius: '4px',
    background: 'white',
    ...(status && statusStyles[status]),
  };

  return (
    <div style={style}>
      <div>{data.label}</div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

export default InputNode;
