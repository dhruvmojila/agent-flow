import React from 'react';
import useStore from '../store/useStore';
import ReactJson from 'react-json-view';

const ExecutionPanel = () => {
  const {
    executions,
    selectedExecution,
    selectExecution,
    exitExecutionView,
    selectedNode,
    viewMode,
  } = useStore();

  if (viewMode === 'edit') {
    return (
      <div className="execution-panel">
        <h3>Executions</h3>
        <ul className="execution-list">
          {executions.map((exec) => (
            <li key={exec.id} onClick={() => selectExecution(exec.id)}>
              <span>{new Date(exec.started_at).toLocaleString()}</span>
              <span className={`status ${exec.status.toLowerCase()}`}>{exec.status}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  // View mode for a selected execution
  const nodeLog = selectedExecution?.logs.find(log => log.nodeId === selectedNode?.id);

  return (
    <div className="execution-panel">
      <button onClick={exitExecutionView}>Back to Editor</button>
      <h3>Execution Details</h3>
      <div className="execution-details">
        <p><strong>ID:</strong> {selectedExecution.id}</p>
        <p><strong>Status:</strong> {selectedExecution.status}</p>
        <p><strong>Started:</strong> {new Date(selectedExecution.started_at).toLocaleString()}</p>
        <p><strong>Ended:</strong> {new Date(selectedExecution.ended_at).toLocaleString()}</p>
      </div>

      {selectedNode && nodeLog ? (
        <div className="node-log-details">
          <h4>Node: {selectedNode.data.name || selectedNode.type}</h4>
          <h5>Inputs</h5>
          <ReactJson src={nodeLog.inputs} theme="solarized" collapsed={false} />
          <h5>Output</h5>
          <ReactJson src={nodeLog.output} theme="solarized" collapsed={false} />
          {nodeLog.error && (
            <>
              <h5>Error</h5>
              <pre className="error-message">{nodeLog.error}</pre>
            </>
          )}
        </div>
      ) : (
        <p>Select a node to see its execution details.</p>
      )}
    </div>
  );
};

export default ExecutionPanel;
