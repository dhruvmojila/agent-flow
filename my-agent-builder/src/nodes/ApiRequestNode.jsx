import { Handle, Position } from '@xyflow/react';
import { GlobeIcon } from '@radix-ui/react-icons';
import { useNodeStatus } from '../hooks/useNodeStatus';

const statusStyles = {
  RUNNING: { borderColor: '#f5a623' },
  SUCCESS: { borderColor: '#28a745' },
  FAILED: { borderColor: '#dc3545' },
};

function ApiRequestNode({ id, data }) {
  const status = useNodeStatus(id);
  const style = {
    border: '1px solid #007acc',
    padding: '10px',
    borderRadius: '4px',
    background: 'white',
    width: 150,
    ...(status && statusStyles[status]),
  };

  return (
    <div style={style}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <strong>{data.label}</strong>
        <GlobeIcon />
      </div>
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

export default ApiRequestNode;
