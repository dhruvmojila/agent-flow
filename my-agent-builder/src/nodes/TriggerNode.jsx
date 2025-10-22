import { Handle, Position } from '@xyflow/react';
import { PlayIcon } from '@radix-ui/react-icons';
import useStore from '../store/useStore';
import { useNodeStatus } from '../hooks/useNodeStatus';

const statusStyles = {
  RUNNING: { borderColor: '#f5a623' },
  SUCCESS: { borderColor: '#28a745' },
  FAILED: { borderColor: '#dc3545' },
};

function TriggerNode({ id, data }) {
  const { nodes, edges, clearExecutionState, updateNodeStatus } = useStore();
  const status = useNodeStatus(id);

  const handleRunClick = async () => {
    const workflow = {
      nodes,
      edges,
    };

    try {
      const response = await fetch('http://localhost:3001/api/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(workflow),
      });

      if (response.status !== 202) {
        throw new Error('Failed to start execution.');
      }

      const { executionId } = await response.json();
      console.log('Execution started with ID:', executionId);

      const ws = new WebSocket(`ws://localhost:3001/subscribe/${executionId}`);

      ws.onopen = () => {
        console.log('WebSocket connection established.');
        clearExecutionState();
      };

      ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        console.log('Received status update:', message);
        updateNodeStatus(message.nodeId, message.status, message.error);
      };

      ws.onclose = () => {
        console.log('WebSocket connection closed.');
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

    } catch (error) {
      console.error('Failed to execute workflow:', error);
      alert('Failed to send workflow to server.');
    }
  };

  const style = {
    border: '1px solid #ccc',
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
        <PlayIcon />
      </div>
      <button onClick={handleRunClick} style={{ marginTop: '10px', width: '100%' }}>Run</button>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

export default TriggerNode;
